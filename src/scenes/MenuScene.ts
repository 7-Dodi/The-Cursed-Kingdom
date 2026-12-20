import Phaser from 'phaser';
import { COLORS, GAME_HEIGHT, GAME_WIDTH, TEXT_PT } from '../config/constants';
import { SoundManager } from '../audio/SoundManager';
import { LEVELS } from '../levels';
import { buildLevelRunData, SaveManager } from '../storage/SaveManager';

interface MenuInitData {
  openLevelSelect?: boolean;
}

export class MenuScene extends Phaser.Scene {
  private farLayer!: Phaser.GameObjects.TileSprite;
  private midLayer!: Phaser.GameObjects.TileSprite;
  private modal?: Phaser.GameObjects.Container;
  private muteBtn!: Phaser.GameObjects.Text;
  private openLevelSelectOnCreate = false;

  constructor() {
    super('MenuScene');
  }

  public init(data?: MenuInitData): void {
    this.openLevelSelectOnCreate = data?.openLevelSelect === true;
  }

  public create(): void {
    // Ensure touch controls are hidden on menu
    document.getElementById('touch-controls')?.classList.add('hidden');

    SoundManager.get().playMusic('menu');
    this.input.once('pointerdown', () => SoundManager.get().unlock());
    this.input.keyboard?.once('keydown', () => SoundManager.get().unlock());

    const save = SaveManager.get().load();
    const hasSave = SaveManager.get().hasSave();

    // Parallax atmospheric backdrop
    this.add.tileSprite(0, 0, GAME_WIDTH, GAME_HEIGHT, 'bg_forest_sky').setOrigin(0, 0);
    this.farLayer = this.add.tileSprite(0, 0, GAME_WIDTH, GAME_HEIGHT, 'bg_forest_far').setOrigin(0, 0);
    this.midLayer = this.add.tileSprite(0, 0, GAME_WIDTH, GAME_HEIGHT, 'bg_forest_mid').setOrigin(0, 0);

    // Subtle dark vignette overlay
    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x0b0714, 0.36);

    // Scenic stone platform with animated warrior & torches
    for (let x = 0; x < GAME_WIDTH; x += 32) {
      this.add.image(x + 16, GAME_HEIGHT - 48, 'tile_forest_top');
      this.add.image(x + 16, GAME_HEIGHT - 16, 'tile_forest_fill');
    }
    this.add.image(110, GAME_HEIGHT - 128, 'prop_tree');
    this.add.image(850, GAME_HEIGHT - 128, 'prop_tree').setFlipX(true);
    this.add.image(250, GAME_HEIGHT - 102, 'prop_ruin_pillar');
    this.add.image(710, GAME_HEIGHT - 102, 'prop_ruin_pillar').setFlipX(true);

    const torchL = this.add.sprite(298, GAME_HEIGHT - 82, 'torch', 0);
    torchL.play('torch_burn');
    const torchR = this.add.sprite(662, GAME_HEIGHT - 82, 'torch', 0);
    torchR.play('torch_burn');

    const hero = this.add.sprite(210, GAME_HEIGHT - 86, 'warrior', 0).setScale(1.6);
    hero.play('warrior_idle');

