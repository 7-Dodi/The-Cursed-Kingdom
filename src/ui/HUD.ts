import Phaser from 'phaser';
import { COLORS, GAME_HEIGHT, GAME_WIDTH, TEXT_PT } from '../config/constants';
import { HudSnapshot } from '../types/game';

export class HUD {
  private container: Phaser.GameObjects.Container;
  private hpFill: Phaser.GameObjects.Rectangle;
  private hpText: Phaser.GameObjects.Text;
  private hearts: Phaser.GameObjects.Image[] = [];
  private coinText: Phaser.GameObjects.Text;
  private scoreText: Phaser.GameObjects.Text;
  private levelText: Phaser.GameObjects.Text;
  private muteBtn: Phaser.GameObjects.Text;
  private pauseBtn: Phaser.GameObjects.Text;

  private bossGroup: Phaser.GameObjects.Container;
  private bossNameText: Phaser.GameObjects.Text;
  private bossFill: Phaser.GameObjects.Rectangle;

  private toastText: Phaser.GameObjects.Text;
  private scene: Phaser.Scene;

  constructor(scene: Phaser.Scene, onToggleMute: () => void, onPause: () => void, isTouchDevice: boolean) {
    this.scene = scene;
    this.container = scene.add.container(0, 0).setScrollFactor(0).setDepth(100);

    // Top-left panel: Health bar + Lives
    const leftBg = scene.add.rectangle(16, 14, 242, 62, COLORS.PANEL_BG, 0.84).setOrigin(0, 0);
    leftBg.setStrokeStyle(2, COLORS.PANEL_BORDER, 0.9);
    this.container.add(leftBg);

    const hpLabel = scene.add.text(26, 22, 'VIDA', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '8px',
      color: '#e8d8b0',
    });
    const hpBg = scene.add.rectangle(68, 22, 174, 14, 0x291a2e, 1).setOrigin(0, 0);
    hpBg.setStrokeStyle(1, 0x735b8a, 1);
    this.hpFill = scene.add.rectangle(70, 24, 170, 10, 0xe03e4d, 1).setOrigin(0, 0);
    this.hpText = scene.add
      .text(155, 29, '100/100', {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '7px',
        color: '#ffffff',
        stroke: '#160b1c',
        strokeThickness: 2,
      })
      .setOrigin(0.5);

    this.container.add([hpLabel, hpBg, this.hpFill, this.hpText]);

