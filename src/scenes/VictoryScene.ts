import Phaser from 'phaser';
import { COLORS, GAME_HEIGHT, GAME_WIDTH, TEXT_PT } from '../config/constants';
import { SoundManager } from '../audio/SoundManager';
import { buildLevelRunData, SaveManager } from '../storage/SaveManager';

interface VictoryStats {
  score: number;
  coins: number;
  enemiesDefeated: number;
  elapsedSec: number;
}

export class VictoryScene extends Phaser.Scene {
  constructor() {
    super('VictoryScene');
  }

  public create(data: VictoryStats): void {
    document.getElementById('touch-controls')?.classList.add('hidden');
    SoundManager.get().stopMusic();
    SoundManager.get().playVictory();

    SaveManager.get().recordScore(data.score);

    this.add.image(0, 0, 'bg_forest_sky').setOrigin(0, 0);
    this.add.image(0, 0, 'bg_forest_far').setOrigin(0, 0);
    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x160f26, 0.55);

    // Golden celebratory embers
    for (let i = 0; i < 36; i++) {
      const p = this.add
        .image(Phaser.Math.Between(0, GAME_WIDTH), Phaser.Math.Between(0, GAME_HEIGHT), 'particle')
        .setTint(Phaser.Math.RND.pick([0xf4c95d, 0x7dffb3, 0xffffff, 0xffd166]))
        .setScale(Phaser.Math.FloatBetween(0.6, 1.3));
      this.tweens.add({
        targets: p,
        y: p.y - Phaser.Math.Between(80, 200),
        alpha: 0,
        duration: Phaser.Math.Between(1600, 3400),
        repeat: -1,
        delay: Phaser.Math.Between(0, 1200),
      });
    }

    const panel = this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, 660, 420, COLORS.PANEL_BG, 0.92);
    panel.setStrokeStyle(3, COLORS.GOLD, 1);

    this.add
      .text(GAME_WIDTH / 2, 118, TEXT_PT.VICTORY, {
        fontFamily: '"Cinzel", "Press Start 2P", serif',
        fontSize: '46px',
        color: COLORS.GOLD_HEX,
        stroke: '#261408',
        strokeThickness: 7,
      })
      .setOrigin(0.5);

    const hero = this.add.sprite(GAME_WIDTH / 2 - 260, 134, 'warrior', 0).setScale(1.3);
    hero.play('warrior_idle');
    const heroR = this.add.sprite(GAME_WIDTH / 2 + 260, 134, 'warrior', 0).setScale(1.3).setFlipX(true);
    heroR.play('warrior_idle');

    this.add
      .text(GAME_WIDTH / 2, 180, TEXT_PT.VICTORY_MSG, {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '9px',
        color: '#a8ffd0',
        wordWrap: { width: 580 },
        align: 'center',
        lineSpacing: 6,
      })
      .setOrigin(0.5);

    const mins = Math.floor(data.elapsedSec / 60);
    const secs = Math.floor(data.elapsedSec % 60);
    const timeStr = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

    this.add
      .text(
        GAME_WIDTH / 2,
        244,
        `PONTUAÇÃO FINAL: ${data.score}\n\nMOEDAS: ${data.coins}   DERROTADOS: ${data.enemiesDefeated}\nTEMPO: ${timeStr}`,
        {
          fontFamily: '"Press Start 2P", monospace',
          fontSize: '10px',
          color: '#ffe899',
          align: 'center',
          lineSpacing: 8,
        }
      )
      .setOrigin(0.5);

    this.add
      .text(GAME_WIDTH / 2, 294, '✓ Campanha salva como concluída! Todas as fases desbloqueadas.', {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '7px',
        color: '#b8e0cc',
      })
      .setOrigin(0.5);

    this.makeBtn(GAME_WIDTH / 2, 336, TEXT_PT.PLAY_AGAIN, 0x2a543c, COLORS.GOLD, () => {
      SoundManager.get().playClick();
      // Preserves unlocked levels so player can replay freely from Level 1 with full HP
      this.scene.start('GameScene', buildLevelRunData(0));
    });

    this.makeBtn(GAME_WIDTH / 2, 386, TEXT_PT.LEVEL_SELECT, 0x2e1c4a, 0x8e72b8, () => {
      SoundManager.get().playClick();
      this.scene.start('MenuScene', { openLevelSelect: true });
    });

    this.makeBtn(GAME_WIDTH / 2, 436, TEXT_PT.MENU, 0x241738, 0x6b5691, () => {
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
    const bg = this.add.rectangle(0, 0, 310, 40, bgColor, 0.96);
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
