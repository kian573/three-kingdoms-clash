import Phaser from 'phaser'
import { GameState } from '../state/GameState'

/**
 * WorldMapScene — 世界地图 / 主界面
 * Fun hypothesis: 玩家在这里感受到"自己的地盘"和"待征服的世界"
 * 核心循环：看资源 → 点进攻 / 点建设 → 循环
 */
interface MapNode {
  x: number; y: number
  level: number
  state: 'idle' | 'occupied' | 'locked'
  owner: number  // 0=中立 1=玩家
}

export class WorldMapScene extends Phaser.Scene {
  private state!: GameState
  private faction!: number
  private nodes: MapNode[] = []
  private goldText!: Phaser.GameObjects.Text
  private foodText!: Phaser.GameObjects.Text

  constructor() {
    super({ key: 'WorldMapScene' })
  }

  init(d: { faction: number }) {
    this.faction = d?.faction ?? 0
    this.state = new GameState(this.faction)
  }

  create() {
    const W = this.cameras.main.width
    const H = this.cameras.main.height

    this.cameras.main.fadeIn(600)

    // 背景
    const bg = this.add.graphics()
    bg.fillGradientStyle(0x1a0f0a, 0x1a0f0a, 0x2d1a00, 0x2d1a00, 1)
    bg.fillRect(0, 0, W, H)

    // 地图网格
    this.drawMapGrid()

    // 顶部资源栏
    this.createTopBar(W, H)

    // 生成地图节点
    this.generateNodes(W, H)

    // 底部按钮
    this.createBottomBar(W, H)

    // 玩家主城节点
    this.drawPlayerHQ(W, H)
  }

  private drawMapGrid() {
    const g = this.add.graphics()
    g.lineStyle(1, 0x3d2200, 0.4)
    for (let x = 0; x < 1080; x += 90) g.lineBetween(x, 0, x, 1920)
    for (let y = 0; y < 1920; y += 90) g.lineBetween(0, y, 1080, y)
  }

  private createTopBar(W: number, H: number) {
    const barH = H * 0.07
    const bar = this.add.rectangle(W / 2, barH / 2, W, barH, 0x2d1a00)
      .setStrokeStyle(1, 0xd4a017, 0.5)

    const factionNames = ['魏', '蜀', '吴']
    this.add.text(W / 2, barH / 2, `${factionNames[this.faction]}势力 · 世界地图`, {
      fontSize: '14px', color: '#d4a017', fontFamily: 'STKaiti, serif',
    }).setOrigin(0.5)

    // 资源图标
    const gemY = barH / 2
    const gemX = W - 30

    this.add.image(gemX - 80, gemY, 'gem_gold').setScale(0.8)
    this.goldText = this.add.text(gemX - 60, gemY, `${this.state.gold}`, {
      fontSize: '14px', color: '#ffc107',
    }).setOrigin(0, 0.5)

    this.add.image(gemX - 30, gemY, 'gem_food').setScale(0.8)
    this.foodText = this.add.text(gemX - 10, gemY, `${this.state.food}`, {
      fontSize: '14px', color: '#8b4513',
    }).setOrigin(0, 0.5)

    // 更新回调
    this.state.on('update', () => {
      this.goldText.setText(`${this.state.gold}`)
      this.foodText.setText(`${this.state.food}`)
    })
  }

  private generateNodes(W: number, H: number) {
    const topBarH = H * 0.07
    const botBarH = H * 0.12
    const playableH = H - topBarH - botBarH

    // 生成关卡节点（树状推进）
    const levels = 5
    const nodesPerLevel = [1, 2, 3, 4, 5]

    const levelNodes: MapNode[][] = []

    for (let lv = 0; lv < levels; lv++) {
      const levelY = topBarH + 60 + (lv * (playableH - 120) / (levels - 1))
      const count = nodesPerLevel[lv]
      levelNodes[lv] = []

      for (let n = 0; n < count; n++) {
        const spread = (count - 1) * 100
        const nx = W / 2 - spread / 2 + n * 100
        const state: MapNode['state'] = lv === 0 ? 'occupied' : (lv < 2 ? 'idle' : 'locked')
        const owner = lv === 0 ? 1 : 0

        const node: MapNode = { x: nx, y: levelY, level: lv + 1, state, owner }
        levelNodes[lv].push(node)
        this.nodes.push(node)
        this.drawNode(node)
      }
    }
  }

