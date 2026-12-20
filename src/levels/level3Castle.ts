import { LevelDef } from '../types/game';

export const level3Castle: LevelDef = {
  index: 2,
  theme: 'castle',
  name: 'O Castelo da Bruxa',
  subtitle: 'Fase 3 — Final',
  widthTiles: 126,
  heightTiles: 17,
  spawn: { x: 3, y: 12 },
  // No portal — defeating Boss Malvória ends the game in Victory!
  bossTriggerX: 95,
  bossArenaMinX: 94,
  bossArenaMaxX: 124,
  introText: [
    'Os corredores sombrios do castelo pulsam com magia proibida.',
    'Malvória aguarda no salão do trono. Prepare sua espada!',
  ],
  solids: [
    // Entrance foyer
    { x: 0, y: 14, w: 16, h: 3, style: 'castle' },
    // Magical trap corridor
    { x: 18, y: 14, w: 20, h: 3, style: 'castle' },
    // Ceiling overhang with downward traps
    { x: 20, y: 0, w: 16, h: 4, style: 'castle' },
    // Bridge / falling platforms abyss (38..52)
    { x: 53, y: 14, w: 15, h: 3, style: 'castle' },
    { x: 60, y: 11, w: 4, h: 3, style: 'castle' },
    // Second trap & enemy hall
    { x: 70, y: 14, w: 14, h: 3, style: 'castle' },
    // Checkpoint antechamber right before Boss!
    { x: 85, y: 14, w: 9, h: 3, style: 'castle' },
    // Grand Boss Throne Room (crimson carpet floor!)
    { x: 94, y: 14, w: 32, h: 3, style: 'boss_floor' },
    // Right castle wall
    { x: 124, y: 0, w: 2, h: 14, style: 'castle' },
  ],
  oneWayPlatforms: [
    { x: 9, y: 11, w: 4, style: 'castle' },
    { x: 24, y: 11, w: 4, style: 'castle' },
    { x: 31, y: 11, w: 4, style: 'castle' },
    { x: 55, y: 11, w: 3, style: 'castle' },
    { x: 75, y: 11, w: 4, style: 'castle' },
    // Boss arena elevated tactical platforms!
    { x: 98, y: 10.5, w: 4.5, style: 'castle' },
    { x: 107, y: 8.5, w: 4.5, style: 'castle' },
    { x: 115, y: 10.5, w: 4.5, style: 'castle' },
  ],
  movingPlatforms: [
    { x: 42, y: 13.2, w: 3, moveX: 2.0, moveY: 0, speed: 1.75, style: 'castle' },
    { x: 48.5, y: 12.2, w: 2.8, moveX: 0, moveY: 1.8, speed: 1.85, style: 'castle' },
  ],
  fallingPlatforms: [
    { x: 69.2, y: 13.5, w: 2.5 },
  ],
  spikes: [
    { x: 28, y: 13.35, count: 2 },
    { x: 57, y: 13.35, count: 2 },
    { x: 79, y: 13.35, count: 2 },
  ],
  magicTraps: [
    // Rhythmic arcane beams in corridor
    { x: 22, y: 13.8, intervalMs: 2200, initialDelayMs: 600, direction: 'up', rangeTiles: 4.5 },
    { x: 27, y: 4.2, intervalMs: 2300, initialDelayMs: 1200, direction: 'down', rangeTiles: 4.8 },
    { x: 33, y: 13.8, intervalMs: 2100, initialDelayMs: 900, direction: 'up', rangeTiles: 4.5 },
    { x: 73, y: 13.8, intervalMs: 2300, initialDelayMs: 500, direction: 'up', rangeTiles: 4.5 },
    { x: 82, y: 13.8, intervalMs: 2300, initialDelayMs: 1400, direction: 'up', rangeTiles: 4.5 },
  ],
  enemies: [
    { type: 'skeleton_warrior', x: 13, y: 12.5, patrolMinX: 7, patrolMaxX: 15 },
    { type: 'skeleton_archer', x: 36, y: 12.5 },
    { type: 'dark_witch', x: 29, y: 7.5 },
    { type: 'skeleton_warrior', x: 55, y: 12.5, patrolMinX: 53.5, patrolMaxX: 56.5 },
    { type: 'skeleton_archer', x: 62, y: 9.5 },
    { type: 'dark_witch', x: 65, y: 7.0 },
    { type: 'skeleton_warrior', x: 76, y: 12.5, patrolMinX: 74, patrolMaxX: 78.5 },
    { type: 'dark_witch', x: 80, y: 7.5 },
    // Boss Malvória awaits in the throne room!
    { type: 'boss_witch', x: 117, y: 10.6 },
  ],
  pickups: [
    { type: 'coin', x: 10, y: 9.8 },
    { type: 'coin', x: 11.5, y: 9.8 },
    { type: 'coin', x: 25, y: 9.8 },
    { type: 'coin', x: 32.5, y: 9.8 },
    { type: 'potion', x: 34, y: 9.8 },
    { type: 'coin', x: 42, y: 11.2 },
    { type: 'coin', x: 48.5, y: 9.8 },
    { type: 'coin', x: 56, y: 9.8 },
    { type: 'coin', x: 62, y: 9.5 },
    { type: 'coin', x: 76.5, y: 9.8 },
    // Pre-boss blessing!
    { type: 'potion', x: 91, y: 12.8 },
  ],
  destructibles: [
    { type: 'crate', x: 6, y: 13.5, drop: 'coin' },
    { type: 'barrel', x: 19, y: 13.5, drop: 'potion' },
    { type: 'crate', x: 66, y: 13.5, drop: 'coin' },
    { type: 'barrel', x: 87, y: 13.5, drop: 'potion' },
  ],
  props: [
    { type: 'banner', x: 4, y: 11 },
    { type: 'window', x: 8, y: 9 },
    { type: 'torch', x: 12, y: 14 },
    { type: 'chains', x: 21, y: 5.5 },
    { type: 'banner', x: 25, y: 11 },
    { type: 'chains', x: 34, y: 5.5 },
    { type: 'window', x: 58, y: 9 },
    { type: 'torch', x: 64, y: 14 },
    { type: 'banner', x: 72, y: 11 },
    { type: 'window', x: 78, y: 9 },
    { type: 'torch', x: 86, y: 14 },
    { type: 'torch', x: 92.5, y: 14 },
    // Grand Throne Room decor
    { type: 'banner', x: 98, y: 11 },
    { type: 'window', x: 103, y: 9 },
    { type: 'banner', x: 109, y: 11 },
    { type: 'window', x: 114, y: 9 },
    { type: 'banner', x: 120, y: 11 },
    { type: 'torch', x: 96, y: 14 },
    { type: 'torch', x: 109, y: 14 },
    { type: 'torch', x: 122, y: 14 },
  ],
  checkpoints: [{ x: 89, y: 13.2 }],
};
