import Phaser from 'phaser'
import { BootScene } from './scenes/BootScene'
import { MenuScene } from './scenes/MenuScene'
import { WorldMapScene } from './scenes/WorldMapScene'
import { BuildScene } from './scenes/BuildScene'
import { BattleScene } from './scenes/BattleScene'

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  width: 1080,
  height: 1920,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  backgroundColor: '#1a0f0a',
  parent: 'game-container',
  scene: [BootScene, MenuScene, WorldMapScene, BuildScene, BattleScene],
  physics: {
    default: 'arcade',
    arcade: { gravity: { x: 0, y: 0 }, debug: false },
  },
  render: { pixelArt: false, antialias: true },
}

export const game = new Phaser.Game(config)
