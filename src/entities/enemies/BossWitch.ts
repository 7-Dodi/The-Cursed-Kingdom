import Phaser from 'phaser';
import { SCORES } from '../../config/constants';
import { SoundManager } from '../../audio/SoundManager';
import { BaseEnemy } from './BaseEnemy';

export interface BossCallbacks {
  onCastOrb: (x: number, y: number, vx: number, vy: number, damage: number, boss?: boolean) => void;
  onSummonMinion: (x: number, y: number) => void;
  onDeath: (boss: BaseEnemy) => void;
}

export class BossWitch extends BaseEnemy {
  public activeBattle = false;
  private arenaMinX: number;
  private arenaMaxX: number;
  private baseY: number;
  private floatPhase = 0;
  private patternTimer = 1500;
  private patternIndex = 0;
  private auraTimer = 0;
  private isTeleporting = false;
  private callbacks: BossCallbacks;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    arenaMinX: number,
    arenaMaxX: number,
    callbacks: BossCallbacks
  ) {
    super(scene, x, y, 'boss_witch', 360, 18, SCORES.BOSS_WITCH, callbacks.onDeath);
    this.isBoss = true;
    this.arenaMinX = arenaMinX;
    this.arenaMaxX = arenaMaxX;
    this.baseY = y;
    this.callbacks = callbacks;

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(false);
    body.setSize(38, 62);
    body.setOffset(17, 16);

    this.play('boss_idle');
  }

  public startBattle(): void {
    this.activeBattle = true;
    this.patternTimer = 1100;
  }

  public updateEnemy(deltaMs: number, playerX: number, playerY: number): void {
    if (this.isDead) return;
    const body = this.body as Phaser.Physics.Arcade.Body;

    this.floatPhase += deltaMs * 0.0028;
    const bobY = this.baseY + Math.sin(this.floatPhase) * 26;
    this.setFlipX(playerX < this.x);

    // Royal violet aura embers
    this.auraTimer -= deltaMs;
    if (this.auraTimer <= 0) {
      this.auraTimer = 110;
      const p = this.scene.add.image(
        this.x + Phaser.Math.Between(-24, 24),
        this.y + Phaser.Math.Between(-26, 26),
        'particle'
      );
      p.setTint(Phaser.Math.RND.pick([0xff4db8, 0xb85cff, 0xf5ca56]))
        .setScale(Phaser.Math.FloatBetween(0.7, 1.3))
        .setAlpha(0.8)
        .setDepth(9);
      this.scene.tweens.add({
        targets: p,
        y: p.y - Phaser.Math.Between(18, 42),
        alpha: 0,
        duration: 460,
        onComplete: () => p.destroy(),
      });
    }

    if (!this.activeBattle || this.isTeleporting) {
      body.setVelocityY((bobY - this.y) * 4);
      body.setVelocityX(0);
      return;
    }

    // Slow menacing hover drift
    const phase = this.getPhase();
    body.setVelocityY((bobY - this.y) * 4.5);

    this.patternTimer -= deltaMs;
    if (this.patternTimer <= 0) {
      this.executeNextPattern(playerX, playerY, phase);
    }

    if (this.hurtTimer > 0) {
      this.hurtTimer = Math.max(0, this.hurtTimer - deltaMs);
    }
  }

  private getPhase(): 1 | 2 | 3 {
    const ratio = this.hp / this.maxHp;
    if (ratio > 0.65) return 1;
    if (ratio > 0.32) return 2;
    return 3;
  }

  private executeNextPattern(playerX: number, playerY: number, phase: 1 | 2 | 3): void {
    const choice = this.patternIndex % (phase === 1 ? 3 : 4);
    this.patternIndex++;

    if (choice === 0) {
      // Pattern 1: Spread of aimed cursed orbs
      this.castSpread(playerX, playerY, phase === 3 ? 5 : 3);
      this.patternTimer = phase === 3 ? 1750 : 2150;
    } else if (choice === 1) {
      // Pattern 2: Teleport to opposite side of arena + single retaliation orb
      this.teleportAcross(playerX, playerY, phase);
      this.patternTimer = phase === 3 ? 1650 : 2100;
    } else if (choice === 2) {
      // Pattern 3: Arcane rain from the ceiling
      this.castArcaneRain(phase === 3 ? 7 : 5);
      this.patternTimer = phase === 3 ? 2100 : 2500;
    } else {
      // Pattern 4 (Phase 2/3): Summon a skeleton warrior + radial pulse
      this.summonReinforcement(phase);
      this.patternTimer = 2600;
    }
  }

  private castSpread(playerX: number, playerY: number, count: number): void {
    this.play('boss_cast', true);
    SoundManager.get().playMagic();

    this.scene.time.delayedCall(260, () => {
      if (!this.active || this.isDead) return;
      const baseAngle = Math.atan2(playerY - this.y, playerX - this.x);
      const speed = 250;
      const spread = 0.24;
      const half = Math.floor(count / 2);
      for (let i = -half; i <= half; i++) {
        const ang = baseAngle + i * spread;
        this.callbacks.onCastOrb(
          this.x + Math.cos(ang) * 26,
          this.y - 8,
          Math.cos(ang) * speed,
          Math.sin(ang) * speed,
          16,
          true
        );
      }
      this.scene.time.delayedCall(340, () => {
        if (this.active && !this.isDead) this.play('boss_idle', true);
      });
    });
  }

  private teleportAcross(playerX: number, playerY: number, phase: 1 | 2 | 3): void {
    this.isTeleporting = true;
    SoundManager.get().playMagic();
    this.spawnDeathBurst(0xc05cff, 10);

    const mid = (this.arenaMinX + this.arenaMaxX) / 2;
    const targetX = playerX > mid ? this.arenaMinX + 110 : this.arenaMaxX - 110;
    const targetY = phase >= 2 && Phaser.Math.Between(0, 1) === 1 ? this.baseY - 46 : this.baseY;

    this.scene.tweens.add({
      targets: this,
      alpha: 0,
      scaleX: 0.4,
      duration: 240,
      onComplete: () => {
        if (!this.active || this.isDead) return;
        this.setPosition(targetX, targetY);
        this.baseY = targetY;
        this.scene.tweens.add({
          targets: this,
          alpha: 1,
          scaleX: 1,
          duration: 240,
          onComplete: () => {
            this.isTeleporting = false;
            if (!this.isDead) {
              const ang = Math.atan2(playerY - this.y, playerX - this.x);
              this.callbacks.onCastOrb(this.x, this.y - 8, Math.cos(ang) * 265, Math.sin(ang) * 265, 16, true);
            }
          },
        });
      },
    });
  }

  private castArcaneRain(count: number): void {
    this.play('boss_cast', true);
    SoundManager.get().playMagic();
    const span = this.arenaMaxX - this.arenaMinX - 80;
    for (let i = 0; i < count; i++) {
      const rx = this.arenaMinX + 40 + (span / Math.max(1, count - 1)) * i + Phaser.Math.Between(-24, 24);
      // Warning rune beam marker before orb falls
      const warn = this.scene.add.rectangle(rx, 240, 14, 420, 0xff4db8, 0.16).setDepth(4);
      this.scene.tweens.add({
        targets: warn,
        alpha: 0.42,
        duration: 480,
        onComplete: () => {
          warn.destroy();
          if (!this.active || this.isDead) return;
          this.callbacks.onCastOrb(rx, 64, 0, 290, 14, true);
        },
      });
    }
    this.scene.time.delayedCall(560, () => {
      if (this.active && !this.isDead) this.play('boss_idle', true);
    });
  }

  private summonReinforcement(phase: 1 | 2 | 3): void {
    this.play('boss_cast', true);
    SoundManager.get().playBossEncounter();
    const sx = Phaser.Math.Clamp(this.x + (this.x > (this.arenaMinX + this.arenaMaxX) / 2 ? -120 : 120), this.arenaMinX + 80, this.arenaMaxX - 80);
    this.spawnDeathBurst(0xf5ca56, 10);
    this.callbacks.onSummonMinion(sx, this.baseY + 20);

    if (phase === 3) {
      // Quick bonus ring
      for (let i = 0; i < 6; i++) {
        const ang = (Math.PI * 2 * i) / 6;
        this.callbacks.onCastOrb(this.x, this.y, Math.cos(ang) * 195, Math.sin(ang) * 195, 14, true);
      }
    }

    this.scene.time.delayedCall(450, () => {
      if (this.active && !this.isDead) this.play('boss_idle', true);
    });
  }

  public takeDamage(amount: number, sourceX: number): boolean {
    if (this.isTeleporting) return false;
    return super.takeDamage(amount, sourceX);
  }

  protected die(): void {
    super.die();
    this.scene.cameras.main.shake(550, 0.014);
    for (let wave = 0; wave < 4; wave++) {
      this.scene.time.delayedCall(wave * 180, () => {
        if (!this.scene) return;
        this.spawnDeathBurst(wave % 2 === 0 ? 0xff4db8 : 0xf5ca56, 18);
      });
    }
    this.scene.tweens.add({
      targets: this,
      alpha: 0,
      scaleX: 1.5,
      scaleY: 0.2,
      duration: 820,
      ease: 'Cubic.easeIn',
      onComplete: () => this.destroy(),
    });
  }
}
