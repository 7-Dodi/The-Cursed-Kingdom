import Phaser from 'phaser';
import { SoundManager } from '../audio/SoundManager';

export class MovingPlatform {
  public sprite: Phaser.Physics.Arcade.Image;
  private startX: number;
  private startY: number;
  private moveX: number;
  private moveY: number;
  private speed: number;
  private phase = 0;
  public lastX: number;
  public lastY: number;
  public dx = 0;
  public dy = 0;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    widthPx: number,
    moveX: number,
    moveY: number,
    speed: number,
    texture = 'plat_moving'
  ) {
    this.startX = x;
    this.startY = y;
    this.moveX = moveX;
    this.moveY = moveY;
    this.speed = speed;
    this.lastX = x;
    this.lastY = y;

    this.sprite = scene.physics.add.image(x, y, texture);
    this.sprite.setDisplaySize(widthPx, 18);
    this.sprite.setDepth(6);
    const body = this.sprite.body as Phaser.Physics.Arcade.Body;
    body.setImmovable(true);
    body.setAllowGravity(false);
    // setSize uses unscaled texture dimensions; Phaser applies displaySize/scale automatically
    body.setSize(32, 16);
    body.setOffset(0, 1);
    body.checkCollision.down = false;
    body.checkCollision.left = false;
    body.checkCollision.right = false;
  }

  public update(deltaMs: number): void {
    this.lastX = this.sprite.x;
    this.lastY = this.sprite.y;
    this.phase += (deltaMs / 1000) * this.speed;
    const t = Math.sin(this.phase);
    const nx = this.startX + t * this.moveX;
    const ny = this.startY + t * this.moveY;
    this.sprite.setPosition(nx, ny);
    this.dx = nx - this.lastX;
    this.dy = ny - this.lastY;
    (this.sprite.body as Phaser.Physics.Arcade.Body).updateFromGameObject();
  }
}

export class FallingPlatform {
  public sprite: Phaser.Physics.Arcade.Image;
  private originX: number;
  private originY: number;
  private state: 'idle' | 'shaking' | 'falling' | 'respawn' = 'idle';
  private timer = 0;
  private scene: Phaser.Scene;

  constructor(scene: Phaser.Scene, x: number, y: number, widthPx: number) {
    this.scene = scene;
    this.originX = x;
    this.originY = y;
    this.sprite = scene.physics.add.image(x, y, 'plat_falling');
    this.sprite.setDisplaySize(widthPx, 18);
    this.sprite.setDepth(6);
    const body = this.sprite.body as Phaser.Physics.Arcade.Body;
    body.setImmovable(true);
    body.setAllowGravity(false);
    body.setSize(32, 16);
    body.setOffset(0, 1);
    body.checkCollision.down = false;
    body.checkCollision.left = false;
    body.checkCollision.right = false;
  }

  public trigger(): void {
    if (this.state !== 'idle') return;
    this.state = 'shaking';
    this.timer = 550;
  }

  public update(deltaMs: number): void {
    const body = this.sprite.body as Phaser.Physics.Arcade.Body;
    if (this.state === 'shaking') {
      this.timer -= deltaMs;
      this.sprite.x = this.originX + Phaser.Math.Between(-2, 2);
      if (this.timer <= 0) {
        this.state = 'falling';
        this.sprite.x = this.originX;
        body.setAllowGravity(true);
        body.setImmovable(false);
        body.setGravityY(600);
        this.timer = 1400;
      }
    } else if (this.state === 'falling') {
      this.timer -= deltaMs;
      if (this.timer <= 0) {
        this.state = 'respawn';
        this.timer = 2600;
        body.enable = false;
        this.sprite.setVisible(false);
        this.sprite.setVelocity(0, 0);
      }
    } else if (this.state === 'respawn') {
      this.timer -= deltaMs;
      if (this.timer <= 0) {
        this.state = 'idle';
        this.sprite.setPosition(this.originX, this.originY);
        this.sprite.setVelocity(0, 0);
        this.sprite.setVisible(true);
        this.sprite.setAlpha(0);
        body.setAllowGravity(false);
        body.setImmovable(true);
        body.enable = true;
        body.updateFromGameObject();
        this.scene.tweens.add({ targets: this.sprite, alpha: 1, duration: 280 });
      }
    }
  }
}

