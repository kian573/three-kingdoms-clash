import Phaser from 'phaser'
import { GameState } from '../state/GameState'
import { TROOPS } from '../data/troops'

/**
 * BattleScene — 战斗场景
 * Fun hypothesis: 玩家在战场上放置兵种，看着他们自动攻击并感受到三国将领的能力差异
 *
 * 核心循环：
 * 1. 读取敌方阵型（防守方建筑 + 驻军）
 * 2. 玩家选择兵种并部署
 * 3. 兵种自动寻路并攻击最近目标
 * 4. 摧毁所有建筑 = 胜利 / 兵种全灭 = 失败
 */
interface BattleNode {
  level: number
  state: string
  buildings: BuildingDef[]
}

interface BuildingDef {
  type: string
  x: number; y: number
  hp: number; maxHp: number
  damage: number; range: number
  fireRate: number
}

export class BattleScene extends Phaser.Scene {
  private state!: GameState
  private faction!: number
  private node!: BattleNode
  private troops: Phaser.GameObjects.Container[] = []
  private buildings: Phaser.GameObjects.Container[] = []
  private selectedTroop: string | null = null
  private deployZone!: Phaser.GameObjects.Rectangle
  private deployLine!: Phaser.GameObjects.Line
  private armyBar!: Phaser.GameObjects.Container
  private armyCounts: Record<string, number> = {}
  private deploying = false
  private battleOver = false

  constructor() {
    super({ key: 'BattleScene' })
  }

  init(d: { node?: BattleNode; state: GameState; faction: number }) {
    this.state = d.state
    this.faction = d.faction
    this.node = d.node ?? this.generateNode(d.faction, 1)
  }

  create() {
    const W = this.cameras.main.width
    const H = this.cameras.main.height

    this.cameras.main.fadeIn(400)

    // 战场背景
    this.drawBattlefield(W, H)

    // 敌阵（右侧）
    this.drawEnemyBase(W, H)

    // 部署区（左侧）
    this.drawDeployZone(W, H)

    // 顶部战斗信息
    this.createBattleHUD(W, H)

    // 兵种选择栏（底部）
    this.createArmyBar(W, H)
  }

  // ==================== 战场渲染 ====================

  private drawBattlefield(W: number, H: number) {
    const bg = this.add.graphics()
    // 地面分层
    bg.fillStyle(0x2d1a00, 1)
    bg.fillRect(0, 0, W, H)

    // 草地纹理
    bg.fillStyle(0x3d5c2b, 0.3)
    for (let i = 0; i < 80; i++) {
      const gx = Phaser.Math.Between(0, W)
      const gy = Phaser.Math.Between(100, H - 200)
      bg.fillCircle(gx, gy, Phaser.Math.Between(2, 6))
    }

    // 战场中轴线（分界线）
    bg.lineStyle(3, 0xd4a017, 0.2)
    bg.lineBetween(W / 2, 80, W / 2, H - 180)
  }

  private drawEnemyBase(W: number, H: number) {
    const baseX = W * 0.72
    const baseY = H * 0.5

    // 城墙底座
    const wall = this.add.graphics()
    wall.fillStyle(0x7a5530, 0.8)
    wall.fillRect(baseX - 100, baseY - 60, 200, 120)
    wall.lineStyle(2, 0xd4a017, 0.5)
    wall.strokeRect(baseX - 100, baseY - 60, 200, 120)

    // 敌方主城
    const th = this.add.image(baseX, baseY - 40, 'th_city_t1')
      .setScale(2)
    th.setTint(0xff4444)

    // 防御塔
    const tower1 = this.add.image(baseX - 70, baseY - 100, 'tower_arrow')
      .setScale(1.2)
    tower1.setTint(0xff6666)

    const tower2 = this.add.image(baseX + 70, baseY - 100, 'tower_cannon')
      .setScale(1.2)
    tower2.setTint(0xff6666)

    // 血条
    this.buildings = []
    this.addBuildingEntity(baseX, baseY - 40, 'townhall', this.node.buildings.find(b => b.type === 'townhall')!)
    this.addBuildingEntity(baseX - 70, baseY - 100, 'tower_arrow', this.node.buildings.find(b => b.type === 'tower_arrow')!)
    this.addBuildingEntity(baseX + 70, baseY - 100, 'tower_cannon', this.node.buildings.find(b => b.type === 'tower_cannon')!)
  }

