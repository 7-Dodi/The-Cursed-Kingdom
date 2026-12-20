import { LevelDef } from '../types/game';

export const level2Graveyard: LevelDef = {
  index: 1,
  theme: 'graveyard',
  name: 'O Cemitério Amaldiçoado',
  subtitle: 'Fase 2',
  widthTiles: 118,
  heightTiles: 17,
  spawn: { x: 3, y: 12 },
  exit: { x: 113, y: 11 },
  introText: [
    'O ar esfria entre lápides quebradas e névoa esverdeada.',
    'Cuidado com os arqueiros mortos-vivos e as plataformas que desmoronam!',
  ],
  solids: [
    // Opening crypt entrance
    { x: 0, y: 14, w: 16, h: 3, style: 'ground' },
    // Archer sniper crypt
    { x: 19, y: 13, w: 12, h: 4, style: 'stone' },
    { x: 25, y: 10, w: 4, h: 3, style: 'stone' },
    // Falling platform chasm (31..44) with middle crypt island
    { x: 45, y: 14, w: 11, h: 3, style: 'ground' },
    // Checkpoint mausoleum
    { x: 58, y: 13, w: 12, h: 4, style: 'stone' },
    // Haunted courtyard (Dark Witch territory!)
    { x: 72, y: 14, w: 18, h: 3, style: 'ground' },
    { x: 78, y: 11, w: 4, h: 3, style: 'stone' },
    // Final falling gauntlet (90..104)
    { x: 105, y: 12, w: 13, h: 5, style: 'stone' },
  ],
  oneWayPlatforms: [
    { x: 10, y: 11, w: 4, style: 'bridge' },
    { x: 21, y: 10, w: 3, style: 'stone' },
    { x: 48, y: 11, w: 4, style: 'bridge' },
    { x: 74, y: 10, w: 3, style: 'bridge' },
    { x: 85, y: 11, w: 3, style: 'bridge' },
  ],
  movingPlatforms: [
    { x: 56.5, y: 13.5, w: 2.5, moveX: 0, moveY: 1.5, speed: 1.5, style: 'stone' },
    { x: 98, y: 12, w: 3, moveX: 2.0, moveY: 0, speed: 1.8, style: 'stone' },
  ],
  fallingPlatforms: [
    // Chasm 1 (31..44)
    { x: 33.5, y: 13.5, w: 3 },
    { x: 38.0, y: 13.0, w: 3 },
    { x: 42.2, y: 13.5, w: 3 },
    // Chasm 2 (90..104)
    { x: 92.2, y: 13.5, w: 2.8 },
    { x: 102.5, y: 12.6, w: 2.8 },
  ],
  spikes: [
    { x: 12, y: 13.35, count: 2 },
    { x: 22, y: 12.35, count: 2 },
    { x: 51, y: 13.35, count: 3 },
    { x: 75, y: 13.35, count: 2 },
    { x: 83, y: 13.35, count: 2 },
  ],
  magicTraps: [],
  enemies: [
    { type: 'skeleton_warrior', x: 11, y: 12.5, patrolMinX: 6, patrolMaxX: 11.5 },
    { type: 'skeleton_archer', x: 27, y: 8.5 },
    { type: 'skeleton_warrior', x: 47, y: 12.5, patrolMinX: 45.5, patrolMaxX: 50.5 },
    { type: 'skeleton_archer', x: 54, y: 12.5 },
    { type: 'dark_witch', x: 79, y: 7.5 },
    { type: 'skeleton_warrior', x: 86, y: 12.5, patrolMinX: 84.5, patrolMaxX: 89.5 },
    { type: 'skeleton_archer', x: 109, y: 10.5 },
    { type: 'dark_witch', x: 107, y: 6.5 },
  ],
  pickups: [
    { type: 'coin', x: 7, y: 12.5 },
    { type: 'coin', x: 11, y: 9.8 },
    { type: 'coin', x: 12.5, y: 9.8 },
    { type: 'coin', x: 22, y: 8.8 },
    { type: 'potion', x: 27, y: 8.8 },
    // Falling bridge coins
    { type: 'coin', x: 33.5, y: 11.6 },
    { type: 'coin', x: 38.0, y: 11.1 },
    { type: 'coin', x: 42.2, y: 11.6 },
    // Courtyard bonus
    { type: 'coin', x: 49.5, y: 9.6 },
    { type: 'coin', x: 51, y: 9.6 },
    { type: 'coin', x: 75, y: 8.8 },
    { type: 'potion', x: 80, y: 9.5 },
    { type: 'coin', x: 86.5, y: 9.6 },
    // Final chasm
    { type: 'coin', x: 92.2, y: 11.6 },
    { type: 'coin', x: 98, y: 10.0 },
    { type: 'coin', x: 102.5, y: 10.8 },
  ],
  destructibles: [
    { type: 'crate', x: 9, y: 13.5, drop: 'coin' },
    { type: 'barrel', x: 29.5, y: 12.5, drop: 'potion' },
    { type: 'crate', x: 46, y: 13.5, drop: 'coin' },
    { type: 'barrel', x: 68, y: 12.5, drop: 'potion' },
    { type: 'crate', x: 73.5, y: 13.5, drop: 'coin' },
    { type: 'barrel', x: 106.5, y: 11.5, drop: 'coin' },
  ],
  props: [
    { type: 'dead_tree', x: 2, y: 14 },
    { type: 'tombstone', x: 5.5, y: 14 },
    { type: 'fence', x: 8, y: 14 },
    { type: 'tombstone', x: 14, y: 14 },
    { type: 'torch', x: 20, y: 13 },
    { type: 'tombstone', x: 24, y: 13 },
    { type: 'dead_tree', x: 30, y: 13 },
    { type: 'fence', x: 47, y: 14 },
    { type: 'tombstone', x: 50, y: 14 },
    { type: 'torch', x: 60, y: 13 },
    { type: 'torch', x: 66, y: 13 },
    { type: 'dead_tree', x: 73, y: 14 },
    { type: 'tombstone', x: 77, y: 14 },
    { type: 'fence', x: 81, y: 14 },
    { type: 'tombstone', x: 87, y: 14 },
    { type: 'torch', x: 111, y: 12 },
    { type: 'torch', x: 115.5, y: 12 },
  ],
  checkpoints: [{ x: 63, y: 12.2 }],
};