export class MagicTrap {
  private rune: Phaser.GameObjects.Image;
  private beam: Phaser.GameObjects.Rectangle;
  private hitbox: Phaser.GameObjects.Zone;
  private intervalMs: number;
  private timer: number;
  private activeBeam = false;
  private beamHeight: number;
  private direction: 'up' | 'down';

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    intervalMs: number,
    initialDelayMs: number,
    direction: 'up' | 'down',
    rangePx: number
  ) {
    this.intervalMs = intervalMs;
    this.timer = initialDelayMs;
    this.beamHeight = rangePx;
    this.direction = direction;

    this.rune = scene.add.image(x, y, 'magic_trap').setDepth(7);
    if (direction === 'down') {
      this.rune.setFlipY(true);
    }

    const beamY = direction === 'up' ? y - rangePx / 2 : y + rangePx / 2;
    this.beam = scene.add.rectangle(x, beamY, 12, rangePx, 0xc855ff, 0).setDepth(8);

    this.hitbox = scene.add.zone(x, beamY, 14, rangePx);
    scene.physics.add.existing(this.hitbox, false);
    const body = this.hitbox.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(false);
    body.enable = false;
  }

  public getHitbox(): Phaser.GameObjects.Zone {
    return this.hitbox;
  }

  public isActive(): boolean {
    return this.activeBeam;
  }

  public update(deltaMs: number): void {
    this.timer -= deltaMs;
    const body = this.hitbox.body as Phaser.Physics.Arcade.Body;

    if (!this.activeBeam) {
      // Warning glow 450ms before firing
      if (this.timer < 450 && this.timer > 0) {
        this.beam.setFillStyle(0xc855ff, 0.18 + (Math.sin(this.timer * 0.04) * 0.08));
        this.beam.setSize(6, this.beamHeight);
      } else if (this.timer <= 0) {
        this.activeBeam = true;
        this.timer = 780;
        this.beam.setFillStyle(0xe89eff, 0.88);
        this.beam.setSize(14, this.beamHeight);
        body.enable = true;
      } else {
        this.beam.setFillStyle(0xc855ff, 0);
        body.enable = false;
      }
    } else {
      const pulse = 0.72 + Math.sin(this.timer * 0.05) * 0.2;
      this.beam.setFillStyle(this.direction === 'up' ? 0xd973ff : 0xff4da6, pulse);
      if (this.timer <= 0) {
        this.activeBeam = false;
        this.timer = this.intervalMs;
        this.beam.setFillStyle(0xc855ff, 0);
        body.enable = false;
      }
    }
  }
}

export class DestructibleProp extends Phaser.Physics.Arcade.Image {
  public drop: 'coin' | 'potion' | 'none';
  public broken = false;

  constructor(scene: Phaser.Scene, x: number, y: number, kind: 'crate' | 'barrel', drop: 'coin' | 'potion' | 'none') {
    super(scene, x, y, kind);
    this.drop = drop;
    scene.add.existing(this);
    scene.physics.add.existing(this, true); // static body
    this.setDepth(7);
  }

  public breakOpen(): void {
    if (this.broken) return;
    this.broken = true;
    SoundManager.get().playCrateBreak();

    for (let i = 0; i < 10; i++) {
      const p = this.scene.add.image(this.x + Phaser.Math.Between(-10, 10), this.y + Phaser.Math.Between(-10, 10), 'particle');
      p.setTint(Phaser.Math.RND.pick([0x996236, 0x6e4323, 0xc7925b]))
        .setScale(Phaser.Math.FloatBetween(0.8, 1.4))
        .setDepth(14);
      this.scene.tweens.add({
        targets: p,
        x: p.x + Phaser.Math.Between(-45, 45),
        y: p.y + Phaser.Math.Between(-50, 20),
        alpha: 0,
        rotation: Phaser.Math.FloatBetween(-3, 3),
        duration: 420,
        onComplete: () => p.destroy(),
      });
    }

    this.destroy();
  }
}