  private drawNode(node: MapNode) {
    const colors = { idle: 0x555555, occupied: 0xd4a017, locked: 0x333333 }
    const size = 52 + node.level * 6

    const circle = this.add.circle(node.x, node.y, size / 2, colors[node.state], node.state === 'locked' ? 0.3 : 1)
      .setStrokeStyle(node.state === 'locked' ? 1 : 2, 0xd4a017, node.state === 'locked' ? 0.2 : 0.6)
      .setInteractive({ useHandCursor: node.state !== 'locked' })

    const label = this.add.text(node.x, node.y, `Lv.${node.level}`, {
      fontSize: '13px', color: node.state === 'locked' ? '#555' : '#ffffff',
      fontStyle: 'bold',
    }).setOrigin(0.5)

    if (node.state === 'locked') {
      // 锁图标
      this.add.text(node.x, node.y + 20, '🔒', { fontSize: '16px' }).setOrigin(0.5)
    }

    if (node.state !== 'locked') {
      circle.on('pointerdown', () => {
        if (node.state === 'idle') {
          this.scene.start('BattleScene', { node, state: this.state, faction: this.faction })
        } else {
          // 已占领 → 升级
          this.scene.start('BuildScene', { node, state: this.state, faction: this.faction })
        }
      })
      circle.on('pointerover', () => circle.setStrokeStyle(3, 0xffc107))
      circle.on('pointerout', () => circle.setStrokeStyle(2, 0xd4a017, node.state === 'locked' ? 0.2 : 0.6))
    }
  }

  private drawPlayerHQ(W: number, H: number) {
    const topBarH = H * 0.07
    const botBarH = H * 0.12
    const hqY = topBarH + 30
    const hqX = W / 2

    // 主城
    const hq = this.add.image(hqX, hqY, 'th_city_t1')
      .setScale(2.5)
      .setInteractive({ useHandCursor: true })

    this.add.text(hqX, hqY + 70, '我的主城', {
      fontSize: '14px', color: '#d4a017', fontFamily: 'STKaiti, serif',
    }).setOrigin(0.5)

    hq.on('pointerdown', () => {
      this.scene.start('BuildScene', { state: this.state, faction: this.faction })
    })
    hq.on('pointerover', () => hq.setTint(0xffc107))
    hq.on('pointerout', () => hq.clearTint())

    // 连接线（主城→第一层）
    const line = this.add.graphics()
    line.lineStyle(2, 0xd4a017, 0.4)
    line.lineBetween(hqX, hqY + 40, hqX, hqY + 60)
  }

  private createBottomBar(W: number, H: number) {
    const barY = H - H * 0.06
    const bar = this.add.rectangle(W / 2, barY, W, H * 0.12, 0x2d1a00)
      .setStrokeStyle(1, 0xd4a017, 0.3)

    const buttons = [
      { label: '⚔️ 进攻', key: 'battle' },
      { label: '🏰 建设', key: 'build' },
      { label: '⚙️ 设置', key: 'settings' },
    ]

    const bw = W * 0.28
    const bh = H * 0.07
    buttons.forEach((btn, i) => {
      const bx = W * (0.18 + i * 0.32)
      const rect = this.add.rectangle(bx, barY, bw, bh, 0x3d2200)
        .setStrokeStyle(1, 0xd4a017, 0.5)
        .setInteractive({ useHandCursor: true })

      this.add.text(bx, barY, btn.label, {
        fontSize: `${Math.floor(H * 0.022)}px`, color: '#d4a017',
      }).setOrigin(0.5)

      rect.on('pointerdown', () => {
        if (btn.key === 'build') {
          this.scene.start('BuildScene', { state: this.state, faction: this.faction })
        }
      })
    })
  }
}
