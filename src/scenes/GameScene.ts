import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH, PHYSICS, SCORES, TEXT_PT, TILE_SIZE } from '../config/constants';
import { SoundManager } from '../audio/SoundManager';
import { LEVELS } from '../levels';
import { buildLevelRunData, SaveManager } from '../storage/SaveManager';
import { GameOverData, GameRunData, LevelCompleteData, LevelDef } from '../types/game';
import { Player, PlayerInputState } from '../entities/Player';
import { BaseEnemy } from '../entities/enemies/BaseEnemy';
import { SkeletonWarrior } from '../entities/enemies/SkeletonWarrior';
import { SkeletonArcher } from '../entities/enemies/SkeletonArcher';
import { DarkWitch } from '../entities/enemies/DarkWitch';
import { BossWitch } from '../entities/enemies/BossWitch';
import { DestructibleProp, FallingPlatform, MagicTrap, MovingPlatform } from '../entities/Objects';
import { HUD } from '../ui/HUD';
import { TouchControls } from '../ui/TouchControls';
import { DialogueOverlay } from '../ui/DialogueOverlay';

interface ProjectileEntity {
  sprite: Phaser.Physics.Arcade.Image;
  damage: number;
  lifeMs: number;
}

interface PickupEntity {
  sprite: Phaser.Physics.Arcade.Sprite;
  type: 'coin' | 'potion';
}

interface CheckpointEntity {
  sprite: Phaser.GameObjects.Sprite;
  x: number;
  y: number;
  activated: boolean;
}

export class GameScene extends Phaser.Scene {
  private runData!: GameRunData;
  private levelStartSnapshot!: GameRunData;
  private level!: LevelDef;
  private player!: Player;
  private hud!: HUD;
  private touchControls!: TouchControls;
  private dialogue!: DialogueOverlay;

  private farBg!: Phaser.GameObjects.TileSprite;
  private midBg!: Phaser.GameObjects.TileSprite;

  private solids!: Phaser.Physics.Arcade.StaticGroup;
  private oneWayGroup!: Phaser.Physics.Arcade.StaticGroup;
  private spikesGroup!: Phaser.Physics.Arcade.StaticGroup;
  private movingPlatforms: MovingPlatform[] = [];
  private fallingPlatforms: FallingPlatform[] = [];
  private magicTraps: MagicTrap[] = [];
  private destructiblesGroup!: Phaser.Physics.Arcade.StaticGroup;
  private destructibles: DestructibleProp[] = [];
  private enemies: BaseEnemy[] = [];
  private projectiles: ProjectileEntity[] = [];
  private pickups: PickupEntity[] = [];
  private checkpoints: CheckpointEntity[] = [];
  private exitPortal?: Phaser.GameObjects.Sprite;
  private boss?: BossWitch;
  private bossGate?: Phaser.Physics.Arcade.Image;
  private bossTriggered = false;
  private levelCompleting = false;
  private controlsLocked = false;
  private hitstopTimer = 0;

  // Keys
  private keys!: {
    a: Phaser.Input.Keyboard.Key;
    d: Phaser.Input.Keyboard.Key;
    w: Phaser.Input.Keyboard.Key;
    left: Phaser.Input.Keyboard.Key;
    right: Phaser.Input.Keyboard.Key;
    up: Phaser.Input.Keyboard.Key;
    space: Phaser.Input.Keyboard.Key;
    shift: Phaser.Input.Keyboard.Key;
    j: Phaser.Input.Keyboard.Key;
    x: Phaser.Input.Keyboard.Key;
    enter: Phaser.Input.Keyboard.Key;
    esc: Phaser.Input.Keyboard.Key;
  };
  private prevJumpHeld = false;
  private prevAttackHeld = false;
  private activeSpawnX = 96;
  private activeSpawnY = 360;

  constructor() {
    super('GameScene');
  }

