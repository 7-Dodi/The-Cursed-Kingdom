import Phaser from 'phaser';
import { COLORS, GAME_HEIGHT, GAME_WIDTH, TEXT_PT } from '../config/constants';
import { SoundManager } from '../audio/SoundManager';

export class PauseScene extends Phaser.Scene {
  constructor() {
    super('PauseScene');
  }

  public create(): void {
    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x05030a, 0.68);
    const panel = this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, 420, 320, COLORS.PANEL_BG, 0.96);
    panel.setStrokeStyle(3, COLORS.GOLD, 0.95);

    this.add
      .text(GAME_WIDTH / 2, 165, TEXT_PT.PAUSE, {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '20px',
        color: COLORS.GOLD_HEX,
      })
      .setOrigin(0.5);

    const resume = () => {
      SoundManager.get().playClick();
      this.scene.stop();
      this.scene.resume('GameScene');
    };

    this.makeBtn(GAME_WIDTH / 2, 232, TEXT_PT.CONTINUE, 0x3b1f54, COLORS.GOLD, resume);

    this.makeBtn(GAME_WIDTH / 2, 290, TEXT_PT.RESTART_LEVEL, 0x241738, 0x8e72b8, () => {
      SoundManager.get().playClick();
      this.scene.stop();
      const gs = this.scene.get('GameScene') as Phaser.Scene & { restartCurrentLevel: () => void };
      gs.restartCurrentLevel();
    });

    const muteLabel = SoundManager.get().isMuted() ? TEXT_PT.AUDIO_OFF : TEXT_PT.AUDIO_ON;
    const muteBtn = this.makeBtn(GAME_WIDTH / 2, 348, muteLabel, 0x241738, 0x8e72b8, () => {
      const m = SoundManager.get().toggleMute();
      const t = muteBtn.getAt(1) as Phaser.GameObjects.Text;
      t.setText(m ? TEXT_PT.AUDIO_OFF : TEXT_PT.AUDIO_ON);
    });

    this.makeBtn(GAME_WIDTH / 2, 400, TEXT_PT.MENU, 0x451a2b, 0xc94a5f, () => {
      SoundManager.get().playClick();
      this.scene.stop();
      this.scene.stop('GameScene');
      this.scene.start('MenuScene');
    });

    this.input.keyboard?.on('keydown-ESC', resume);
  }

  private makeBtn(
    x: number,
    y: number,
    label: string,
    bgColor: number,
    borderColor: number,
    onClick: () => void
  ): Phaser.GameObjects.Container {
    const c = this.add.container(x, y);
    const bg = this.add.rectangle(0, 0, 290, 42, bgColor, 0.95);
    bg.setStrokeStyle(2, borderColor, 0.95);
    const txt = this.add
      .text(0, 0, label, {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '10px',
        color: COLORS.CREAM_HEX,
      })
      .setOrigin(0.5);
    c.add([bg, txt]);
    bg.setInteractive({ useHandCursor: true })
      .on('pointerover', () => {
        c.setScale(1.03);
        txt.setColor('#ffe48f');
      })
      .on('pointerout', () => {
        c.setScale(1);
        txt.setColor(COLORS.CREAM_HEX);
      })
      .on('pointerdown', onClick);
    return c;
  }
}
