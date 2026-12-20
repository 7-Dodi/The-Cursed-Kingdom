import { TEXT_PT } from '../config/constants';
import { LevelDef } from '../types/game';

export const level1Forest: LevelDef = {
  index: 0,
  theme: 'forest',
  name: 'A Floresta Esquecida',
  subtitle: 'Fase 1',
  widthTiles: 106,
  heightTiles: 17,
  spawn: { x: 3, y: 12 },
  exit: { x: 101, y: 12 },
  introText: [...TEXT_PT.STORY_INTRO],
  solids: [
    // Opening meadow
    { x: 0, y: 14, w: 18, h: 3, style: 'ground' },
    // Small gap (18..20) -> 2nd meadow
    { x: 21, y: 14, w: 14, h: 3, style: 'ground' },
    // Slight step-up ruin
    { x: 26, y: 12, w: 5, h: 2, style: 'stone' },
    // Spike pit section base (35..44) with elevated ruin island
    { x: 35, y: 15, w: 10, h: 2, style: 'ground' },
    { x: 39, y: 12, w: 3, h: 3, style: 'stone' },
    // Solid land before moving platform chasm
    { x: 45, y: 14, w: 9, h: 3, style: 'ground' },
    // Chasm (54..62) crossed by moving platform -> Checkpoint island
    { x: 63, y: 13, w: 12, h: 4, style: 'ground' },
    // Stone ruin staircase
    { x: 75, y: 14, w: 10, h: 3, style: 'ground' },
    // Elevated hidden treasure ledge above ruins
    { x: 76, y: 9, w: 6, h: 1, style: 'stone' },
    // Second gap (85..88) -> Final grove
    { x: 89, y: 14, w: 17, h: 3, style: 'ground' },
    // Raised exit ruin pedestal
    { x: 98, y: 12, w: 8, h: 2, style: 'stone' },
  ],
  oneWayPlatforms: [
    // Secret high wooden bridge at start
    { x: 9, y: 11, w: 4, style: 'bridge' },
    // Over spike pit
    { x: 36, y: 11, w: 3, style: 'bridge' },
    { x: 42, y: 11, w: 3, style: 'bridge' },
    // Helper step to secret treasure ledge
    { x: 71, y: 10, w: 3, style: 'bridge' },
    // Elevated combat bridge near end
    { x: 91, y: 11, w: 4, style: 'bridge' },
  ],
  movingPlatforms: [
    // Smooth horizontal bridge over forest chasm (54..62)
    { x: 58.5, y: 13.5, w: 3, moveX: 2.3, moveY: 0, speed: 1.5, style: 'stone' },
    // Vertical gentle lift near end for bonus coins
    { x: 87, y: 12, w: 2.5, moveX: 0, moveY: 2.0, speed: 1.6, style: 'stone' },
  ],
  fallingPlatforms: [],
  spikes: [
    // In pit 35..38 and 42..44
    { x: 35, y: 14.35, count: 4 },
    { x: 42, y: 14.35, count: 3 },
    // Small hazard on final meadow
    { x: 93, y: 13.35, count: 2 },
  ],
  magicTraps: [],
  enemies: [
    { type: 'skeleton_warrior', x: 15, y: 12.5, patrolMinX: 11, patrolMaxX: 17 },
    { type: 'skeleton_warrior', x: 28, y: 10.5, patrolMinX: 26, patrolMaxX: 30.5 },
    { type: 'skeleton_warrior', x: 49, y: 12.5, patrolMinX: 46, patrolMaxX: 53 },
    { type: 'skeleton_warrior', x: 79, y: 12.5, patrolMinX: 75.5, patrolMaxX: 84 },
    { type: 'skeleton_warrior', x: 95, y: 12.5, patrolMinX: 90, patrolMaxX: 97 },
  ],
  pickups: [
    // Welcoming coins
    { type: 'coin', x: 6, y: 12.5 },
    { type: 'coin', x: 7.5, y: 12.5 },
    { type: 'coin', x: 10, y: 9.8 },
    { type: 'coin', x: 11.5, y: 9.8 },
    // Jump arc over gap 18..20
    { type: 'coin', x: 18.5, y: 11.2 },
    { type: 'coin', x: 19.8, y: 10.6 },
    { type: 'coin', x: 21, y: 11.2 },
    // Above stone ruin
    { type: 'coin', x: 28, y: 10.5 },
    { type: 'coin', x: 29.5, y: 10.5 },
    // Over spike bridges
    { type: 'coin', x: 37, y: 9.8 },
    { type: 'potion', x: 40.5, y: 10.6 },
    { type: 'coin', x: 43, y: 9.8 },
    // Chasm moving platform coins
    { type: 'coin', x: 57, y: 11.5 },
    { type: 'coin', x: 59, y: 11.0 },
    { type: 'coin', x: 61, y: 11.5 },
    // Secret high ledge cache
    { type: 'coin', x: 77, y: 7.6 },
    { type: 'coin', x: 78.5, y: 7.6 },
    { type: 'coin', x: 80, y: 7.6 },
    { type: 'potion', x: 81.2, y: 7.6 },
    // Final section
    { type: 'coin', x: 92, y: 9.8 },
    { type: 'coin', x: 93.5, y: 9.8 },
  ],
  destructibles: [
    { type: 'crate', x: 12.5, y: 13.5, drop: 'coin' },
    { type: 'barrel', x: 33, y: 13.5, drop: 'potion' },
    { type: 'crate', x: 52, y: 13.5, drop: 'coin' },
    { type: 'crate', x: 70, y: 12.5, drop: 'coin' },
    { type: 'barrel', x: 82.5, y: 13.5, drop: 'potion' },
    { type: 'crate', x: 96.5, y: 13.5, drop: 'coin' },
  ],
  props: [
    { type: 'tree', x: 2, y: 14 },
    { type: 'bush', x: 5, y: 14 },
    { type: 'mushroom', x: 8, y: 14 },
    { type: 'tree', x: 14, y: 14 },
    { type: 'ruin_pillar', x: 22, y: 14 },
    { type: 'bush', x: 24, y: 14 },
    { type: 'tree', x: 32, y: 14 },
    { type: 'mushroom', x: 47, y: 14 },
    { type: 'ruin_pillar', x: 51, y: 14 },
    { type: 'torch', x: 64.5, y: 13 },
    { type: 'tree', x: 68, y: 13 },
    { type: 'torch', x: 73, y: 13 },
    { type: 'bush', x: 77, y: 14 },
    { type: 'ruin_pillar', x: 83, y: 14 },
    { type: 'tree', x: 91, y: 14 },
    { type: 'torch', x: 99, y: 12 },
    { type: 'torch', x: 103.5, y: 12 },
  ],
  checkpoints: [{ x: 67.5, y: 12.2 }],
};