  public init(data: GameRunData): void {
    const safeLevelIndex = Math.max(0, Math.min(LEVELS.length - 1, Math.floor(data?.levelIndex ?? 0)));
    // Always begin every level with 100% health and clean state.
    this.runData = {
      levelIndex: safeLevelIndex,
      score: Math.max(0, Math.floor(data?.score ?? 0)),
      coins: Math.max(0, Math.floor(data?.coins ?? 0)),
      lives: data?.lives ?? PHYSICS.PLAYER_START_LIVES,
      hp: PHYSICS.PLAYER_MAX_HP,
      enemiesDefeated: Math.max(0, Math.floor(data?.enemiesDefeated ?? 0)),
      elapsedSec: Math.max(0, data?.elapsedSec ?? 0),
      checkpoint: data?.checkpoint ?? null,
    };
    this.levelStartSnapshot = buildLevelRunData(safeLevelIndex, {
      score: this.runData.score,
      coins: this.runData.coins,
      enemiesDefeated: this.runData.enemiesDefeated,
      elapsedSec: this.runData.elapsedSec,
    });
    this.level = LEVELS[safeLevelIndex];

    // Reset per-scene arrays
    this.movingPlatforms = [];
    this.fallingPlatforms = [];
    this.magicTraps = [];
    this.destructibles = [];
    this.enemies = [];
    this.projectiles = [];
    this.pickups = [];
    this.checkpoints = [];
    this.exitPortal = undefined;
    this.boss = undefined;
    this.bossGate = undefined;
    this.bossTriggered = false;
    this.levelCompleting = false;
    this.controlsLocked = false;
    this.hitstopTimer = 0;
  }

