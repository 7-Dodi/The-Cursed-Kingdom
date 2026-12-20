import Phaser from 'phaser';
import { COLORS, GAME_HEIGHT, GAME_WIDTH, PHYSICS, TEXT_PT } from '../config/constants';
import { SoundManager } from '../audio/SoundManager';
import { GameRunData } from '../types/game';

interface EndStats {
  score: number;
  coins: number;
  enemiesDefeated: number;
  levelIndex: number;
}

export class GameOverScene extends Phaser.Scene {
  constructor() {
    super('GameOverScene');
  }

  public create(data: EndStats): void {
    document.getElementById('touch-controls')?.classList.add('hidden');
    SoundManager.get().stopMusic();
    SoundManager.get().playDefeat();

    try {
      const prev = Number(localStorage.getItem('tck_highscore') ?? '0') || 0;
      if (data.score > prev) localStorage.setItem('tck_highscore', String(data.score));
    } catch {
      // ignore
    }

    this.add.image(0, 0, 'bg_graveyard_sky').setOrigin(0, 0).setAlpha(0.75);
    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x0b0512, 0.72);

    const panel = this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, 560, 360, COLORS.PANEL_BG, 0.94);
    panel.setStrokeStyle(3, COLORS.CRIMSON, 0.95);

    this.add
      .text(GAME_WIDTH / 2, 152, TEXT_PT.GAME_OVER, {
        fontFamily: '"Cinzel", "Press Start 2P", serif',
        fontSize: '40px',
        color: '#ff6464',
        stroke: '#1f080e',
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    this.add
      .text(GAME_WIDTH / 2, 206, TEXT_PT.DEFEAT_MSG, {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '9px',
        color: '#e0d2e8',
      })
      .setOrigin(0.5);

    this.add
      .text(
        GAME_WIDTH / 2,
        266,
        `PONTUAÇÃO FINAL: ${data.score}\n\nMOEDAS: ${data.coins}   INIMIGOS: ${data.enemiesDefeated}\nFASE ALCANÇADA: ${data.levelIndex + 1}`,
        {
          fontFamily: '"Press Start 2P", monospace',
          fontSize: '10px',
          color: '#ffe07a',
          align: 'center',
          lineSpacing: 8,
        }
      )
      .setOrigin(0.5);

    this.makeBtn(GAME_WIDTH / 2, 344, TEXT_PT.RESTART_GAME, 0x4f1a29, COLORS.GOLD, () => {
      SoundManager.get().playClick();
      const startData: GameRunData = {
        levelIndex: 0,
        score: 0,
        coins: 0,
        lives: PHYSICS.PLAYER_START_LIVES,
        hp: PHYSICS.PLAYER_MAX_HP,
        enemiesDefeated: 0,
        elapsedSec: 0,
        checkpoint: null,
      };
      this.scene.start('GameScene', startData);
    });

    this.makeBtn(GAME_WIDTH / 2, 402, TEXT_PT.MENU, 0x241738, 0x8e72b8, () => {
      SoundManager.get().playClick();
      this.scene.start('MenuScene');
    });
  }

  private makeBtn(
    x: number,
    y: number,
    label: string,
    bgColor: number,
    borderColor: number,
    onClick: () => void
  ): void {
    const c = this.add.container(x, y);
    const bg = this.add.rectangle(0, 0, 300, 44, bgColor, 0.96);
    bg.setStrokeStyle(2, borderColor, 0.95);
    const txt = this.add
      .text(0, 0, label, {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '11px',
        color: COLORS.CREAM_HEX,
      })
      .setOrigin(0.5);
    c.add([bg, txt]);
    bg.setInteractive({ useHandCursor: true })
      .on('pointerover', () => {
        c.setScale(1.04);
        txt.setColor('#ffe48f');
      })
      .on('pointerout', () => {
        c.setScale(1);
        txt.setColor(COLORS.CREAM_HEX);
      })
      .on('pointerdown', onClick);
  }
}