  private addBuildingEntity(x: number, y: number, type: string, def: BuildingDef) {
    const barW = 60
    const barH = 6
    const hpPct = def.hp / def.maxHp
    const barColor = hpPct > 0.5 ? 0x44ff44 : hpPct > 0.25 ? 0xffcc00 : 0xff4444

    const hpBarBg = this.add.rectangle(x, y + 20, barW, barH, 0x333333)
    const hpBar = this.add.rectangle(x - barW / 2, y + 20, barW * hpPct, barH, barColor)

    const building = this.add.container(x, y)
    building.setData('def', def)
    building.setData('hpBar', hpBar)
    building.setData('hpBarBg', hpBarBg)
    building.setData('barColor', barColor)
    building.setData('barW', barW)
    building.setData('hpPct', hpPct)

    this.buildings.push(building)

    // 防御塔自动攻击定时器 [PLACEHOLDER · fireRate 待校准]
    if (type.includes('tower')) {
      this.time.addEvent({
        delay: def.fireRate,
        loop: true,
        callback: () => this.towerAttack(building, def),
      })
    }
  }

  private towerAttack(tower: Phaser.GameObjects.Container, def: BuildingDef) {
    if (this.battleOver || this.troops.length === 0) return

    // 找到最近的兵种
    let nearest: Phaser.GameObjects.Container | null = null
    let minDist = Infinity

    for (const troop of this.troops) {
      const dist = Phaser.Math.Distance.Between(tower.x, tower.y, troop.x, troop.y)
      if (dist < def.range && dist < minDist) {
        minDist = dist
        nearest = troop
      }
    }

    if (nearest) {
      this.fireProjectile(tower.x, tower.y, nearest.x, nearest.y)
      this.time.delayedCall(300, () => {
        this.damageTroop(nearest!, def.damage)
      })
    }
  }

  private fireProjectile(fromX: number, fromY: number, toX: number, toY: number) {
    const g = this.add.graphics()
    g.fillStyle(0xffc107, 1)
    g.fillCircle(fromX, fromY, 5)

    this.tweens.add({
      targets: g,
      x: toX, y: toY,
      alpha: 0,
      duration: 300,
      onUpdate: () => {},
      onComplete: () => g.destroy(),
    })
  }

  private damageTroop(troop: Phaser.GameObjects.Container, dmg: number) {
    if (this.battleOver) return
    const hp: number = troop.getData('hp') ?? 0
    const newHp = hp - dmg
    troop.setData('hp', newHp)

    const hpBar: Phaser.GameObjects.Rectangle = troop.getData('hpBar')
    const barW: number = troop.getData('barW')
    const hpPct: number = troop.getData('hpPct')

    if (hpBar) {
      const newPct = Math.max(0, newHp / (troop.getData('maxHp') as number))
      hpBar.width = barW * newPct
      hpBar.setFillStyle(newPct > 0.5 ? 0x44ff44 : newPct > 0.25 ? 0xffcc00 : 0xff4444)
    }

    // 受伤闪红
    const sprite = troop.getAt(0) as Phaser.GameObjects.Image | undefined
    if (sprite) {
      sprite.setTint(0xff0000)
      this.time.delayedCall(100, () => sprite.clearTint())
    }

    if (newHp <= 0) {
      this.killTroop(troop)
    }
  }

