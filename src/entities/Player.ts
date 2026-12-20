import Phaser from 'phaser';
import { PHYSICS } from '../config/constants';
import { SoundManager } from '../audio/SoundManager';

export interface PlayerInputState {
  left: boolean;
  right: boolean;
  jumpHeld: boolean;
  jumpJustPressed: boolean;
  jumpJustReleased: boolean;
  attackJustPressed: boolean;
  runHeld: boolean;
}

export class Player extends Phaser.Physics.Arcade.Sprite {
  public hp: number = PHYSICS.PLAYER_MAX_HP;
  public maxHp: number = PHYSICS.PLAYER_MAX_HP;
  public facing: 1 | -1 = 1;
  public isDead = false;
  public isAttacking = false;
  public attackHitIds: Set<object> = new Set();

  private attackTimer = 0;
  private attackCooldown = 0;
  private attackElapsed = 0;
  private invulnTimer = 0;
  private hurtTimer = 0;
  private coyoteTimer = 0;
  private jumpBufferTimer = 0;
  private wasOnFloor = false;
  private slashSprite: Phaser.GameObjects.Sprite;
  public swordHitbox: Phaser.GameObjects.Zone;

  constructor(scene: Phaser.Scene, x: number, y: number, startHp: number = PHYSICS.PLAYER_MAX_HP) {
    super(scene, x, y, 'warrior', 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.hp = Math.max(1, Math.min(PHYSICS.PLAYER_MAX_HP, startHp));
    this.setOrigin(0.5, 0.5);
    this.setDepth(12);

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setSize(18, 36);
    body.setOffset(15, 11);
    body.setMaxVelocity(420, PHYSICS.PLAYER_MAX_FALL);
    body.setCollideWorldBounds(true);

    this.slashSprite = scene.add.sprite(x, y, 'slash_fx', 0);
    this.slashSprite.setVisible(false);
    this.slashSprite.setDepth(15);

    this.swordHitbox = scene.add.zone(x, y, 52, 38);
    scene.physics.add.existing(this.swordHitbox, false);
    const hitBody = this.swordHitbox.body as Phaser.Physics.Arcade.Body;
    hitBody.setAllowGravity(false);
    hitBody.enable = false;

    this.play('warrior_idle');
  }

  public isInvulnerable(): boolean {
    return this.invulnTimer > 0 || this.isDead;
  }

  public isSwordActive(): boolean {
    return (
      this.isAttacking &&
      this.attackElapsed >= PHYSICS.ATTACK_ACTIVE_START_MS &&
      this.attackElapsed <= PHYSICS.ATTACK_ACTIVE_END_MS
    );
  }

  public resetAt(x: number, y: number, hp: number): void {
    this.setPosition(x, y);
    this.setVelocity(0, 0);
    this.hp = hp;
    this.isDead = false;
    this.isAttacking = false;
    this.invulnTimer = 800;
    this.hurtTimer = 0;
    this.attackTimer = 0;
    this.attackCooldown = 0;
    this.setAlpha(1);
    this.clearTint();
    this.slashSprite.setVisible(false);
    (this.swordHitbox.body as Phaser.Physics.Arcade.Body).enable = false;
    this.play('warrior_idle', true);
  }

  public updatePlayer(deltaMs: number, input: PlayerInputState, controlsLocked = false): void {
    const body = this.body as Phaser.Physics.Arcade.Body;

    if (this.isDead) {
      this.slashSprite.setVisible(false);
      (this.swordHitbox.body as Phaser.Physics.Arcade.Body).enable = false;
      body.setVelocityX(body.velocity.x * 0.88);
      return;
    }

    const onFloor = body.blocked.down || body.touching.down;

    if (onFloor && !this.wasOnFloor && body.velocity.y >= 0) {
      SoundManager.get().playLand();
    }
    this.wasOnFloor = onFloor;

    if (onFloor) {
      this.coyoteTimer = PHYSICS.COYOTE_TIME_MS;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - deltaMs);
    }

    if (input.jumpJustPressed && !controlsLocked) {
      this.jumpBufferTimer = PHYSICS.JUMP_BUFFER_MS;
    } else {
      this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - deltaMs);
    }

    // Invulnerability blink
    if (this.invulnTimer > 0) {
      this.invulnTimer = Math.max(0, this.invulnTimer - deltaMs);
      this.setAlpha(Math.floor(this.invulnTimer / 75) % 2 === 0 ? 0.42 : 1);
      if (this.invulnTimer === 0) {
        this.setAlpha(1);
      }
    }

    if (this.hurtTimer > 0) {
      this.hurtTimer = Math.max(0, this.hurtTimer - deltaMs);
    }

    if (this.attackCooldown > 0) {
      this.attackCooldown = Math.max(0, this.attackCooldown - deltaMs);
    }

    // Attack update
    if (this.isAttacking) {
      this.attackElapsed += deltaMs;
      this.attackTimer -= deltaMs;

      const offsetX = this.facing * 29;
      this.slashSprite.setPosition(this.x + this.facing * 26, this.y + 1);
      this.slashSprite.setFlipX(this.facing < 0);

      this.swordHitbox.setPosition(this.x + offsetX, this.y + 2);
      const hitBody = this.swordHitbox.body as Phaser.Physics.Arcade.Body;
      hitBody.enable = this.isSwordActive();

      if (this.attackTimer <= 0) {
        this.isAttacking = false;
        this.slashSprite.setVisible(false);
        hitBody.enable = false;
      }
    } else if (
      input.attackJustPressed &&
      this.attackCooldown <= 0 &&
      this.hurtTimer <= 0 &&
      !controlsLocked
    ) {
      this.startAttack();
    }