  public create(): void {
    SoundManager.get().unlock();
    SoundManager.get().playMusic(this.level.theme);

    const worldW = this.level.widthTiles * TILE_SIZE;
    const worldH = this.level.heightTiles * TILE_SIZE;
    this.physics.world.setBounds(0, 0, worldW, worldH + 220);

    // Parallax Backgrounds
    this.add
      .image(0, 0, `bg_${this.level.theme}_sky`)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(-30);
    this.farBg = this.add
      .tileSprite(0, 0, GAME_WIDTH, GAME_HEIGHT, `bg_${this.level.theme}_far`)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(-20);
    this.midBg = this.add
      .tileSprite(0, 0, GAME_WIDTH, GAME_HEIGHT, `bg_${this.level.theme}_mid`)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(-10);

    this.spawnAmbientParticles(worldW, worldH);

    // Groups
    this.solids = this.physics.add.staticGroup();
    this.oneWayGroup = this.physics.add.staticGroup();
    this.spikesGroup = this.physics.add.staticGroup();
    this.destructiblesGroup = this.physics.add.staticGroup();

    this.buildLevelGeometry();
    this.buildProps();
    this.buildInteractiveEntities();

    // Determine spawn point (respect checkpoint in same level)
    if (this.runData.checkpoint && this.runData.checkpoint.levelIndex === this.level.index) {
      this.activeSpawnX = this.runData.checkpoint.x;
      this.activeSpawnY = this.runData.checkpoint.y;
    } else {
      this.activeSpawnX = this.level.spawn.x * TILE_SIZE;
      this.activeSpawnY = this.level.spawn.y * TILE_SIZE;
    }

    // Player
    this.player = new Player(this, this.activeSpawnX, this.activeSpawnY, this.runData.hp);

    // Setup Colliders
    this.physics.add.collider(this.player, this.solids);
    this.physics.add.collider(this.player, this.oneWayGroup);
    this.movingPlatforms.forEach((mp) => {
      this.physics.add.collider(this.player, mp.sprite);
    });
    this.fallingPlatforms.forEach((fp) => {
      this.physics.add.collider(this.player, fp.sprite, () => fp.trigger());
    });
    this.physics.add.collider(this.player, this.destructiblesGroup);

    // Camera
    this.cameras.main.setBounds(0, 0, worldW, worldH);
    this.cameras.main.startFollow(this.player, true, 0.11, 0.08);
    this.cameras.main.setDeadzone(60, 40);
    this.cameras.main.fadeIn(400, 10, 6, 18);

    // Controls
    const kb = this.input.keyboard!;
    this.keys = {
      a: kb.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      d: kb.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      w: kb.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      left: kb.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT),
      right: kb.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT),
      up: kb.addKey(Phaser.Input.Keyboard.KeyCodes.UP),
      space: kb.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
      shift: kb.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT),
      j: kb.addKey(Phaser.Input.Keyboard.KeyCodes.J),
      x: kb.addKey(Phaser.Input.Keyboard.KeyCodes.X),
      enter: kb.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER),
      esc: kb.addKey(Phaser.Input.Keyboard.KeyCodes.ESC),
    };

    // UI
    this.touchControls = new TouchControls();
    this.hud = new HUD(
      this,
      () => {
        SoundManager.get().unlock();
        SoundManager.get().toggleMute();
      },
      () => this.pauseGame(),
      this.touchControls.isTouchDevice()
    );
    this.dialogue = new DialogueOverlay(this);

    // Pause hotkey
    kb.on('keydown-ESC', () => {
      if (this.dialogue.active()) {
        this.dialogue.close();
        return;
      }
      this.pauseGame();
    });

    // Advance dialogue with Enter/Space
    kb.on('keydown-ENTER', () => {
      if (this.dialogue.active()) this.dialogue.next();
    });

    // Cleanup touch controls on shutdown
    this.events.once('shutdown', () => {
      this.touchControls?.destroy();
    });

    // Show brief story banner only when starting fresh at spawn
    if (this.level.introText && !this.runData.checkpoint) {
      this.dialogue.show(this.level.introText, this, 4200);
    }

    // Persist current active level safely when unlocked
    if (SaveManager.get().isLevelUnlocked(this.level.index)) {
      SaveManager.get().setCurrentLevel(this.level.index);
    }

    // Immediate HUD sync so full 100% health bar renders on frame 0
    this.hud.update({
      hp: this.player.hp,
      maxHp: this.player.maxHp,
      lives: this.runData.lives,
      coins: this.runData.coins,
      score: this.runData.score,
      levelIndex: this.level.index,
      levelName: this.level.name,
      muted: SoundManager.get().isMuted(),
    });

    // Level banner toast
    this.hud.showToast(`${this.level.subtitle}: ${this.level.name}`, '#f4c95d');
  }

  public restartCurrentLevel(): void {
    this.scene.restart(
      buildLevelRunData(this.level.index, {
        score: this.levelStartSnapshot.score,
        coins: this.levelStartSnapshot.coins,
        enemiesDefeated: this.levelStartSnapshot.enemiesDefeated,
        elapsedSec: this.levelStartSnapshot.elapsedSec,
      })
    );
  }

  private pauseGame(): void {
    if (this.player.isDead || this.levelCompleting) return;
    this.scene.pause();
    this.scene.launch('PauseScene');
  }

  private buildLevelGeometry(): void {
    const theme = this.level.theme;

    // Solid rectangles
    for (const rect of this.level.solids) {
      for (let row = 0; row < rect.h; row++) {
        for (let col = 0; col < rect.w; col++) {
          const tx = (rect.x + col) * TILE_SIZE + TILE_SIZE / 2;
          const ty = (rect.y + row) * TILE_SIZE + TILE_SIZE / 2;

          let tex = `tile_${theme}_fill`;
          if (rect.style === 'boss_floor') {
            tex = row === 0 ? 'tile_boss_floor' : 'tile_castle_fill';
          } else if (rect.style === 'stone') {
            tex = theme === 'castle' ? 'tile_castle_top' : `tile_${theme}_stone`;
          } else if (rect.style === 'castle') {
            tex = row === 0 ? 'tile_castle_top' : 'tile_castle_fill';
          } else {
            tex = row === 0 ? `tile_${theme}_top` : `tile_${theme}_fill`;
          }

          const tile = this.solids.create(tx, ty, tex) as Phaser.Physics.Arcade.Image;
          tile.setDepth(2);
          tile.refreshBody();
        }
      }
    }

    // One-way bridges / ledges
    for (const p of this.level.oneWayPlatforms) {
      const tex = p.style === 'castle' ? 'plat_castle' : p.style === 'stone' ? 'plat_moving' : 'plat_bridge';
      for (let i = 0; i < p.w; i++) {
        const pxPos = (p.x + i) * TILE_SIZE + TILE_SIZE / 2;
        const pyPos = p.y * TILE_SIZE + 8;
        const seg = this.oneWayGroup.create(pxPos, pyPos, tex) as Phaser.Physics.Arcade.Image;
        seg.setDepth(3);
        const body = seg.body as Phaser.Physics.Arcade.StaticBody;
        body.setSize(TILE_SIZE, 14);
        body.setOffset(0, 2);
        body.checkCollision.down = false;
        body.checkCollision.left = false;
        body.checkCollision.right = false;
      }
    }

    // Moving platforms
    for (const mp of this.level.movingPlatforms) {
      const tex = mp.style === 'castle' ? 'plat_castle' : mp.style === 'bridge' ? 'plat_bridge' : 'plat_moving';
      this.movingPlatforms.push(
        new MovingPlatform(
          this,
          mp.x * TILE_SIZE,
          mp.y * TILE_SIZE,
          mp.w * TILE_SIZE,
          (mp.moveX ?? 0) * TILE_SIZE,
          (mp.moveY ?? 0) * TILE_SIZE,
          mp.speed ?? 1.5,
          tex
        )
      );
    }

    // Falling platforms
    for (const fp of this.level.fallingPlatforms) {
      this.fallingPlatforms.push(
        new FallingPlatform(this, fp.x * TILE_SIZE, fp.y * TILE_SIZE, fp.w * TILE_SIZE)
      );
    }

    // Spikes
    for (const sp of this.level.spikes) {
      for (let i = 0; i < sp.count; i++) {
        const sx = (sp.x + i) * TILE_SIZE + TILE_SIZE / 2;
        const sy = sp.y * TILE_SIZE + 10;
        const img = this.spikesGroup.create(sx, sy, 'spikes') as Phaser.Physics.Arcade.Image;
        img.setDepth(5);
        const b = img.body as Phaser.Physics.Arcade.StaticBody;
        b.setSize(24, 12);
        b.setOffset(4, 6);
      }
    }

    // Magic traps
    for (const mt of this.level.magicTraps) {
      this.magicTraps.push(
        new MagicTrap(
          this,
          mt.x * TILE_SIZE,
          mt.y * TILE_SIZE,
          mt.intervalMs,
          mt.initialDelayMs ?? 600,
          mt.direction ?? 'up',
          (mt.rangeTiles ?? 4.5) * TILE_SIZE
        )
      );
    }
  }

  private buildProps(): void {
    for (const prop of this.level.props) {
      const x = prop.x * TILE_SIZE;
      const y = prop.y * TILE_SIZE;

      if (prop.type === 'torch') {
        const t = this.add.sprite(x, y - 16, 'torch', 0).setDepth(1);
        t.play('torch_burn');
        // Warm glow halo
        const glow = this.add.circle(x, y - 22, 26, 0xffaa44, 0.14).setDepth(0);
        this.tweens.add({
          targets: glow,
          scale: 1.2,
          alpha: 0.22,
          duration: 600 + Phaser.Math.Between(0, 300),
          yoyo: true,
          repeat: -1,
        });
        continue;
      }

      const key = `prop_${prop.type}`;
      if (!this.textures.exists(key)) continue;
      const img = this.add.image(x, y, key).setOrigin(0.5, 1).setDepth(-2);
      if (prop.flipX) img.setFlipX(true);
      if (prop.scale) img.setScale(prop.scale);
      if (prop.type === 'window' || prop.type === 'banner' || prop.type === 'chains') {
        img.setOrigin(0.5, 0.5).setDepth(-3);
      }
    }
  }

  private buildInteractiveEntities(): void {
    // Checkpoints
    for (const cp of this.level.checkpoints) {
      const sprite = this.add.sprite(cp.x * TILE_SIZE, cp.y * TILE_SIZE + 4, 'checkpoint', 0).setDepth(4);
      const alreadyLit =
        this.runData.checkpoint !== null &&
        this.runData.checkpoint !== undefined &&
        this.runData.checkpoint.levelIndex === this.level.index &&
        Math.abs(this.runData.checkpoint.x - sprite.x) < 40;
      if (alreadyLit) sprite.play('checkpoint_lit');
      this.checkpoints.push({ sprite, x: sprite.x, y: sprite.y, activated: alreadyLit });
    }

    // Exit portal
    if (this.level.exit) {
      this.exitPortal = this.add
        .sprite(this.level.exit.x * TILE_SIZE, this.level.exit.y * TILE_SIZE - 26, 'portal', 0)
        .setDepth(4);
      this.exitPortal.play('portal_spin');
    }

    // Pickups
    for (const pk of this.level.pickups) {
      this.spawnPickup(pk.type, pk.x * TILE_SIZE, pk.y * TILE_SIZE);
    }

    // Destructibles
    for (const d of this.level.destructibles) {
      const prop = new DestructibleProp(this, d.x * TILE_SIZE, d.y * TILE_SIZE, d.type, d.drop ?? 'coin');
      this.destructiblesGroup.add(prop);
      this.destructibles.push(prop);
    }

    // Enemies
    for (const sp of this.level.enemies) {
      const ex = sp.x * TILE_SIZE;
      const ey = sp.y * TILE_SIZE;

      if (sp.type === 'skeleton_warrior') {
        const enemy = new SkeletonWarrior(
          this,
          ex,
          ey,
          (sp.patrolMinX ?? sp.x - 3) * TILE_SIZE,
          (sp.patrolMaxX ?? sp.x + 3) * TILE_SIZE,
          (e) => this.handleEnemyDefeated(e),
          (hx, hy, hw, hh, dmg, srcX) => this.checkEnemyMeleeHit(hx, hy, hw, hh, dmg, srcX)
        );
        this.physics.add.collider(enemy, this.solids);
        this.enemies.push(enemy);
      } else if (sp.type === 'skeleton_archer') {
        const enemy = new SkeletonArcher(
          this,
          ex,
          ey,
          (px, py, vx, vy, dmg) => this.spawnProjectile('arrow', px, py, vx, vy, dmg),
          (e) => this.handleEnemyDefeated(e)
        );
        this.physics.add.collider(enemy, this.solids);
        this.enemies.push(enemy);
      } else if (sp.type === 'dark_witch') {
        const enemy = new DarkWitch(
          this,
          ex,
          ey,
          (px, py, vx, vy, dmg) => this.spawnProjectile('magic_orb', px, py, vx, vy, dmg),
          (e) => this.handleEnemyDefeated(e)
        );
        this.enemies.push(enemy);
      } else if (sp.type === 'boss_witch') {
        const minX = (this.level.bossArenaMinX ?? 94) * TILE_SIZE;
        const maxX = (this.level.bossArenaMaxX ?? 124) * TILE_SIZE;
        this.boss = new BossWitch(this, ex, ey, minX, maxX, {
          onCastOrb: (px, py, vx, vy, dmg) => this.spawnProjectile('boss_orb', px, py, vx, vy, dmg),
          onSummonMinion: (mx, my) => this.summonBossSkeleton(mx, my, minX + 40, maxX - 40),
          onDeath: (e) => this.handleBossDefeated(e),
        });
        this.enemies.push(this.boss);
      }
    }
  }

  private summonBossSkeleton(x: number, y: number, minX: number, maxX: number): void {
    // Limit active summoned skeletons so battle stays fair
    const activeSkels = this.enemies.filter((e) => !e.isDead && e instanceof SkeletonWarrior).length;
    if (activeSkels >= 2) return;
    const sk = new SkeletonWarrior(
      this,
      x,
      y,
      minX,
      maxX,
      (e) => this.handleEnemyDefeated(e),
      (hx, hy, hw, hh, dmg, srcX) => this.checkEnemyMeleeHit(hx, hy, hw, hh, dmg, srcX)
    );
    this.physics.add.collider(sk, this.solids);
    this.enemies.push(sk);
  }

  private spawnPickup(type: 'coin' | 'potion', x: number, y: number, bounce = false): void {
    const sprite = this.physics.add.sprite(x, y, type, 0).setDepth(8);
    sprite.play(type === 'coin' ? 'coin_spin' : 'potion_pulse');
    const body = sprite.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(bounce);
    if (bounce) {
      body.setVelocity(Phaser.Math.Between(-85, 85), -230);
      body.setBounce(0.45);
      this.physics.add.collider(sprite, this.solids);
    } else {
      this.tweens.add({
        targets: sprite,
        y: y - 6,
        duration: 900 + Phaser.Math.Between(0, 250),
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }
    this.pickups.push({ sprite, type });
  }

  private spawnProjectile(tex: string, x: number, y: number, vx: number, vy: number, damage: number): void {
    const sprite = this.physics.add.image(x, y, tex).setDepth(13);
    const body = sprite.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(false);
    body.setVelocity(vx, vy);
    if (tex === 'arrow') {
      sprite.setFlipX(vx < 0);
    }
    this.projectiles.push({ sprite, damage, lifeMs: 3600 });
  }

  private spawnAmbientParticles(worldW: number, worldH: number): void {
    const color = this.level.theme === 'forest' ? 0xf2df6d : this.level.theme === 'graveyard' ? 0x6effcc : 0xc77dff;
    for (let i = 0; i < 38; i++) {
      const p = this.add
        .image(Phaser.Math.Between(0, worldW), Phaser.Math.Between(60, worldH - 120), 'particle')
        .setTint(color)
        .setScale(Phaser.Math.FloatBetween(0.4, 0.85))
        .setAlpha(Phaser.Math.FloatBetween(0.18, 0.55))
        .setDepth(-4);
      this.tweens.add({
        targets: p,
        y: p.y - Phaser.Math.Between(24, 65),
        x: p.x + Phaser.Math.Between(-24, 24),
        alpha: 0.08,
        duration: Phaser.Math.Between(2200, 4400),
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }
  }

  private checkEnemyMeleeHit(x: number, y: number, w: number, h: number, damage: number, sourceX: number): void {
    if (this.player.isDead || this.player.isInvulnerable()) return;
    const hitRect = new Phaser.Geom.Rectangle(x - w / 2, y - h / 2, w, h);
    const pBounds = this.player.getBounds();
    if (Phaser.Geom.Intersects.RectangleToRectangle(hitRect, pBounds)) {
      this.damagePlayer(damage, sourceX);
    }
  }

  private handleEnemyDefeated(enemy: BaseEnemy): void {
    this.runData.score += enemy.scoreValue;
    this.runData.enemiesDefeated += 1;
    // Small chance to drop bonus coin
    if (Phaser.Math.Between(1, 100) <= 55) {
      this.spawnPickup('coin', enemy.x, enemy.y - 6, true);
    }
  }

  private handleBossDefeated(boss: BaseEnemy): void {
    this.runData.score += boss.scoreValue;
    this.runData.enemiesDefeated += 1;
    this.levelCompleting = true;
    this.controlsLocked = true;
    SoundManager.get().stopMusic();

    // Persist final level completion and campaign victory
    const levelScore = Math.max(0, this.runData.score - this.levelStartSnapshot.score);
    SaveManager.get().recordLevelComplete(this.level.index, {
      score: this.runData.score,
      coins: this.runData.coins,
      enemiesDefeated: this.runData.enemiesDefeated,
      levelScore,
    });

    this.hud.showToast('MALVÓRIA DERROTADA!', '#ffe07a');

    this.time.delayedCall(2100, () => {
      this.cameras.main.fadeOut(700, 245, 232, 200);
      this.time.delayedCall(750, () => {
        this.scene.start('VictoryScene', {
          score: this.runData.score,
          coins: this.runData.coins,
          enemiesDefeated: this.runData.enemiesDefeated,
          elapsedSec: this.runData.elapsedSec,
        });
      });
    });
  }

  private damagePlayer(amount: number, sourceX: number): void {
    const died = this.player.takeDamage(amount, sourceX);
    this.runData.hp = this.player.hp;
    if (died) {
      this.handlePlayerDeath();
    }
  }

  private handlePlayerDeath(): void {
    this.runData.lives -= 1;
    this.time.delayedCall(1250, () => {
      if (this.runData.lives <= 0) {
        SaveManager.get().recordScore(this.runData.score);
        const overData: GameOverData = {
          score: this.runData.score,
          coins: this.runData.coins,
          enemiesDefeated: this.runData.enemiesDefeated,
          levelIndex: this.level.index,
          levelName: `${this.level.subtitle}: ${this.level.name}`,
          levelStartSnapshot: {
            ...this.levelStartSnapshot,
            hp: PHYSICS.PLAYER_MAX_HP,
            lives: PHYSICS.PLAYER_START_LIVES,
            checkpoint: null,
          },
        };
        this.scene.start('GameOverScene', overData);
      } else {
        this.runData.hp = PHYSICS.PLAYER_MAX_HP;
        this.player.resetAt(this.activeSpawnX, this.activeSpawnY, PHYSICS.PLAYER_MAX_HP);
        this.cameras.main.flash(260, 255, 240, 200);
      }
    });
  }

  private triggerBossEncounter(): void {
    if (this.bossTriggered || !this.boss) return;
    this.bossTriggered = true;
    SoundManager.get().playBossEncounter();
    SoundManager.get().playMusic('boss');

    // Seal left arena entrance with gothic arcane barrier
    const gateX = (this.level.bossArenaMinX ?? 94) * TILE_SIZE - 16;
    this.bossGate = this.physics.add
      .staticImage(gateX, 224, 'tile_castle_top')
      .setDisplaySize(28, 448)
      .setTint(0xc855ff)
      .setDepth(5);
    this.bossGate.refreshBody();
    this.physics.add.collider(this.player, this.bossGate);

    this.cameras.main.shake(300, 0.008);
    this.controlsLocked = true;
    this.dialogue.show([...TEXT_PT.BOSS_INTRO], this, 3200, () => {
      this.controlsLocked = false;
      this.boss?.startBattle();
    });
  }

  private completeLevel(): void {
    if (this.levelCompleting) return;
    this.levelCompleting = true;
    this.controlsLocked = true;
    this.runData.score += SCORES.LEVEL_CLEAR;
    this.runData.hp = PHYSICS.PLAYER_MAX_HP;

    const levelScore = Math.max(0, this.runData.score - this.levelStartSnapshot.score);
    SaveManager.get().recordLevelComplete(this.level.index, {
      score: this.runData.score,
      coins: this.runData.coins,
      enemiesDefeated: this.runData.enemiesDefeated,
      levelScore,
    });

    SoundManager.get().playCheckpoint();
    this.hud.showToast('FASE CONCLUÍDA! +500 PTS', '#ffe07a');

    this.cameras.main.fadeOut(600, 12, 8, 22);
    this.time.delayedCall(650, () => {
      const nextIndex = this.level.index + 1;
      if (nextIndex >= LEVELS.length) {
        this.scene.start('VictoryScene', {
          score: this.runData.score,
          coins: this.runData.coins,
          enemiesDefeated: this.runData.enemiesDefeated,
          elapsedSec: this.runData.elapsedSec,
        });
      } else {
        const completeData: LevelCompleteData = {
          completedLevelIndex: this.level.index,
          nextLevelIndex: nextIndex,
          score: this.runData.score,
          levelScore,
          coins: this.runData.coins,
          enemiesDefeated: this.runData.enemiesDefeated,
          elapsedSec: this.runData.elapsedSec,
        };
        this.scene.start('LevelCompleteScene', completeData);
      }
    });
  }

  private gatherInput(): PlayerInputState {
    const touch = this.touchControls.consume();
    const kbJumpHeld = this.keys.w.isDown || this.keys.up.isDown || this.keys.space.isDown;
    const kbAttackHeld = this.keys.j.isDown || this.keys.x.isDown;

    const jumpJustPressed = (kbJumpHeld && !this.prevJumpHeld) || touch.jumpJustPressed;
    const jumpJustReleased = (!kbJumpHeld && this.prevJumpHeld) || touch.jumpJustReleased;
    const attackJustPressed = (kbAttackHeld && !this.prevAttackHeld) || touch.attackJustPressed;

    this.prevJumpHeld = kbJumpHeld;
    this.prevAttackHeld = kbAttackHeld;

    return {
      left: this.keys.a.isDown || this.keys.left.isDown || touch.left,
      right: this.keys.d.isDown || this.keys.right.isDown || touch.right,
      jumpHeld: kbJumpHeld || touch.jumpHeld,
      jumpJustPressed,
      jumpJustReleased,
      attackJustPressed,
      runHeld: this.keys.shift.isDown || touch.runHeld,
    };
  }

  public update(_time: number, delta: number): void {
    const deltaMs = Math.min(delta, 40);

    // Hitstop micro-freeze for crunchy sword combat!
    if (this.hitstopTimer > 0) {
      this.hitstopTimer -= deltaMs;
      return;
    }

    this.runData.elapsedSec += deltaMs / 1000;

    // Parallax scrolling
    this.farBg.tilePositionX = this.cameras.main.scrollX * 0.16;
    this.midBg.tilePositionX = this.cameras.main.scrollX * 0.36;

    // Update platforms & traps
    for (const mp of this.movingPlatforms) {
      mp.update(deltaMs);
      // Carry player smoothly when standing on moving platform
      const pBody = this.player.body as Phaser.Physics.Arcade.Body;
      const mBody = mp.sprite.body as Phaser.Physics.Arcade.Body;
      if (
        !this.player.isDead &&
        pBody.velocity.y >= -5 &&
        Math.abs(pBody.bottom - mBody.top) <= 8 &&
        pBody.right > mBody.left &&
        pBody.left < mBody.right
      ) {
        this.player.x += mp.dx;
        this.player.y += mp.dy;
      }
    }

    for (const fp of this.fallingPlatforms) {
      fp.update(deltaMs);
    }

    for (const trap of this.magicTraps) {
      trap.update(deltaMs);
      if (trap.isActive() && !this.player.isDead && !this.player.isInvulnerable()) {
        if (this.physics.overlap(this.player, trap.getHitbox())) {
          this.damagePlayer(18, trap.getHitbox().x);
        }
      }
    }

    // Input & Player update
    const input = this.gatherInput();
    if (this.dialogue.active() && input.jumpJustPressed) {
      this.dialogue.next();
    }
    this.player.updatePlayer(deltaMs, input, this.controlsLocked || this.dialogue.active());

    // Abyss death check
    const fallLimit = this.level.heightTiles * TILE_SIZE + 110;
    if (!this.player.isDead && this.player.y > fallLimit) {
      this.player.die();
      SoundManager.get().playPlayerHurt();
      this.handlePlayerDeath();
    }

    // Sword attack vs Enemies & Destructibles
    if (this.player.isSwordActive()) {
      for (const enemy of this.enemies) {
        if (enemy.isDead || this.player.attackHitIds.has(enemy)) continue;
        if (this.physics.overlap(this.player.swordHitbox, enemy)) {
          this.player.attackHitIds.add(enemy);
          enemy.takeDamage(25, this.player.x);
          this.hitstopTimer = 32;
          this.cameras.main.shake(65, 0.004);
          this.spawnHitSparks(enemy.x, enemy.y);
        }
      }

      for (const d of this.destructibles) {
        if (d.broken || this.player.attackHitIds.has(d)) continue;
        if (this.physics.overlap(this.player.swordHitbox, d)) {
          this.player.attackHitIds.add(d);
          const dx = d.x;
          const dy = d.y;
          const drop = d.drop;
          d.breakOpen();
          this.runData.score += SCORES.CRATE;
          if (drop === 'coin' || drop === 'potion') {
            this.spawnPickup(drop, dx, dy - 10, true);
          }
        }
      }
    }

    // Update enemies + contact damage
    for (const enemy of this.enemies) {
      if (enemy.isDead || !enemy.active) continue;
      enemy.updateEnemy(deltaMs, this.player.x, this.player.y);

      if (!this.player.isDead && !this.player.isInvulnerable()) {
        if (this.physics.overlap(this.player, enemy)) {
          this.damagePlayer(enemy.contactDamage, enemy.x);
        }
      }
    }
    this.enemies = this.enemies.filter((e) => e.active);

    // Update projectiles
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];
      pr.lifeMs -= deltaMs;
      let hit = pr.lifeMs <= 0 || !pr.sprite.active;

      if (!hit && this.physics.overlap(pr.sprite, this.solids)) {
        hit = true;
      }

      if (!hit && !this.player.isDead && this.physics.overlap(pr.sprite, this.player)) {
        if (!this.player.isInvulnerable()) {
          this.damagePlayer(pr.damage, pr.sprite.x);
        }
        hit = true;
      }

      if (hit) {
        this.spawnHitSparks(pr.sprite.x, pr.sprite.y, 0xc77dff);
        pr.sprite.destroy();
        this.projectiles.splice(i, 1);
      }
    }

    // Spikes overlap
    if (!this.player.isDead && !this.player.isInvulnerable()) {
      if (this.physics.overlap(this.player, this.spikesGroup)) {
        this.damagePlayer(18, this.player.x);
      }
    }

    // Pickups overlap
    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const pk = this.pickups[i];
      if (!pk.sprite.active) {
        this.pickups.splice(i, 1);
        continue;
      }
      if (!this.player.isDead && this.physics.overlap(this.player, pk.sprite)) {
        if (pk.type === 'coin') {
          this.runData.coins += 1;
          this.runData.score += SCORES.COIN;
          SoundManager.get().playCoin();
          this.spawnHitSparks(pk.sprite.x, pk.sprite.y, 0xffe066);
        } else {
          this.player.heal(35);
          this.runData.hp = this.player.hp;
          this.runData.score += SCORES.POTION;
          SoundManager.get().playPotion();
          this.hud.showToast(TEXT_PT.POTION_HEAL, '#7dffb3');
        }
        pk.sprite.destroy();
        this.pickups.splice(i, 1);
      }
    }

    // Checkpoints
    for (const cp of this.checkpoints) {
      if (cp.activated || this.player.isDead) continue;
      if (Math.hypot(this.player.x - cp.x, this.player.y - cp.y) < 42) {
        cp.activated = true;
        cp.sprite.play('checkpoint_lit');
        this.activeSpawnX = cp.x;
        this.activeSpawnY = cp.y - 12;
        this.runData.checkpoint = { x: this.activeSpawnX, y: this.activeSpawnY, levelIndex: this.level.index };
        this.runData.score += SCORES.CHECKPOINT;
        if (this.player.hp < 65) {
          this.player.heal(25);
          this.runData.hp = this.player.hp;
        }
        SoundManager.get().playCheckpoint();
        this.hud.showToast(TEXT_PT.CHECKPOINT, '#7dffb3');
        this.spawnHitSparks(cp.x, cp.y - 10, 0x4ad68c);
      }
    }

    // Boss trigger
    if (this.level.bossTriggerX && !this.bossTriggered) {
      if (this.player.x >= this.level.bossTriggerX * TILE_SIZE) {
        this.triggerBossEncounter();
      }
    }

    // Exit portal
    if (this.exitPortal && !this.levelCompleting && !this.player.isDead) {
      if (Math.hypot(this.player.x - this.exitPortal.x, this.player.y - this.exitPortal.y) < 44) {
        this.completeLevel();
      }
    }

    // Update HUD
    this.hud.update({
      hp: this.player.hp,
      maxHp: this.player.maxHp,
      lives: this.runData.lives,
      coins: this.runData.coins,
      score: this.runData.score,
      levelIndex: this.level.index,
      levelName: this.level.name,
      muted: SoundManager.get().isMuted(),
      bossName: this.bossTriggered && this.boss && !this.boss.isDead ? TEXT_PT.BOSS_NAME : undefined,
      bossHp: this.bossTriggered && this.boss ? this.boss.hp : undefined,
      bossMaxHp: this.bossTriggered && this.boss ? this.boss.maxHp : undefined,
    });
  }

  private spawnHitSparks(x: number, y: number, color = 0xffffff): void {
    for (let i = 0; i < 7; i++) {
      const p = this.add.image(x, y, 'particle').setTint(color).setScale(Phaser.Math.FloatBetween(0.6, 1.1)).setDepth(20);
      this.tweens.add({
        targets: p,
        x: x + Phaser.Math.Between(-34, 34),
        y: y + Phaser.Math.Between(-34, 24),
        alpha: 0,
        duration: 240,
        onComplete: () => p.destroy(),
      });
    }
  }
}