    const witchPreview = this.add.sprite(760, GAME_HEIGHT - 140, 'dark_witch', 0).setScale(1.3).setFlipX(true);
    witchPreview.play('witch_float');
    this.tweens.add({
      targets: witchPreview,
      y: witchPreview.y - 16,
      duration: 1800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // Floating atmospheric embers / fireflies
    for (let i = 0; i < 24; i++) {
      const fx = this.add
        .image(Phaser.Math.Between(0, GAME_WIDTH), Phaser.Math.Between(60, GAME_HEIGHT - 80), 'particle')
        .setTint(i % 3 === 0 ? 0xc875ff : 0xf7d86a)
        .setScale(Phaser.Math.FloatBetween(0.45, 0.9))
        .setAlpha(Phaser.Math.FloatBetween(0.25, 0.7));
      this.tweens.add({
        targets: fx,
        y: fx.y - Phaser.Math.Between(35, 90),
        x: fx.x + Phaser.Math.Between(-25, 25),
        alpha: 0,
        duration: Phaser.Math.Between(2400, 4800),
        repeat: -1,
        delay: Phaser.Math.Between(0, 2200),
      });
    }

    // Main Title
    const title = this.add
      .text(GAME_WIDTH / 2, 92, TEXT_PT.TITLE, {
        fontFamily: '"Cinzel", "Press Start 2P", serif',
        fontSize: '44px',
        fontStyle: 'bold',
        color: COLORS.GOLD_HEX,
        stroke: '#1b0b24',
        strokeThickness: 8,
      })
      .setOrigin(0.5);

    this.tweens.add({
      targets: title,
      y: title.y - 5,
      duration: 2100,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    this.add
      .text(GAME_WIDTH / 2, 138, `— ${TEXT_PT.SUBTITLE} —`, {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '12px',
        color: '#d9c8f0',
        stroke: '#13091f',
        strokeThickness: 4,
      })
      .setOrigin(0.5);

    // Menu Buttons (5 options: Novo Jogo, Continuar, Selecionar Fase, Instruções, Créditos)
    const resumeLevel = LEVELS[Math.min(save.lastLevelIndex, LEVELS.length - 1)];

    this.createButton(GAME_WIDTH / 2, 200, TEXT_PT.NEW_GAME, 0x3b1f54, COLORS.GOLD, () => {
      SoundManager.get().unlock();
      SoundManager.get().playClick();
      SaveManager.get().startNewCampaign();
      this.scene.start('GameScene', buildLevelRunData(0));
    });

    this.createButton(
      GAME_WIDTH / 2,
      254,
      TEXT_PT.CONTINUE,
      hasSave ? 0x1e4736 : 0x1b1724,
      hasSave ? COLORS.EMERALD : 0x453e52,
      () => {
        if (!hasSave) return;
        SoundManager.get().unlock();
        SoundManager.get().playClick();
        const latest = SaveManager.get().load();
        const targetIndex = Math.min(latest.lastLevelIndex, latest.highestUnlockedLevel, LEVELS.length - 1);
        this.scene.start(
          'GameScene',
          buildLevelRunData(targetIndex, {
            score: latest.lastScore,
            coins: latest.totalCoins,
            enemiesDefeated: latest.totalEnemiesDefeated,
          })
        );
      },
      {
        enabled: hasSave,
        subtitle: hasSave ? `${resumeLevel.subtitle}: ${resumeLevel.name}` : TEXT_PT.NO_SAVE,
      }
    );

    this.createButton(GAME_WIDTH / 2, 314, TEXT_PT.LEVEL_SELECT, 0x2a1c42, COLORS.GOLD, () => {
      SoundManager.get().unlock();
      SoundManager.get().playClick();
      this.showLevelSelect();
    });

    this.createButton(GAME_WIDTH / 2, 368, TEXT_PT.INSTRUCTIONS, 0x241738, 0x8e72b8, () => {
      SoundManager.get().unlock();
      SoundManager.get().playClick();
      this.showInstructions();
    });

    this.createButton(GAME_WIDTH / 2, 422, TEXT_PT.CREDITS, 0x241738, 0x8e72b8, () => {
      SoundManager.get().unlock();
      SoundManager.get().playClick();
      this.showCredits();
    });

    // Audio toggle button (top-right)
    this.muteBtn = this.add
      .text(GAME_WIDTH - 22, 22, SoundManager.get().isMuted() ? TEXT_PT.AUDIO_OFF : TEXT_PT.AUDIO_ON, {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '9px',
        color: SoundManager.get().isMuted() ? '#ff9494' : '#7dffb3',
        backgroundColor: '#1a112b',
        padding: { x: 10, y: 7 },
      })
      .setOrigin(1, 0)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', () => {
        SoundManager.get().unlock();
        const muted = SoundManager.get().toggleMute();
        this.muteBtn.setText(muted ? TEXT_PT.AUDIO_OFF : TEXT_PT.AUDIO_ON);
        this.muteBtn.setColor(muted ? '#ff9494' : '#7dffb3');
      });

    // High score display (top-left)
    if (save.highScore > 0) {
      this.add
        .text(22, 22, `RECORDE: ${save.highScore}`, {
          fontFamily: '"Press Start 2P", monospace',
          fontSize: '9px',
          color: '#ffe07a',
          backgroundColor: '#1a112b',
          padding: { x: 10, y: 7 },
        })
        .setOrigin(0, 0);
    }

    // Campaign completed badge
    if (save.campaignCompleted) {
      this.add
        .text(22, 52, '★ CAMPANHA CONCLUÍDA', {
          fontFamily: '"Press Start 2P", monospace',
          fontSize: '7px',
          color: '#7dffb3',
          backgroundColor: '#162922',
          padding: { x: 8, y: 5 },
        })
        .setOrigin(0, 0);
    }

    this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT - 16, '3 FASES • CHEFE FINAL • PROGRESSO SALVO', {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '8px',
        color: 'rgba(245, 236, 215, 0.72)',
      })
      .setOrigin(0.5);

    if (this.openLevelSelectOnCreate) {
      this.openLevelSelectOnCreate = false;
      this.showLevelSelect();
    }
  }

  public update(_time: number, delta: number): void {
    this.farLayer.tilePositionX += delta * 0.014;
    this.midLayer.tilePositionX += delta * 0.032;
  }