    // Horizontal movement
    if (controlsLocked) {
      body.setVelocityX(body.velocity.x * 0.78);
    } else if (this.hurtTimer <= 0) {
      const moveDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
      const speed = input.runHeld ? PHYSICS.PLAYER_RUN_SPEED : PHYSICS.PLAYER_WALK_SPEED;
      const targetVx = moveDir * speed;

      if (moveDir !== 0) {
        if (!this.isAttacking) {
          this.facing = moveDir > 0 ? 1 : -1;
          this.setFlipX(this.facing < 0);
        }
        const accel = onFloor ? 0.38 : 0.24;
        body.setVelocityX(Phaser.Math.Linear(body.velocity.x, targetVx, accel));
      } else {
        const friction = onFloor ? 0.32 : 0.1;
        body.setVelocityX(Math.abs(body.velocity.x) < 6 ? 0 : body.velocity.x * (1 - friction));
      }
    }

    // Jump with coyote time & jump buffer
    if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0 && this.hurtTimer <= 0 && !controlsLocked) {
      body.setVelocityY(PHYSICS.PLAYER_JUMP_VELOCITY);
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      SoundManager.get().playJump();
      this.spawnDust(this.x, body.bottom, 5);
    }

    // Variable jump height cut
    if (input.jumpJustReleased && body.velocity.y < -140) {
      body.setVelocityY(body.velocity.y * PHYSICS.PLAYER_JUMP_CUT);
    }

    this.updateAnimation(onFloor, input.runHeld);
  }

  private startAttack(): void {
    this.isAttacking = true;
    this.attackTimer = PHYSICS.ATTACK_DURATION_MS;
    this.attackCooldown = PHYSICS.ATTACK_COOLDOWN_MS;
    this.attackElapsed = 0;
    this.attackHitIds.clear();

    this.play('warrior_attack', true);
    this.slashSprite.setVisible(true);
    this.slashSprite.setFlipX(this.facing < 0);
    this.slashSprite.setPosition(this.x + this.facing * 26, this.y + 1);
    this.slashSprite.play('slash_anim', true);
    SoundManager.get().playSword();

    // Tiny forward lunge on ground feels super responsive
    const body = this.body as Phaser.Physics.Arcade.Body;
    if (body.blocked.down) {
      body.setVelocityX(body.velocity.x + this.facing * 45);
    }
  }

  private updateAnimation(onFloor: boolean, running: boolean): void {
    if (this.isDead || this.isAttacking) return;

    if (this.hurtTimer > 0) {
      this.play('warrior_hurt', true);
      return;
    }

    const body = this.body as Phaser.Physics.Arcade.Body;
    if (!onFloor) {
      if (body.velocity.y < -30) {
        this.play('warrior_jump', true);
      } else {
        this.play('warrior_fall', true);
      }
      return;
    }

    const absVx = Math.abs(body.velocity.x);
    if (absVx > 20) {
      if (running && absVx > PHYSICS.PLAYER_WALK_SPEED * 0.92) {
        this.play('warrior_run', true);
      } else {
        this.play('warrior_walk', true);
      }
    } else {
      this.play('warrior_idle', true);
    }
  }

  public takeDamage(amount: number, sourceX: number): boolean {
    if (this.isInvulnerable() || this.isDead) return false;

    this.hp = Math.max(0, this.hp - amount);
    this.invulnTimer = PHYSICS.INVULN_DURATION_MS;
    this.hurtTimer = 240;
    this.isAttacking = false;
    this.slashSprite.setVisible(false);
    (this.swordHitbox.body as Phaser.Physics.Arcade.Body).enable = false;

    const dir = this.x >= sourceX ? 1 : -1;
    this.setVelocity(dir * PHYSICS.KNOCKBACK_X, PHYSICS.KNOCKBACK_Y);
    this.setTint(0xff6b6b);
    this.scene.time.delayedCall(120, () => {
      if (this.active && !this.isDead) this.clearTint();
    });
    SoundManager.get().playPlayerHurt();
    this.scene.cameras.main.shake(120, 0.008);

    if (this.hp <= 0) {
      this.die();
      return true;
    }
    return false;
  }

  public heal(amount: number): void {
    this.hp = Math.min(this.maxHp, this.hp + amount);
    this.setTint(0x7dffb3);
    this.scene.time.delayedCall(180, () => {
      if (this.active && !this.isDead) this.clearTint();
    });
  }

  public die(): void {
    if (this.isDead) return;
    this.isDead = true;
    this.hp = 0;
    this.setAlpha(1);
    this.clearTint();
    this.slashSprite.setVisible(false);
    (this.swordHitbox.body as Phaser.Physics.Arcade.Body).enable = false;
    this.play('warrior_death', true);
  }

  private spawnDust(x: number, y: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const p = this.scene.add.image(x + Phaser.Math.Between(-8, 8), y - 2, 'particle');
      p.setTint(0xd9ceb8).setScale(Phaser.Math.FloatBetween(0.5, 1.0)).setDepth(11);
      this.scene.tweens.add({
        targets: p,
        x: p.x + Phaser.Math.Between(-22, 22),
        y: p.y - Phaser.Math.Between(6, 18),
        alpha: 0,
        duration: Phaser.Math.Between(220, 340),
        onComplete: () => p.destroy(),
      });
    }
  }

  public destroy(fromScene?: boolean): void {
    this.slashSprite?.destroy();
    this.swordHitbox?.destroy();
    super.destroy(fromScene);
  }
}