  private killTroop(troop: Phaser.GameObjects.Container) {
    const idx = this.troops.indexOf(troop)
    if (idx === -1) return
    this.troops.splice(idx, 1)

    // 死亡动画
    this.tweens.add({
      targets: troop,
      alpha: 0, scale: 0, duration: 300,
      onComplete: () => troop.destroy(),
    })

    if (this.troops.length === 0 && !this.battleOver) {
      this.endBattle(false)
    }
  }

  private drawDeployZone(W: number, H: number) {
    // 部署区背景
    const zone = this.add.rectangle(W * 0.18, H / 2, W * 0.36, H - 240, 0x2d3d1a, 0.4)
      .setStrokeStyle(2, 0x44aa44, 0.6)

    this.add.text(W * 0.18, 100, '← 部署你的军队 →', {
      fontSize: '14px', color: '#44aa44',
    }).setOrigin(0.5)

    // 部署分隔线
    const line = this.add.graphics()
    line.lineStyle(2, 0x44aa44, 0.6)
    line.lineBetween(W * 0.36, 100, W * 0.36, H - 180)

    this.deployZone = zone

    // 点击部署
    this.input.on('pointerdown', (ptr: Phaser.Input.Pointer) => {
      if (this.battleOver) return
      if (!this.selectedTroop) return
      if (ptr.x > W * 0.4) return // 不能在敌阵侧部署

      this.deployTroop(ptr.x, ptr.y)
    })
  }

  private deployTroop(x: number, y: number) {
    const cost = this.state.getTrainCost(this.selectedTroop!)
    if (!this.state.spendGold(cost.gold) || !this.state.spendFood(cost.food)) {
      // 资源不足提示
      this.showFloatingText(x, y, '资源不足！', 0xff4444)
      return
    }

    const stats = this.state.getTroopStats(this.selectedTroop!, this.state.troopLevels[this.selectedTroop!])
    const factionColors = [0x1a3d8b, 0x1a6b1a, 0x8b1a1a]
    const color = factionColors[this.faction]

    const sprite = this.add.image(x, y, `troop_${this.selectedTroop}`)
    const barW = 40
    const hpBar = this.add.rectangle(x, y - 28, barW, 5, 0x44ff44)
    const hpBg = this.add.rectangle(x, y - 28, barW, 5, 0x333333)

    const troop = this.add.container(x, y, [sprite, hpBar, hpBg])
    troop.setData('hp', stats.hp)
    troop.setData('maxHp', stats.hp)
    troop.setData('damage', stats.damage)
    troop.setData('speed', stats.speed)
    troop.setData('barW', barW)
    troop.setData('targetId', null)

    this.troops.push(troop)
    this.armyCounts[this.selectedTroop!] = (this.armyCounts[this.selectedTroop!] ?? 0) + 1
    this.updateArmyBar()

    // 部署动画
    this.tweens.add({ targets: sprite, scale: 1.2, duration: 100, yoyo: true })

    // 自动寻敌
    this.time.addEvent({
      delay: 500,
      loop: true,
      callback: () => this.troopAI(troop),
    })
  }

  private troopAI(troop: Phaser.GameObjects.Container) {
    if (this.battleOver) return
    if (!troop.scene) return

    const stats = this.state.getTroopStats(this.selectedTroop ?? 'infantry', 1)
    const speed: number = troop.getData('speed') ?? stats.speed
    const dmg: number = troop.getData('damage') ?? stats.damage
    const troopY = troop.y

    // 找到最近的建筑
    let nearest: Phaser.GameObjects.Container | null = null
    let minDist = Infinity

    for (const building of this.buildings) {
      const dist = Phaser.Math.Distance.Between(troop.x, troop.y, building.x, building.y)
      if (dist < minDist) {
        minDist = dist
        nearest = building
      }
    }

    if (!nearest) return

    // 移向目标
    if (minDist > 50) {
      const angle = Phaser.Math.Angle.Between(troop.x, troop.y, nearest.x, nearest.y)
      const moveX = Math.cos(angle) * speed * 0.05
      const moveY = Math.sin(angle) * speed * 0.05
      troop.x += moveX
      troop.y += moveY
      // 兵种面向移动方向
      const sprite = troop.getAt(0) as Phaser.GameObjects.Image
      if (sprite) sprite.setFlipX(moveX < 0)
    } else {
      // 攻击
      this.damageBuilding(nearest, dmg)
    }
  }