  private createButton(
    x: number,
    y: number,
    label: string,
    bgColor: number,
    borderColor: number,
    onClick: () => void,
    options?: { width?: number; height?: number; enabled?: boolean; subtitle?: string; fontSize?: string }
  ): Phaser.GameObjects.Container {
    const enabled = options?.enabled ?? true;
    const width = options?.width ?? 300;
    const height = options?.height ?? (options?.subtitle ? 48 : 42);
    const c = this.add.container(x, y);

    const bg = this.add.rectangle(0, 0, width, height, bgColor, enabled ? 0.94 : 0.62);
    bg.setStrokeStyle(3, borderColor, enabled ? 0.95 : 0.45);

    const txt = this.add
      .text(0, options?.subtitle ? -6 : 0, label, {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: options?.fontSize ?? '11px',
        color: enabled ? COLORS.CREAM_HEX : '#7c738a',
      })
      .setOrigin(0.5);

    c.add([bg, txt]);

    if (options?.subtitle) {
      const sub = this.add
        .text(0, 12, options.subtitle, {
          fontFamily: '"Press Start 2P", monospace',
          fontSize: '6.5px',
          color: enabled ? '#9cf5c8' : '#655e70',
        })
        .setOrigin(0.5);
      c.add(sub);
    }

    if (enabled) {
      bg.setInteractive({ useHandCursor: true })
        .on('pointerover', () => {
          c.setScale(1.04);
          bg.setStrokeStyle(3, 0xffe48f, 1);
          txt.setColor('#ffe48f');
        })
        .on('pointerout', () => {
          c.setScale(1);
          bg.setStrokeStyle(3, borderColor, 0.95);
          txt.setColor(COLORS.CREAM_HEX);
        })
        .on('pointerdown', onClick);
    }

    return c;
  }

