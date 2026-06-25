import Phaser from 'phaser'

/**
 * MenuScene — 主菜单
 * Fun hypothesis: 玩家第一眼看到"三国风云"四个字和势力选择，3秒内想点进去
 */
export class MenuScene extends Phaser.Scenes.Scene {
  private faction!: number

  constructor() {
    super({ key: 'MenuScene' })
  }

  create() {
    const W = this.cameras.main.width
    const H = this.cameras.main.height

    // 背景渐变
    const bg = this.add.graphics()
    bg.fillGradientStyle(0x1a0f0a, 0x1a0f0a, 0x3d1a00, 0x3d1a00, 1)
    bg.fillRect(0, 0, W, H)

    // 装饰性中轴线
    const axis = this.add.graphics()
    axis.lineStyle(2, 0xd4a017, 0.3)
    axis.lineBetween(W / 2, 0, W / 2, H)

    // 标题
    const title = this.add.text(W / 2, H * 0.18, '三国风云', {
      fontSize: `${Math.floor(W * 0.14)}px`,
      fontFamily: 'STKaiti, KaiTi, serif',
      color: '#d4a017',
      stroke: '#3d2200',
      strokeThickness: 6,
    }).setOrigin(0.5)

    // 副标题
    this.add.text(W / 2, H * 0.26, 'CLASH OF THREE KINGDOMS', {
      fontSize: '14px', fontFamily: 'Arial', color: '#a07800',
      letterSpacing: 4,
    }).setOrigin(0.5)

    // 势力选择区
    const factions = [
      { name: '魏', color: 0x1a3d8b, sub: '曹操', desc: '骑兵强势\n资源丰富' },
      { name: '蜀', color: 0x1a6b1a, sub: '刘备', desc: '步兵坚固\n防御强大' },
      { name: '吴', color: 0x8b1a1a, sub: '孙权', desc: '弓兵远程\n水师精通' },
    ]

    const cardW = W * 0.26
    const cardH = H * 0.28
    const cardY = H * 0.45
    const gap = W * 0.04

    factions.forEach((f, i) => {
      const cx = W / 2 + (i - 1) * (cardW + gap)
      this.makeFactionCard(cx, cardY, cardW, cardH, f, i)
    })

    // 开始按钮
    const btnY = H * 0.84
    const btnW = W * 0.6
    const btnH = H * 0.07
    const btn = this.add.rectangle(W / 2, btnY, btnW, btnH, 0xd4a017)
      .setInteractive({ useHandCursor: true })

    const btnText = this.add.text(W / 2, btnY, '选择势力 · 踏入三国', {
      fontSize: `${Math.floor(H * 0.026)}px`,
      fontFamily: 'STKaiti, KaiTi, serif', color: '#1a0f0a',
      fontStyle: 'bold',
    }).setOrigin(0.5)

    btn.on('pointerover', () => btn.setFillStyle(0xffc107))
    btn.on('pointerout', () => btn.setFillStyle(0xd4a017))
    btn.on('pointerdown', () => {
      this.cameras.main.fadeOut(400, 26, 15, 10)
      this.time.delayedCall(500, () => this.scene.start('WorldMapScene', { faction: this.faction ?? 0 }))
    })

    // 默认选魏
    this.faction = 0
    this.events.on('faction_selected', (f: number) => {
      this.faction = f
    })
  }

  private makeFactionCard(
    cx: number, cy: number, w: number, h: number,
    f: { name: string; color: number; sub: string; desc: string },
    idx: number
  ) {
    const card = this.add.rectangle(cx, cy, w, h, f.color)
      .setInteractive({ useHandCursor: true })
      .setStrokeStyle(2, 0xd4a017, 0.6)

    const border = this.add.rectangle(cx, cy, w, h, 0x000000, 0)
      .setStrokeStyle(3, 0xd4a017)

    const label = this.add.text(cx, cy - h * 0.25, f.name, {
      fontSize: `${Math.floor(w * 0.5)}px`,
      fontFamily: 'STKaiti, serif', color: '#d4a017', fontStyle: 'bold',
    }).setOrigin(0.5)

    const sub = this.add.text(cx, cy - h * 0.05, f.sub, {
      fontSize: `${Math.floor(w * 0.18)}px`, color: '#ffffff',
    }).setOrigin(0.5)

    const desc = this.add.text(cx, cy + h * 0.2, f.desc, {
      fontSize: `${Math.floor(w * 0.12)}px`, color: '#cccccc',
      align: 'center', lineSpacing: 6,
    }).setOrigin(0.5, 0)

    card.on('pointerover', () => {
      border.setStrokeStyle(4, 0xffc107)
      label.setScale(1.1)
    })
    card.on('pointerout', () => {
      border.setStrokeStyle(3, 0xd4a017)
      label.setScale(1)
    })
    card.on('pointerdown', () => {
      this.events.emit('faction_selected', idx)
      // 视觉反馈：缩放动画
      this.tweens.add({ targets: card, scaleX: 0.95, scaleY: 0.95, duration: 80, yoyo: true })
    })
  }
}