  private damageBuilding(building: Phaser.GameObjects.Container, dmg: number) {
    if (this.battleOver) return
    const def: BuildingDef = building.getData('def')
    const newHp = def.hp - dmg
    def.hp = Math.max(0, newHp)
    building.setData('def', def)

    const hpBar: Phaser.GameObjects.Rectangle = building.getData('hpBar')
    const barW: number = building.getData('barW')
    const hpPct = def.hp / def.maxHp

    if (hpBar) {
      hpBar.width = barW * hpPct
      hpBar.setFillStyle(hpPct > 0.5 ? 0x44ff44 : hpPct > 0.25 ? 0xffcc00 : 0xff4444)
    }

    // 攻击特效
    const bx = building.x, by = building.y
    const eff = this.add.graphics()
    eff.fillStyle(0xff4400, 0.6)
    eff.fillCircle(bx, by, 20)
    this.tweens.add({ targets: eff, alpha: 0, scale: 2, duration: 200, onComplete: () => eff.destroy() })

    if (def.hp <= 0) {
      this.destroyBuilding(building)
    }
  }

  private destroyBuilding(building: Phaser.GameObjects.Container) {
    const idx = this.buildings.indexOf(building)
    if (idx !== -1) this.buildings.splice(idx, 1)

    // 爆炸动画
    const bx = building.x, by = building.y
    const boom = this.add.graphics()
    boom.fillStyle(0xff8800, 0.8)
    boom.fillCircle(bx, by, 10)
    this.tweens.add({
      targets: boom, alpha: 0, scale: 3, duration: 400,
      onComplete: () => boom.destroy(),
    })

    this.tweens.add({ targets: building, alpha: 0, scale: 0, duration: 300, onComplete: () => building.destroy() })

    if (this.buildings.length === 0) {
      this.endBattle(true)
    }
  }

  private showFloatingText(x: number, y: number, text: string, color: number) {
    const t = this.add.text(x, y, text, {
      fontSize: '16px', color: `#${color.toString(16).padStart(6, '0')}`,
      fontStyle: 'bold',
    }).setOrigin(0.5)
    this.tweens.add({ targets: t, y: y - 40, alpha: 0, duration: 1000, onComplete: () => t.destroy() })
  }

  private createBattleHUD(W: number, H: number) {
    const bar = this.add.rectangle(W / 2, 40, W, 60, 0x2d1a00).setStrokeStyle(1, 0xd4a017, 0.4)
    this.add.text(W / 2, 25, `进攻 · 第 ${this.node.level} 关`, {
      fontSize: '16px', color: '#d4a017', fontFamily: 'STKaiti, serif',
    }).setOrigin(0.5)
    this.add.text(W / 2, 50, `敌军: ${this.buildings.length} 座建筑`, {
      fontSize: '12px', color: '#cccccc',
    }).setOrigin(0.5)
  }

