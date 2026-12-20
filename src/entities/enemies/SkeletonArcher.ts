import Phaser from 'phaser';
import { SCORES } from '../../config/constants';
import { SoundManager } from '../../audio/SoundManager';
import { BaseEnemy } from './BaseEnemy';

export class SkeletonArcher extends BaseEnemy {
  private shootCooldown = 1400;
  private isShooting = false;
  private onFireArrow: (x: number, y: number, vx: number, vy: number, damage: number) => void;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    onFireArrow: (x: number, y: number, vx: number, vy: number, damage: number) => void,
    onDeath?: (enemy: BaseEnemy) => void
  ) {
    super(scene, x, y, 'skeleton_archer', 45, 10, SCORES.SKELETON_ARCHER, onDeath);
    this.onFireArrow = onFireArrow;

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setSize(20, 36);
    body.setOffset(12, 11);
    body.setCollideWorldBounds(true);

    this.play('skel_a_idle');
  }

  public updateEnemy(deltaMs: number, playerX: number, playerY: number): void {
    if (this.isDead) return;
    const body = this.body as Phaser.Physics.Arcade.Body;

    this.updateMiniHpBar(-30);

    if (this.hurtTimer > 0) {
      this.hurtTimer = Math.max(0, this.hurtTimer - deltaMs);
      return;
    }

    body.setVelocityX(0);

    const dx = playerX - this.x;
    const dy = playerY - this.y;
    const dir = dx >= 0 ? 1 : -1;
    this.setFlipX(dir < 0);

    if (this.shootCooldown > 0) {
      this.shootCooldown = Math.max(0, this.shootCooldown - deltaMs);
    }

    // Fire arrow when player is in sight range
    if (!this.isShooting && Math.abs(dx) < 420 && Math.abs(dy) < 160 && this.shootCooldown <= 0) {
      this.fireSequence(dir);
    } else if (!this.isShooting) {
      this.play('skel_a_idle', true);
    }
  }

  private fireSequence(dir: number): void {
    this.isShooting = true;
    this.shootCooldown = 2100 + Phaser.Math.Between(0, 450);
    this.play('skel_a_shoot', true);

    this.scene.time.delayedCall(200, () => {
      if (!this.active || this.isDead) return;
      SoundManager.get().playArrow();
      this.onFireArrow(this.x + dir * 18, this.y + 1, dir * 320, -12, 14);
    });

    this.scene.time.delayedCall(420, () => {
      this.isShooting = false;
    });
  }

  protected die(): void {
    super.die();
    this.spawnDeathBurst(0xc9d9c5, 10);
    this.play('skel_a_death', true);
    this.scene.time.delayedCall(480, () => {
      this.scene.tweens.add({
        targets: this,
        alpha: 0,
        duration: 280,
        onComplete: () => this.destroy(),
      });
    });
  }
}
