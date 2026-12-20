import Phaser from 'phaser';
import { SoundManager } from '../../audio/SoundManager';

export abstract class BaseEnemy extends Phaser.Physics.Arcade.Sprite {
  public hp: number;
  public maxHp: number;
  public contactDamage: number;
  public scoreValue: number;
  public isDead = false;
  public isBoss = false;

  protected hurtTimer = 0;
  protected hpBarBg?: Phaser.GameObjects.Rectangle;
  protected hpBarFill?: Phaser.GameObjects.Rectangle;
  protected onDeathCallback?: (enemy: BaseEnemy) => void;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    texture: string,
    hp: number,
    contactDamage: number,
    scoreValue: number,
    onDeath?: (enemy: BaseEnemy) => void
  ) {
    super(scene, x, y, texture, 0);
    this.hp = hp;
    this.maxHp = hp;
    this.contactDamage = contactDamage;
    this.scoreValue = scoreValue;
    this.onDeathCallback = onDeath;

    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(10);
  }

  public abstract updateEnemy(deltaMs: number, playerX: number, playerY: number): void;

  protected ensureMiniHpBar(): void {
    if (this.isBoss || this.hpBarBg) return;
    this.hpBarBg = this.scene.add.rectangle(this.x, this.y - 30, 32, 5, 0x160f21, 0.85).setDepth(16);
    this.hpBarFill = this.scene.add.rectangle(this.x - 15, this.y - 30, 30, 3, 0xe04848, 1).setOrigin(0, 0.5).setDepth(17);
  }

  protected updateMiniHpBar(offsetY = -30): void {
    if (!this.hpBarBg || !this.hpBarFill) return;
    const ratio = Math.max(0, this.hp / this.maxHp);
    this.hpBarBg.setPosition(this.x, this.y + offsetY);
    this.hpBarFill.setPosition(this.x - 15, this.y + offsetY);
    this.hpBarFill.setScale(ratio, 1);
  }

  public takeDamage(amount: number, sourceX: number): boolean {
    if (this.isDead) return false;
    this.hp -= amount;
    this.hurtTimer = 180;

    this.setTintFill(0xffffff);
    this.scene.time.delayedCall(90, () => {
      if (this.active && !this.isDead) this.clearTint();
    });

    if (!this.isBoss) {
      this.ensureMiniHpBar();
      const dir = this.x >= sourceX ? 1 : -1;
      const body = this.body as Phaser.Physics.Arcade.Body;
      body.setVelocityX(dir * 165);
      if (body.allowGravity) {
        body.setVelocityY(-140);
      }
    }

    this.spawnFloatingDamage(amount);

    if (this.hp <= 0) {
      this.hp = 0;
      this.die();
      return true;
    }

    SoundManager.get().playEnemyHit();
    return false;
  }

  protected spawnFloatingDamage(amount: number): void {
    const txt = this.scene.add
      .text(this.x + Phaser.Math.Between(-8, 8), this.y - 26, `-${amount}`, {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '10px',
        color: '#ffe07a',
        stroke: '#1a0e24',
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setDepth(25);
    this.scene.tweens.add({
      targets: txt,
      y: txt.y - 26,
      alpha: 0,
      duration: 520,
      ease: 'Cubic.easeOut',
      onComplete: () => txt.destroy(),
    });
  }

  protected spawnDeathBurst(color: number, count = 12): void {
    for (let i = 0; i < count; i++) {
      const p = this.scene.add.image(this.x + Phaser.Math.Between(-10, 10), this.y + Phaser.Math.Between(-12, 8), 'particle');
      p.setTint(color).setScale(Phaser.Math.FloatBetween(0.7, 1.4)).setDepth(18);
      this.scene.tweens.add({
        targets: p,
        x: p.x + Phaser.Math.Between(-50, 50),
        y: p.y + Phaser.Math.Between(-50, 20),
        alpha: 0,
        duration: Phaser.Math.Between(300, 560),
        onComplete: () => p.destroy(),
      });
    }
  }

  protected die(): void {
    if (this.isDead) return;
    this.isDead = true;
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.enable = false;
    this.hpBarBg?.destroy();
    this.hpBarFill?.destroy();
    SoundManager.get().playEnemyDeath();
    this.onDeathCallback?.(this);
  }

  public destroy(fromScene?: boolean): void {
    this.hpBarBg?.destroy();
    this.hpBarFill?.destroy();
    super.destroy(fromScene);
  }
}