  private createArmyBar(W: number, H: number) {
    const barH = 140
    const barY = H - 70

    this.add.rectangle(W / 2, barY, W, barH, 0x2d1a00).setStrokeStyle(1, 0xd4a017, 0.4)

    this.armyBar = this.add.container(0, 0)
    this.updateArmyBar()

    const troops = ['infantry', 'archers', 'cavalry', 'general']
    const cx = W / 2 - 180
    troops.forEach((t, i) => {
      const bx = cx + i * 120
      const by = barY - 10

      const card = this.add.rectangle(bx, by, 100, 80, 0x3d2200)
        .setStrokeStyle(2, 0xd4a017, 0.6)
        .setInteractive({ useHandCursor: true })

      const icon = this.add.image(bx, by - 8, `troop_${t}`).setScale(1.2)
      const label = this.add.text(bx, by + 28, TROOPS[t].name, { fontSize: '12px', color: '#d4a017' }).setOrigin(0.5)
      const costText = this.add.text(bx, by + 44, `${TROOPS[t].cost.gold}金 ${TROOPS[t].cost.food}粮`, {
        fontSize: '10px', color: '#aaaaaa',
      }).setOrigin(0.5)

      const selectedGlow = this.add.rectangle(bx, by, 104, 84, 0xffc107, 0)
        .setStrokeStyle(3, 0xffc107)

      card.on('pointerdown', () => {
        this.selectedTroop = t
        this.armyBar.list.forEach((item: Phaser.GameObjects.GameObject, idx: number) => {
          if (item instanceof Phaser.GameObjects.Rectangle && item.y === by) {
            item.setStrokeStyle(3, 0xffc107)
          } else if (item instanceof Phaser.GameObjects.Rectangle) {
            item.setStrokeStyle(2, 0xd4a017, 0.6)
          }
        })
      })
    })

    // 初始选步兵
    this.selectedTroop = 'infantry'
  }

  private updateArmyBar() {
    // 简化版：每次出兵后更新计数显示
  }

  private endBattle(victory: boolean) {
    this.battleOver = true
    const W = this.cameras.main.width
    const H = this.cameras.main.height

    if (victory) {
      this.state.winBattle(this.node.level)
      const panel = this.add.rectangle(W / 2, H / 2, 400, 250, 0x1a3d00)
        .setStrokeStyle(3, 0x44ff44).setInteractive()
      this.add.text(W / 2, H / 2 - 60, '⚔️ 胜利！', { fontSize: '32px', color: '#44ff44', fontStyle: 'bold' })
        .setOrigin(0.5)
      this.add.text(W / 2, H / 2, '进攻成功', { fontSize: '16px', color: '#ffffff' }).setOrigin(0.5)
      panel.on('pointerdown', () => this.scene.start('WorldMapScene', { faction: this.faction }))
    } else {
      this.state.loseBattle()
      const panel = this.add.rectangle(W / 2, H / 2, 400, 250, 0x3d0000)
        .setStrokeStyle(3, 0xff4444).setInteractive()
      this.add.text(W / 2, H / 2 - 60, '💀 失败', { fontSize: '32px', color: '#ff4444', fontStyle: 'bold' })
        .setOrigin(0.5)
      this.add.text(W / 2, H / 2, '军队全灭', { fontSize: '16px', color: '#cccccc' }).setOrigin(0.5)
      panel.on('pointerdown', () => this.scene.start('WorldMapScene', { faction: this.faction }))
    }
  }

  // 根据关卡生成防守阵型 [PLACEHOLDER · 待更复杂的波次设计]
  private generateNode(faction: number, level: number): BattleNode {
    const scale = Math.pow(1.5, level - 1)  // [PLACEHOLDER · HP缩放系数]
    return {
      level,
      state: 'idle',
      buildings: [
        {
          type: 'townhall', x: 0, y: 0,
          hp: Math.floor(500 * scale), maxHp: Math.floor(500 * scale),
          damage: 0, range: 0, fireRate: 9999,
        },
        {
          type: 'tower_arrow', x: 0, y: 0,
          hp: Math.floor(200 * scale), maxHp: Math.floor(200 * scale),
          damage: Math.floor(25 * scale), range: 200, fireRate: Math.max(400, 1000 - level * 80),  // [PLACEHOLDER]
        },
        {
          type: 'tower_cannon', x: 0, y: 0,
          hp: Math.floor(250 * scale), maxHp: Math.floor(250 * scale),
          damage: Math.floor(40 * scale), range: 180, fireRate: Math.max(600, 1500 - level * 100),  // [PLACEHOLDER]
        },
      ],
    }
  }
}
