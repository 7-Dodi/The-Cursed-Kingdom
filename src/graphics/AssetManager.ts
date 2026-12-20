import Phaser from 'phaser';
import {
  generateBossWitchSheet,
  generateDarkWitchSheet,
  generateMiscSheets,
  generateSkeletonArcherSheet,
  generateSkeletonWarriorSheet,
  generateSlashSheet,
  generateWarriorSheet,
} from './SpriteGenerator';
import { generateParallaxBackgrounds, generateProps, generateTiles } from './TileGenerator';

export class AssetManager {
  private static built = false;

  public static buildAll(scene: Phaser.Scene): void {
    if (AssetManager.built) return;
    AssetManager.built = true;

    const textures = scene.textures;

    // 1. Sprite Sheets
    const sheets = [
      generateWarriorSheet(),
      generateSlashSheet(),
      generateSkeletonWarriorSheet(),
      generateSkeletonArcherSheet(),
      generateDarkWitchSheet(),
      generateBossWitchSheet(),
      ...generateMiscSheets(),
    ];

    for (const s of sheets) {
      if (textures.exists(s.key)) continue;
      textures.addSpriteSheet(s.key, s.canvas as unknown as HTMLImageElement, {
        frameWidth: s.frameWidth,
        frameHeight: s.frameHeight,
      });
    }

    // 2. Single images (tiles, props, parallax)
    const images = [...generateTiles(), ...generateProps(), ...generateParallaxBackgrounds()];
    for (const img of images) {
      if (textures.exists(img.key)) continue;
      textures.addCanvas(img.key, img.canvas);
    }

    // 3. Animations
    const anims = scene.anims;
    const ensure = (key: string, config: Phaser.Types.Animations.Animation) => {
      if (!anims.exists(key)) {
        anims.create({ ...config, key });
      }
    };

    // Warrior
    ensure('warrior_idle', {
      frames: anims.generateFrameNumbers('warrior', { start: 0, end: 3 }),
      frameRate: 5,
      repeat: -1,
    });
    ensure('warrior_walk', {
      frames: anims.generateFrameNumbers('warrior', { start: 4, end: 9 }),
      frameRate: 10,
      repeat: -1,
    });
    ensure('warrior_run', {
      frames: anims.generateFrameNumbers('warrior', { start: 10, end: 15 }),
      frameRate: 14,
      repeat: -1,
    });
    ensure('warrior_jump', {
      frames: anims.generateFrameNumbers('warrior', { start: 16, end: 17 }),
      frameRate: 8,
      repeat: 0,
    });
    ensure('warrior_fall', {
      frames: anims.generateFrameNumbers('warrior', { start: 18, end: 19 }),
      frameRate: 8,
      repeat: -1,
    });
    ensure('warrior_attack', {
      frames: anims.generateFrameNumbers('warrior', { start: 20, end: 23 }),
      frameRate: 16,
      repeat: 0,
    });
    ensure('warrior_hurt', {
      frames: anims.generateFrameNumbers('warrior', { start: 24, end: 25 }),
      frameRate: 10,
      repeat: 0,
    });
    ensure('warrior_death', {
      frames: anims.generateFrameNumbers('warrior', { start: 26, end: 30 }),
      frameRate: 8,
      repeat: 0,
    });

    // Slash FX
    ensure('slash_anim', {
      frames: anims.generateFrameNumbers('slash_fx', { start: 0, end: 3 }),
      frameRate: 18,
      repeat: 0,
    });

    // Skeleton Warrior
    ensure('skel_w_walk', {
      frames: anims.generateFrameNumbers('skeleton_warrior', { start: 0, end: 3 }),
      frameRate: 7,
      repeat: -1,
    });
    ensure('skel_w_attack', {
      frames: anims.generateFrameNumbers('skeleton_warrior', { start: 4, end: 6 }),
      frameRate: 10,
      repeat: 0,
    });
    ensure('skel_w_hurt', {
      frames: anims.generateFrameNumbers('skeleton_warrior', { start: 7, end: 7 }),
      frameRate: 6,
      repeat: 0,
    });
    ensure('skel_w_death', {
      frames: anims.generateFrameNumbers('skeleton_warrior', { start: 8, end: 11 }),
      frameRate: 9,
      repeat: 0,
    });

    // Skeleton Archer
    ensure('skel_a_idle', {
      frames: anims.generateFrameNumbers('skeleton_archer', { start: 0, end: 3 }),
      frameRate: 4,
      repeat: -1,
    });
    ensure('skel_a_shoot', {
      frames: anims.generateFrameNumbers('skeleton_archer', { start: 4, end: 5 }),
      frameRate: 7,
      repeat: 0,
    });
    ensure('skel_a_death', {
      frames: anims.generateFrameNumbers('skeleton_archer', { start: 6, end: 9 }),
      frameRate: 9,
      repeat: 0,
    });

    // Dark Witch
    ensure('witch_float', {
      frames: anims.generateFrameNumbers('dark_witch', { start: 0, end: 3 }),
      frameRate: 5,
      repeat: -1,
    });
    ensure('witch_cast', {
      frames: anims.generateFrameNumbers('dark_witch', { start: 4, end: 5 }),
      frameRate: 8,
      repeat: 0,
    });
    ensure('witch_death', {
      frames: anims.generateFrameNumbers('dark_witch', { start: 6, end: 9 }),
      frameRate: 9,
      repeat: 0,
    });

    // Boss Witch
    ensure('boss_idle', {
      frames: anims.generateFrameNumbers('boss_witch', { start: 0, end: 3 }),
      frameRate: 5,
      repeat: -1,
    });
    ensure('boss_cast', {
      frames: anims.generateFrameNumbers('boss_witch', { start: 4, end: 5 }),
      frameRate: 7,
      repeat: 0,
    });
    ensure('boss_hurt', {
      frames: anims.generateFrameNumbers('boss_witch', { start: 6, end: 6 }),
      frameRate: 6,
      repeat: 0,
    });

    // Props & items
    ensure('coin_spin', {
      frames: anims.generateFrameNumbers('coin', { start: 0, end: 5 }),
      frameRate: 9,
      repeat: -1,
    });
    ensure('potion_pulse', {
      frames: anims.generateFrameNumbers('potion', { start: 0, end: 1 }),
      frameRate: 3,
      repeat: -1,
    });
    ensure('torch_burn', {
      frames: anims.generateFrameNumbers('torch', { start: 0, end: 3 }),
      frameRate: 9,
      repeat: -1,
    });
    ensure('checkpoint_lit', {
      frames: anims.generateFrameNumbers('checkpoint', { start: 1, end: 3 }),
      frameRate: 8,
      repeat: -1,
    });
    ensure('portal_spin', {
      frames: anims.generateFrameNumbers('portal', { start: 0, end: 3 }),
      frameRate: 7,
      repeat: -1,
    });
  }
}
