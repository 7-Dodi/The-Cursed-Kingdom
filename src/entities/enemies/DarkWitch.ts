import Phaser from 'phaser';
import { SCORES } from '../../config/constants';
import { SoundManager } from '../../audio/SoundManager';
import { BaseEnemy } from './BaseEnemy';

export class DarkWitch extends BaseEnemy {
  private baseY: number;
  private floatPhase = Phaser.Math.FloatBetween(0, Math.PI * 2);
  private castCooldown = 1600;
  private driftTimer = 0;
  private driftVx = 0;
  private auraTimer = 0;
  private onCastOrb: (x: number, y: number, vx: number, vy: number, damage: number, boss?: boolean) => void;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    onCastOrb: (x: number, y: number, vx: number, vy: number, damage: number, boss?: boolean) => void,
    onDeath?: (enemy: BaseEnemy) => void
  ) {
    super(scene, x, y, 'dark_witch', 70, 14, SCORES.DARK_WITCH, onDeath);
    this.baseY = y;
    this.onCastOrb = onCastOrb;

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(false);
    body.setSize(24, 40);
    body.setOffset(12, 10);

    this.play('witch_float');
  }

  public updateEnemy(deltaMs: number, playerX: number, playerY: number): void {
    if (this.isDead) return;
    const body = this.body as Phaser.Physics.Arcade.Body;

    this.updateMiniHpBar(-34);

    this.floatPhase += deltaMs * 0.0032;
    const targetY = this.baseY + Math.sin(this.floatPhase) * 22;

    if (this.hurtTimer > 0) {
      this.hurtTimer = Math.max(0, this.hurtTimer - deltaMs);
      body.setVelocityY((targetY - this.y) * 2);
      return;
    }

    // Purple aura particles
    this.auraTimer -= deltaMs;
    if (this.auraTimer <= 0) {
      this.auraTimer = 170;
      const p = this.scene.add.image(
        this.x + Phaser.Math.Between(-14, 14),
        this.y + Phaser.Math.Between(-10, 16),
        'particle'
      );
      p.setTint(Phaser.Math.RND.pick([0xc466ff, 0x8d35d6, 0xff80ee]))
        .setScale(0.75)
        .setAlpha(0.75)
        .setDepth(9);
      this.scene.tweens.add({
        targets: p,
        y: p.y - 22,
        alpha: 0,
        duration: 420,
        onComplete: () => p.destroy(),
      });
    }

    const dx = playerX - this.x;
    const dy = playerY - this.y;
    const dist = Math.hypot(dx, dy);
    this.setFlipX(dx < 0);

    // Unpredictable float keeping medium distance
    this.driftTimer -= deltaMs;
    if (this.driftTimer <= 0) {
      this.driftTimer = 850 + Phaser.Math.Between(0, 650);
      if (dist < 140) {
        this.driftVx = dx > 0 ? -95 : 95;
      } else if (dist > 310 && dist < 520) {
        this.driftVx = dx > 0 ? 75 : -75;
      } else {
        this.driftVx = Phaser.Math.Between(-65, 65);
      }
    }

    body.setVelocityX(Phaser.Math.Linear(body.velocity.x, this.driftVx, 0.08));
    body.setVelocityY((targetY - this.y) * 4.5);

    this.castCooldown = Math.max(0, this.castCooldown - deltaMs);
    if (dist < 460 && this.castCooldown <= 0) {
      this.castSpell(playerX, playerY);
    }
  }

  private castSpell(playerX: number, playerY: number): void {
    this.castCooldown = 2250 + Phaser.Math.Between(0, 500);
    this.play('witch_cast', true);
    SoundManager.get().playMagic();

    this.scene.time.delayedCall(220, () => {
      if (!this.active || this.isDead) return;
      const angle = Math.atan2(playerY - this.y, playerX - this.x);
      const speed = 225;
      this.onCastOrb(this.x + Math.cos(angle) * 20, this.y - 6, Math.cos(angle) * speed, Math.sin(angle) * speed, 15, false);
    });

    this.scene.time.delayedCall(450, () => {
      if (this.active && !this.isDead) this.play('witch_float', true);
    });
  }

  protected die(): void {
    super.die();
    this.spawnDeathBurst(0xd16eff, 18);
    this.play('witch_death', true);
    this.scene.time.delayedCall(460, () => {
      this.scene.tweens.add({
        targets: this,
        alpha: 0,
        duration: 240,
        onComplete: () => this.destroy(),
      });
    });
  }
}