    const livesLabel = scene.add.text(26, 48, 'VIDAS', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '8px',
      color: '#e8d8b0',
    });
    this.container.add(livesLabel);
    for (let i = 0; i < 3; i++) {
      const heart = scene.add.image(88 + i * 24, 52, 'heart').setScale(1.05);
      this.hearts.push(heart);
      this.container.add(heart);
    }

    // Center-top: Level badge
    const centerBg = scene.add.rectangle(GAME_WIDTH / 2, 14, 270, 34, COLORS.PANEL_BG, 0.82).setOrigin(0.5, 0);
    centerBg.setStrokeStyle(2, COLORS.PANEL_BORDER, 0.85);
    this.levelText = scene.add
      .text(GAME_WIDTH / 2, 31, 'FASE 1', {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '8px',
        color: COLORS.GOLD_HEX,
      })
      .setOrigin(0.5);
    this.container.add([centerBg, this.levelText]);

    // Top-right: Coins, Score, Mute, Pause
    const rightBg = scene.add.rectangle(GAME_WIDTH - 16, 14, 260, 62, COLORS.PANEL_BG, 0.84).setOrigin(1, 0);
    rightBg.setStrokeStyle(2, COLORS.PANEL_BORDER, 0.9);
    this.container.add(rightBg);

    const coinIcon = scene.add.sprite(GAME_WIDTH - 262, 29, 'coin', 0).setScale(0.95);
    coinIcon.play('coin_spin');
    this.coinText = scene.add.text(GAME_WIDTH - 246, 24, '0', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '10px',
      color: '#ffe07a',
    });
    this.scoreText = scene.add
      .text(GAME_WIDTH - 28, 25, 'PTS: 0', {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '8px',
        color: '#f5ecd7',
      })
      .setOrigin(1, 0);

    this.muteBtn = scene.add
      .text(GAME_WIDTH - 156, 52, TEXT_PT.AUDIO_ON, {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '7px',
        color: '#a8f0cb',
        backgroundColor: '#251a38',
        padding: { x: 6, y: 4 },
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', onToggleMute);

    this.pauseBtn = scene.add
      .text(GAME_WIDTH - 62, 52, 'PAUSAR', {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '7px',
        color: '#f4c95d',
        backgroundColor: '#251a38',
        padding: { x: 6, y: 4 },
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', onPause);

    this.container.add([coinIcon, this.coinText, this.scoreText, this.muteBtn, this.pauseBtn]);

    // Boss health bar (bottom-center, hidden until boss fight)
    this.bossGroup = scene.add.container(0, 0).setScrollFactor(0).setDepth(101).setVisible(false);
    const bossBgPanel = scene.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT - 56, 500, 40, COLORS.PANEL_BG, 0.92);
    bossBgPanel.setStrokeStyle(2, 0xd93898, 0.95);
    this.bossNameText = scene.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT - 66, TEXT_PT.BOSS_NAME, {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '8px',
        color: '#ff99dc',
      })
      .setOrigin(0.5);
    const bossBarBg = scene.add.rectangle(GAME_WIDTH / 2 - 220, GAME_HEIGHT - 46, 440, 12, 0x240c29, 1).setOrigin(0, 0.5);
    this.bossFill = scene.add.rectangle(GAME_WIDTH / 2 - 218, GAME_HEIGHT - 46, 436, 8, 0xd9269d, 1).setOrigin(0, 0.5);
    this.bossGroup.add([bossBgPanel, this.bossNameText, bossBarBg, this.bossFill]);

    // Toast notification (checkpoint, heal, etc.)
    this.toastText = scene.add
      .text(GAME_WIDTH / 2, 92, '', {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '11px',
        color: '#7dffb3',
        stroke: '#120a1f',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(110)
      .setAlpha(0);

    // Subtle controls hint bar at bottom for desktop users
    if (!isTouchDevice) {
      const hint = scene.add
        .text(GAME_WIDTH / 2, GAME_HEIGHT - 12, TEXT_PT.CONTROLS_SHORT, {
          fontFamily: '"Press Start 2P", monospace',
          fontSize: '7px',
          color: 'rgba(245, 236, 215, 0.72)',
          stroke: '#0d0917',
          strokeThickness: 3,
        })
        .setOrigin(0.5)
        .setScrollFactor(0)
        .setDepth(99);
      this.container.add(hint);
    }
  }

  public update(snap: HudSnapshot): void {
    const ratio = Math.max(0, Math.min(1, snap.hp / snap.maxHp));
    this.hpFill.setScale(ratio, 1);
    this.hpFill.setFillStyle(ratio > 0.5 ? 0x4ad68c : ratio > 0.25 ? 0xf4c95d : 0xe03e4d);
    this.hpText.setText(`${Math.ceil(snap.hp)}/${snap.maxHp}`);

    this.hearts.forEach((h, i) => {
      h.setAlpha(i < snap.lives ? 1 : 0.22);
      h.setTint(i < snap.lives ? 0xffffff : 0x555555);
    });

    this.coinText.setText(`${snap.coins}`);
    this.scoreText.setText(`PTS:${snap.score}`);
    this.levelText.setText(`${TEXT_PT.LEVEL_PREFIX} ${snap.levelIndex + 1}: ${snap.levelName}`);

    this.muteBtn.setText(snap.muted ? TEXT_PT.AUDIO_OFF : TEXT_PT.AUDIO_ON);
    this.muteBtn.setColor(snap.muted ? '#ff8a8a' : '#a8f0cb');

    if (snap.bossName && snap.bossMaxHp && snap.bossHp !== undefined && snap.bossHp > 0) {
      this.bossGroup.setVisible(true);
      this.bossNameText.setText(snap.bossName);
      this.bossFill.setScale(Math.max(0, snap.bossHp / snap.bossMaxHp), 1);
    } else {
      this.bossGroup.setVisible(false);
    }
  }

  public showToast(msg: string, color = '#7dffb3'): void {
    this.scene.tweens.killTweensOf(this.toastText);
    this.toastText.setText(msg).setColor(color).setAlpha(1).setY(102);
    this.scene.tweens.add({
      targets: this.toastText,
      y: 78,
      alpha: 0,
      duration: 1850,
      ease: 'Cubic.easeOut',
    });
  }
}
