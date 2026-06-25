import Phaser from 'phaser'
import { GameState } from '../state/GameState'
import { BUILDINGS } from '../data/buildings'

/**
 * BuildScene — 城建场景
 * Fun hypothesis: 玩家在这里感受到"我的地盘在变强"，每次升级都有可见的成就感
 *
 * 核心循环：
 * 1. 查看当前建筑状态
 * 2. 选择建筑升级 / 训练兵种
 * 3. 消耗资源 → 数值提升 → 循环
 */
export class BuildScene extends Phaser.Scene {
  private state!: GameState
  private faction!: number

  constructor() {
    super({ key: 'BuildScene' })
  }

  init(d: { state: GameState; faction: number }) {
    this.state = d.state
    this.faction = d.faction
  }

  create() {
    const W = this.cameras.main.width
    const H = this.cameras.main.height

    this.cameras.main.fadeIn(500)

    // 背景
    const bg = this.add.graphics()
    bg.fillGradientStyle(0x1a0f0a, 0x1a0f0a, 0x2d1a00, 0x2d1a00, 1)
    bg.fillRect(0, 0, W, H)

    // 顶部栏
    this.createTopBar(W, H)

    // 主城展示
    this.drawTownHall(W, H)

    // 建筑列表
    this.drawBuildingGrid(W, H)

    // 兵种训练
    this.drawArmySection(W, H)

    // 返回按钮
    this.createBackButton(W, H)
  }

  private createTopBar(W: number, H: number) {
    const bar = this.add.rectangle(W / 2, 35, W, 60, 0x2d1a00)
      .setStrokeStyle(1, 0xd4a017, 0.4)

    const factionNames = ['魏', '蜀', '吴']
    this.add.text(W / 2, 22, `${factionNames[this.faction]}势力 · 城池建设`, {
      fontSize: '15px', color: '#d4a017', fontFamily: 'STKaiti, serif',
    }).setOrigin(0.5)

    // 资源显示
    const goldT = this.add.text(W - 20, 48, `💰 ${this.state.gold}`, {
      fontSize: '13px', color: '#ffc107',
    }).setOrigin(1, 0.5)

    const foodT = this.add.text(W - 140, 48, `🌾 ${this.state.food}`, {
      fontSize: '13px', color: '#8b4513',
    }).setOrigin(1, 0.5)

    // 资源更新回调
    this.state.off('update')
    this.state.on('update', () => {
      goldT.setText(`💰 ${this.state.gold}`)
      foodT.setText(`🌾 ${this.state.food}`)
    })
  }

  private drawTownHall(W: number, H: number) {
    const thX = W / 2
    const thY = 140

    // 主城容器
    const thLevel = this.state.townHallLevel
    const thTextures = ['th_city_t1', 'th_city_t2', 'th_city_t3']
    const thTexture = thTextures[Math.min(thLevel - 1, 2)]

    const th = this.add.image(thX, thY, thTexture).setScale(3)

    // 主城等级
    const lvLabel = this.add.text(thX, thY + 75, `主城 Lv.${thLevel}`, {
      fontSize: '16px', color: '#d4a017', fontStyle: 'bold',
      fontFamily: 'STKaiti, serif',
    }).setOrigin(0.5)

    // 升级按钮
    const upgCost = this.state.getUpgradeCost('townhall', thLevel)
    const btn = this.add.rectangle(thX, thY + 105, 160, 36, 0x3d2200)
      .setStrokeStyle(2, 0xd4a017, 0.6)
      .setInteractive({ useHandCursor: true })

    this.add.text(thX, thY + 105, `升级 │ 💰 ${upgCost}`, {
      fontSize: '14px', color: '#d4a017',
    }).setOrigin(0.5)

    btn.on('pointerdown', () => {
      if (this.state.spendGold(upgCost)) {
        this.state.townHallLevel++
        th.setTexture(thTextures[Math.min(this.state.townHallLevel - 1, 2)])
        lvLabel.setText(`主城 Lv.${this.state.townHallLevel}`)
        // 升级动画
        this.cameras.main.shake(200, 0.005)
        this.tweens.add({ targets: th, scale: 3.5, duration: 150, yoyo: true })
      } else {
        this.showMsg('金币不足！', 0xff4444)
      }
    })
  }