  private showLevelSelect(): void {
    this.closeModal();
    const save = SaveManager.get().load();
    const m = this.add.container(0, 0).setDepth(60);

    const dim = this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x05030a, 0.8);
    dim.setInteractive();
    const panel = this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, 740, 410, COLORS.PANEL_BG, 0.97);
    panel.setStrokeStyle(3, COLORS.GOLD, 0.95);

    const header = this.add
      .text(GAME_WIDTH / 2, 108, TEXT_PT.LEVEL_SELECT, {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '18px',
        color: COLORS.GOLD_HEX,
      })
      .setOrigin(0.5);

    const subHeader = this.add
      .text(GAME_WIDTH / 2, 138, 'Escolha uma fase desbloqueada para iniciar com 100% de vida', {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '7.5px',
        color: '#cbbde0',
      })
      .setOrigin(0.5);

    m.add([dim, panel, header, subHeader]);

    LEVELS.forEach((lvl, idx) => {
      const status = SaveManager.get().getLevelStatus(idx);
      const unlocked = status !== 'locked';
      const cardY = 200 + idx * 72;

      const cardBgColor =
        status === 'completed' ? 0x1a382c : status === 'unlocked' ? 0x2a1c44 : 0x181421;
      const cardBorder =
        status === 'completed' ? COLORS.EMERALD : status === 'unlocked' ? COLORS.GOLD : 0x453d54;

      const card = this.add.container(GAME_WIDTH / 2, cardY);
      const bg = this.add.rectangle(0, 0, 620, 58, cardBgColor, unlocked ? 0.96 : 0.65);
      bg.setStrokeStyle(2, cardBorder, unlocked ? 0.95 : 0.45);

      const titleTxt = this.add
        .text(-286, -10, `${lvl.subtitle.toUpperCase()} — ${lvl.name}`, {
          fontFamily: '"Press Start 2P", monospace',
          fontSize: '10px',
          color: unlocked ? COLORS.CREAM_HEX : '#6e657d',
        })
        .setOrigin(0, 0.5);

      const best = save.bestScoresByLevel[idx];
      const infoLine =
        status === 'completed'
          ? `Melhor pontuação: ${best ?? 0} pts`
          : status === 'unlocked'
          ? 'Pronta para jogar'
          : 'Conclua a fase anterior para desbloquear';
      const infoTxt = this.add
        .text(-286, 12, infoLine, {
          fontFamily: '"Press Start 2P", monospace',
          fontSize: '7px',
          color: status === 'completed' ? '#8ef5c0' : unlocked ? '#d8c9f0' : '#585066',
        })
        .setOrigin(0, 0.5);

      const badgeLabel =
        status === 'completed'
          ? `★ ${TEXT_PT.LEVEL_STATUS_COMPLETED}`
          : status === 'unlocked'
          ? TEXT_PT.LEVEL_STATUS_UNLOCKED
          : `🔒 ${TEXT_PT.LEVEL_STATUS_LOCKED}`;
      const badgeColor =
        status === 'completed' ? '#7dffb3' : status === 'unlocked' ? '#ffe07a' : '#857b96';
      const badge = this.add
        .text(286, 0, badgeLabel, {
          fontFamily: '"Press Start 2P", monospace',
          fontSize: '8px',
          color: badgeColor,
        })
        .setOrigin(1, 0.5);

      card.add([bg, titleTxt, infoTxt, badge]);

      if (unlocked) {
        bg.setInteractive({ useHandCursor: true })
          .on('pointerover', () => {
            card.setScale(1.02);
            bg.setStrokeStyle(3, 0xffe48f, 1);
          })
          .on('pointerout', () => {
            card.setScale(1);
            bg.setStrokeStyle(2, cardBorder, 0.95);
          })
          .on('pointerdown', () => {
            SoundManager.get().unlock();
            SoundManager.get().playClick();
            SaveManager.get().setCurrentLevel(idx);
            this.scene.start('GameScene', buildLevelRunData(idx));
          });
      }

      m.add(card);
    });

    const back = this.createButton(GAME_WIDTH / 2, 424, TEXT_PT.BACK, 0x3b1f54, COLORS.GOLD, () => {
      SoundManager.get().playClick();
      this.closeModal();
    });
    m.add(back);

    this.modal = m;
  }

  private showInstructions(): void {
    this.closeModal();
    const m = this.add.container(0, 0).setDepth(60);
    const dim = this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x05030a, 0.78);
    dim.setInteractive();
    const panel = this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, 700, 390, COLORS.PANEL_BG, 0.97);
    panel.setStrokeStyle(3, COLORS.GOLD, 0.95);

    const header = this.add
      .text(GAME_WIDTH / 2, 122, 'INSTRUÇÕES', {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '18px',
        color: COLORS.GOLD_HEX,
      })
      .setOrigin(0.5);

    const bodyText = [
      'OBJETIVO:',
      'Atravesse a Floresta, o Cemitério e o Castelo',
      'para derrotar Malvória e quebrar a maldição!',
      '',
      'CONTROLES (TECLADO):',
      'A / ←  : Mover para a esquerda',
      'D / →  : Mover para a direita',
      'SHIFT  : Correr mais rápido',
      'W / ↑ / Espaço : Pular',
      'J / X  : Atacar com a espada',
      'ESC    : Pausar o jogo',
      '',
      'DICAS:',
      '• Quebre caixas e barris para achar moedas e poções.',
      '• Acenda os braseiros para salvar seu checkpoint.',
      '• Ao concluir uma fase, seu progresso é salvo automaticamente.',
    ].join('\n');

    const body = this.add
      .text(GAME_WIDTH / 2, 266, bodyText, {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '9px',
        color: '#f2e8cf',
        align: 'center',
        lineSpacing: 8,
      })
      .setOrigin(0.5);

    const back = this.createButton(GAME_WIDTH / 2, 422, TEXT_PT.BACK, 0x3b1f54, COLORS.GOLD, () => {
      SoundManager.get().playClick();
      this.closeModal();
    });

    m.add([dim, panel, header, body, back]);
    this.modal = m;
  }

  private showCredits(): void {
    this.closeModal();
    const m = this.add.container(0, 0).setDepth(60);
    const dim = this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x05030a, 0.78);
    dim.setInteractive();
    const panel = this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, 620, 320, COLORS.PANEL_BG, 0.97);
    panel.setStrokeStyle(3, COLORS.GOLD, 0.95);

    const header = this.add
      .text(GAME_WIDTH / 2, 162, 'CRÉDITOS', {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '18px',
        color: COLORS.GOLD_HEX,
      })
      .setOrigin(0.5);

    const body = this.add
      .text(
        GAME_WIDTH / 2,
        266,
        [
          'THE CURSED KINGDOM',
          '',
          'Desenvolvido com Phaser 3, TypeScript e Vite',
          '',
          'Pixel Art Procedural 16-bit Original',
          'Trilha e Efeitos via Web Audio API',
          '',
          'Inspirado nos clássicos jogos de plataforma',
          'medievais e de fantasia sombria.',
        ].join('\n'),
        {
          fontFamily: '"Press Start 2P", monospace',
          fontSize: '9px',
          color: '#e8dcf5',
          align: 'center',
          lineSpacing: 10,
        }
      )
      .setOrigin(0.5);

    const back = this.createButton(GAME_WIDTH / 2, 386, TEXT_PT.BACK, 0x3b1f54, COLORS.GOLD, () => {
      SoundManager.get().playClick();
      this.closeModal();
    });

    m.add([dim, panel, header, body, back]);
    this.modal = m;
  }

  private closeModal(): void {
    this.modal?.destroy();
    this.modal = undefined;
  }
}
