import Phaser from 'phaser';
import { COLORS, GAME_HEIGHT, GAME_WIDTH, TEXT_PT } from '../config/constants';
import { SoundManager } from '../audio/SoundManager';
import { LEVELS } from '../levels';
import { buildLevelRunData, SaveManager } from '../storage/SaveManager';
import { LevelCompleteData } from '../types/game';

export class LevelCompleteScene extends Phaser.Scene {
  constructor() {
    super('LevelCompleteScene');
  }

  public create(data: LevelCompleteData): void {
    document.getElementById('touch-controls')?.classList.add('hidden');
    SoundManager.get().stopMusic();
    SoundManager.get().playVictory();

    const completed = LEVELS[Math.min(data.completedLevelIndex, LEVELS.length - 1)];
    const next = LEVELS[Math.min(data.nextLevelIndex, LEVELS.length - 1)];
    const theme = completed?.theme ?? 'forest';

    this.add.image(0, 0, `bg_${theme}_sky`).setOrigin(0, 0);
    this.add.image(0, 0, `bg_${theme}_far`).setOrigin(0, 0);
    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x0c0818, 0.68);

    // Celebratory floating sparkles
    for (let i = 0; i < 24; i++) {
      const p = this.add
        .image(Phaser.Math.Between(40, GAME_WIDTH - 40), Phaser.Math.Between(40, GAME_HEIGHT - 40), 'particle')
        .setTint(Phaser.Math.RND.pick([0xf4c95d, 0x4ad68c, 0xffffff]))
        .setScale(Phaser.Math.FloatBetween(0.55, 1.15))
        .setAlpha(0.75);
      this.tweens.add({
        targets: p,
        y: p.y - Phaser.Math.Between(50, 120),
        alpha: 0,
        duration: Phaser.Math.Between(1400, 2800),
        repeat: -1,
        delay: Phaser.Math.Between(0, 900),
      });
    }

    const panel = this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, 640, 410, COLORS.PANEL_BG, 0.95);
    panel.setStrokeStyle(3, COLORS.GOLD, 1);

    this.add
      .text(GAME_WIDTH / 2, 114, TEXT_PT.LEVEL_COMPLETE, {
        fontFamily: '"Cinzel", "Press Start 2P", serif',
        fontSize: '36px',
        color: COLORS.GOLD_HEX,
        stroke: '#1d0d24',
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    this.add
      .text(GAME_WIDTH / 2, 158, `${completed.subtitle}: ${completed.name}`, {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '10px',
        color: '#f5ecd7',
      })
      .setOrigin(0.5);

    this.add
      .text(GAME_WIDTH / 2, 190, `✓ ${TEXT_PT.LEVEL_UNLOCKED}: ${next.subtitle} — ${next.name}`, {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '8px',
        color: '#7dffb3',
      })
      .setOrigin(0.5);

    this.add
      .text(
        GAME_WIDTH / 2,
        246,
        [
          `PONTOS DA FASE: +${data.levelScore}`,
          `PONTUAÇÃO TOTAL: ${data.score}`,
          `MOEDAS: ${data.coins}   DERROTADOS: ${data.enemiesDefeated}`,
        ].join('\n\n'),
        {
          fontFamily: '"Press Start 2P", monospace',
          fontSize: '9px',
          color: '#ffe07a',
          align: 'center',
        }
      )
      .setOrigin(0.5);

    this.add
      .text(GAME_WIDTH / 2, 298, 'Progresso salvo automaticamente! Vida restaurada (100%).', {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '7px',
        color: '#b8e0cc',
      })
      .setOrigin(0.5);

    this.makeBtn(GAME_WIDTH / 2, 342, TEXT_PT.NEXT_LEVEL, 0x264f39, COLORS.GOLD, () => {
      SoundManager.get().playClick();
      SaveManager.get().setCurrentLevel(data.nextLevelIndex);
      this.scene.start(
        'GameScene',
        buildLevelRunData(data.nextLevelIndex, {
          score: data.score,
          coins: data.coins,
          enemiesDefeated: data.enemiesDefeated,
          elapsedSec: data.elapsedSec,
        })
      );
    });

    this.makeBtn(GAME_WIDTH / 2, 394, TEXT_PT.LEVEL_SELECT, 0x2e1c4a, 0x8e72b8, () => {
      SoundManager.get().playClick();
      this.scene.start('MenuScene', { openLevelSelect: true });
    });

    this.makeBtn(GAME_WIDTH / 2, 444, TEXT_PT.MENU, 0x241738, 0x6b5691, () => {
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
    const bg = this.add.rectangle(0, 0, 320, 40, bgColor, 0.96);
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
