import Phaser from 'phaser';
import { SCORES } from '../../config/constants';
import { BaseEnemy } from './BaseEnemy';

export class SkeletonWarrior extends BaseEnemy {
  private patrolMinX: number;
  private patrolMaxX: number;
  private dir: 1 | -1 = -1;
  private isAttacking = false;
  private attackCooldown = 0;
  private onMeleeStrike?: (x: number, y: number, w: number, h: number, damage: number, sourceX: number) => void;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    patrolMinX: number,
    patrolMaxX: number,
    onDeath?: (enemy: BaseEnemy) => void,
    onMeleeStrike?: (x: number, y: number, w: number, h: number, damage: number, sourceX: number) => void
  ) {
    super(scene, x, y, 'skeleton_warrior', 60, 14, SCORES.SKELETON_WARRIOR, onDeath);
    this.patrolMinX = patrolMinX;
    this.patrolMaxX = patrolMaxX;
    this.onMeleeStrike = onMeleeStrike;

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setSize(20, 36);
    body.setOffset(12, 11);
    body.setCollideWorldBounds(true);

    this.play('skel_w_walk');
  }

  public updateEnemy(deltaMs: number, playerX: number, playerY: number): void {
    if (this.isDead) return;
    const body = this.body as Phaser.Physics.Arcade.Body;

    this.updateMiniHpBar(-30);

    if (this.hurtTimer > 0) {
      this.hurtTimer = Math.max(0, this.hurtTimer - deltaMs);
      this.play('skel_w_hurt', true);
      return;
    }

    if (this.attackCooldown > 0) {
      this.attackCooldown = Math.max(0, this.attackCooldown - deltaMs);
    }

    if (this.isAttacking) {
      body.setVelocityX(0);
      return;
    }

    const dx = playerX - this.x;
    const dy = Math.abs(playerY - this.y);
    const dist = Math.abs(dx);

    // Attack if player is close on same platform height
    if (dist < 56 && dy < 42 && this.attackCooldown <= 0) {
      this.dir = dx >= 0 ? 1 : -1;
      this.setFlipX(this.dir < 0);
      this.performAttack();
      return;
    }

    // Chase if within aggro range and patrol bounds
    if (dist < 220 && dy < 72 && this.x > this.patrolMinX - 40 && this.x < this.patrolMaxX + 40) {
      this.dir = dx >= 0 ? 1 : -1;
      body.setVelocityX(this.dir * 96);
    } else {
      // Standard patrol
      if (this.x <= this.patrolMinX || body.blocked.left) this.dir = 1;
      if (this.x >= this.patrolMaxX || body.blocked.right) this.dir = -1;
      body.setVelocityX(this.dir * 64);
    }

    // Prevent blindly walking off patrol edges
    if (this.x < this.patrolMinX && this.dir < 0) {
      this.dir = 1;
      body.setVelocityX(64);
    } else if (this.x > this.patrolMaxX && this.dir > 0) {
      this.dir = -1;
      body.setVelocityX(-64);
    }

    this.setFlipX(this.dir < 0);
    this.play('skel_w_walk', true);
  }

  private performAttack(): void {
    this.isAttacking = true;
    this.attackCooldown = 1150;
    this.play('skel_w_attack', true);

    this.scene.time.delayedCall(150, () => {
      if (!this.active || this.isDead) return;
      this.onMeleeStrike?.(this.x + this.dir * 26, this.y + 4, 34, 32, 16, this.x);
    });

    this.scene.time.delayedCall(340, () => {
      this.isAttacking = false;
    });
  }

  protected die(): void {
    super.die();
    this.spawnDeathBurst(0xe8e0cb, 12);
    this.play('skel_w_death', true);
    this.scene.time.delayedCall(520, () => {
      this.scene.tweens.add({
        targets: this,
        alpha: 0,
        duration: 280,
        onComplete: () => this.destroy(),
      });
    });
  }
}
