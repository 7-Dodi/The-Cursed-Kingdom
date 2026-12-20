import Phaser from 'phaser';
import { COLORS, GAME_HEIGHT, GAME_WIDTH } from '../config/constants';
import { AssetManager } from '../graphics/AssetManager';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  public create(): void {
    this.cameras.main.setBackgroundColor(COLORS.DARK_BG);

    const title = this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 28, 'THE CURSED KINGDOM', {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '18px',
        color: COLORS.GOLD_HEX,
      })
      .setOrigin(0.5);

    const sub = this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT / 2 + 12, 'Carregando o reino...', {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '9px',
        color: '#c8b8e0',
      })
      .setOrigin(0.5);

    const barBg = this.add.rectangle(GAME_WIDTH / 2 - 140, GAME_HEIGHT / 2 + 44, 280, 14, 0x1e1530).setOrigin(0, 0.5);
    barBg.setStrokeStyle(2, COLORS.PANEL_BORDER);
    const barFill = this.add.rectangle(GAME_WIDTH / 2 - 137, GAME_HEIGHT / 2 + 44, 274, 8, COLORS.GOLD).setOrigin(0, 0.5);
    barFill.setScale(0.25, 1);

    // Build all procedural 16-bit textures and animations
    this.time.delayedCall(60, () => {
      AssetManager.buildAll(this);
      barFill.setScale(1, 1);
      this.time.delayedCall(180, () => {
        title.destroy();
        sub.destroy();
        this.scene.start('MenuScene');
      });
    });
  }
}
