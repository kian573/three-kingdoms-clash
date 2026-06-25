import Phaser from 'phaser'

/**
 * BootScene — 加载资源、显示Logo/启动画面
 * Purpose: 初始化游戏资产，建立视觉基调
 */
export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' })
  }

  preload() {
    const bx = this.cameras.main.centerX
    const by = this.cameras.main.centerY + 80

    // 进度条
    const barBg = this.add.rectangle(bx, by, 400, 20, 0x3d2200)
    barBg.setStrokeStyle(2, 0xd4a017)

    const bar = this.add.rectangle(bx - 200, by, 0, 16, 0xd4a017)
    bar.setOrigin(0, 0.5)

    this.load.on('progress', (v: number) => {
      bar.width = 400 * v
    })

    this.add.text(bx, by + 60, '加载中…', {
      fontSize: '18px', color: '#d4a017',
    }).setOrigin(0.5)

    // 模拟加载进度
    for (let i = 0; i <= 20; i++) {
      this.load.emit('progress', i / 20)
    }

    this.generateAssets()
  }

  private generateAssets() {
    // 生成主城图形
    const makeCityGraphic = (key: string, w: number, h: number, base: number) => {
      const g = this.add.graphics() as Phaser.GameObjects.Graphics
      g.fillStyle(base, 1)
      g.fillRect(0, 0, w, h)
      g.fillStyle(0xd4a017, 1)
      g.fillRect(4, 4, w - 8, 4)
      g.fillStyle(0x8b6914, 1)
      g.fillRect(0, h - 6, w, 6)
      g.generateTexture(key, w, h)
      g.destroy()
    }

    makeCityGraphic('th_city_t1', 80, 80, 0x5c3d11)
    makeCityGraphic('th_city_t2', 100, 100, 0x6b4f1e)
    makeCityGraphic('th_city_t3', 120, 120, 0x8b6914)

    // 城墙砖块
    const makeWallTile = (key: string, size: number, color: number) => {
      const g = this.add.graphics() as Phaser.GameObjects.Graphics
      g.fillStyle(color, 1)
      g.fillRect(0, 0, size, size)
      g.lineStyle(1, 0x3d2200, 0.6)
      g.strokeRect(1, 1, size - 2, size - 2)
      g.fillStyle(0xd4a017, 0.3)
      g.fillRect(2, 2, 6, 4)
      g.generateTexture(key, size, size)
      g.destroy()
    }
    makeWallTile('wall_tile', 32, 0x7a5530)

    // 兵种图标（圆形+头盔条）
    const makeTroopIcon = (key: string, color: number) => {
      const g = this.add.graphics() as Phaser.GameObjects.Graphics
      g.fillStyle(color, 1)
      g.fillCircle(24, 24, 22)
      g.fillStyle(0xd4a017, 1)
      g.fillRect(14, 10, 20, 6)
      g.fillRect(10, 16, 28, 10)
      g.generateTexture(key, 48, 48)
      g.destroy()
    }
    makeTroopIcon('troop_infantry', 0x8b1a1a)
    makeTroopIcon('troop_archers', 0x1a5c2b)
    makeTroopIcon('troop_cavalry', 0x1a3d8b)
    makeTroopIcon('troop_general', 0xd4a017)

    // 资源图标（菱形宝石 - 用两个三角形拼接）
    const makeGemIcon = (key: string, color: number) => {
      const g = this.add.graphics() as Phaser.GameObjects.Graphics
      g.fillStyle(color, 1)
      // 上三角
      g.fillTriangle(16, 0, 32, 16, 0, 16)
      // 下三角
      g.fillTriangle(0, 16, 32, 16, 16, 32)
      g.generateTexture(key, 32, 32)
      g.destroy()
    }
    makeGemIcon('gem_gold', 0xffc107)
    makeGemIcon('gem_food', 0x8b4513)
    makeGemIcon('gem_gem', 0xe91e63)

    // 箭矢
    const makeArrow = (key: string) => {
      const g = this.add.graphics() as Phaser.GameObjects.Graphics
      g.fillStyle(0x8b6914, 1)
      g.fillRect(0, 12, 32, 4)
      g.fillStyle(0xcccccc, 1)
      g.fillTriangle(32, 14, 44, 14, 32, 8)
      g.generateTexture(key, 44, 28)
      g.destroy()
    }
    makeArrow('arrow')

    // 防御塔
    const makeTower = (key: string, color: number) => {
      const g = this.add.graphics() as Phaser.GameObjects.Graphics
      g.fillStyle(color, 1)
      g.fillRect(8, 8, 48, 80)
      g.fillStyle(0xd4a017, 1)
      g.fillRect(4, 4, 56, 8)
      g.fillStyle(0x3d2200, 1)
      g.fillRect(20, 88, 24, 8)
      g.generateTexture(key, 64, 96)
      g.destroy()
    }
    makeTower('tower_arrow', 0x7a5530)
    makeTower('tower_cannon', 0x5c3d11)
  }

  create() {
    this.cameras.main.fadeIn(800, 26, 15, 10)
    this.time.delayedCall(1000, () => {
      this.scene.start('MenuScene')
    })
  }
}