  private drawBuildingGrid(W: number, H: number) {
    const startY = 280
    const cols = 2
    const cardW = W * 0.46
    const cardH = 80
    const gap = 8

    const buildings = [
      { key: 'gold_mine', name: '金矿', icon: 'gem_gold', desc: '产金速度 +10%/级' },
      { key: 'food_storage', name: '粮仓', icon: 'gem_food', desc: '容量 +20/级' },
      { key: 'wall', name: '城墙', icon: 'wall_tile', desc: '城墙 HP +15%/级' },
      { key: 'tower_arrow', name: '箭塔', icon: 'tower_arrow', desc: '攻击力 +8/级' },
    ]

    const levels: Record<string, number> = {
      gold_mine: 1, food_storage: 1, wall: 1, tower_arrow: 1,
    }  // [PLACEHOLDER · 实际从存档读取]

    buildings.forEach((b, i) => {
      const col = i % cols
      const row = Math.floor(i / cols)
      const cx = col === 0 ? W * 0.24 : W * 0.76
      const cy = startY + row * (cardH + gap)

      const card = this.add.rectangle(cx, cy, cardW, cardH, 0x2d1a00)
        .setStrokeStyle(1, 0xd4a017, 0.4)
        .setInteractive({ useHandCursor: true })

      // 建筑图标
      this.add.image(cx - cardW * 0.35, cy, b.icon).setScale(1.5)

      // 名称和等级
      this.add.text(cx - cardW * 0.15, cy - 12, b.name, {
        fontSize: '15px', color: '#d4a017', fontStyle: 'bold',
      }).setOrigin(0, 0.5)
      this.add.text(cx - cardW * 0.15, cy + 10, `Lv.${levels[b.key]}  ${b.desc}`, {
        fontSize: '11px', color: '#aaaaaa',
      }).setOrigin(0, 0.5)

      // 升级消耗
      const cost = this.state.getUpgradeCost(b.key, levels[b.key])
      const costT = this.add.text(cx + cardW * 0.28, cy, `💰 ${cost}`, {
        fontSize: '12px', color: '#ffc107',
      }).setOrigin(1, 0.5)

      card.on('pointerdown', () => {
        if (this.state.spendGold(cost)) {
          levels[b.key]++
          this.add.text(cx, cy - 15, `Lv.${levels[b.key]}`, {
            fontSize: '15px', color: '#44ff44', fontStyle: 'bold',
          }).setOrigin(0, 0.5)
          costT.setText(`💰 ${this.state.getUpgradeCost(b.key, levels[b.key])}`)
          this.showMsg(`${b.name} 升级成功！`, 0x44ff44)
        } else {
          this.showMsg('金币不足！', 0xff4444)
        }
      })

      card.on('pointerover', () => card.setStrokeStyle(2, 0xffc107, 0.8))
      card.on('pointerout', () => card.setStrokeStyle(1, 0xd4a017, 0.4))
    })
  }

  private drawArmySection(W: number, H: number) {
    const sectionY = H - 300

    this.add.text(W / 2, sectionY, '— 训练营 —', {
      fontSize: '14px', color: '#888888',
    }).setOrigin(0.5)

    const troops = [
      { key: 'infantry', icon: 'troop_infantry', name: '步兵', cost: '💰30 🌾20' },
      { key: 'archers', icon: 'troop_archers', name: '弓箭手', cost: '💰50 🌾15' },
      { key: 'cavalry', icon: 'troop_cavalry', name: '骑兵', cost: '💰80 🌾40' },
      { key: 'general', icon: 'troop_general', name: '将领', cost: '💰200 🌾80' },
    ]

    troops.forEach((t, i) => {
      const cx = W * (0.12 + i * 0.22)
      const cy = H - 230

      const card = this.add.rectangle(cx, cy, 100, 120, 0x2d1a00)
        .setStrokeStyle(1, 0xd4a017, 0.4)
        .setInteractive({ useHandCursor: true })

      this.add.image(cx, cy - 25, t.icon).setScale(1.3)
      this.add.text(cx, cy + 20, t.name, { fontSize: '13px', color: '#d4a017' }).setOrigin(0.5)
      this.add.text(cx, cy + 38, t.cost, { fontSize: '10px', color: '#aaaaaa' }).setOrigin(0.5)

      // 训练按钮
      const trainBtn = this.add.rectangle(cx, cy + 55, 80, 24, 0x3d2200)
        .setStrokeStyle(1, 0xd4a017, 0.5)
        .setInteractive({ useHandCursor: true })
      this.add.text(cx, cy + 55, '训练', { fontSize: '12px', color: '#d4a017' }).setOrigin(0.5)

      trainBtn.on('pointerdown', () => {
        const c = this.state.getTrainCost(t.key)
        if (this.state.spendGold(c.gold) && this.state.spendFood(c.food)) {
          this.showMsg(`${t.name} 训练完成！`, 0x44ff44)
          this.tweens.add({ targets: card, scale: 1.05, duration: 80, yoyo: true })
        } else {
          this.showMsg('资源不足！', 0xff4444)
        }
      })
    })
  }

  private createBackButton(W: number, H: number) {
    const btn = this.add.rectangle(60, H - 40, 100, 40, 0x3d2200)
      .setStrokeStyle(1, 0xd4a017, 0.5)
      .setInteractive({ useHandCursor: true })
    this.add.text(60, H - 40, '← 返回', { fontSize: '14px', color: '#d4a017' }).setOrigin(0.5)
    btn.on('pointerdown', () => {
      this.cameras.main.fadeOut(300)
      this.time.delayedCall(350, () => this.scene.start('WorldMapScene', { faction: this.faction }))
    })
  }

  private showMsg(text: string, color: number) {
    const W = this.cameras.main.width
    const t = this.add.text(W / 2, 70, text, {
      fontSize: '16px', color: `#${color.toString(16).padStart(6, '0')}`,
      fontStyle: 'bold',
    }).setOrigin(0.5)
    this.tweens.add({ targets: t, y: 50, alpha: 0, duration: 1500, onComplete: () => t.destroy() })
  }
}
