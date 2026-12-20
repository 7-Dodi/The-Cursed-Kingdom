export type ThemeId = 'forest' | 'graveyard' | 'castle';

export type EnemyType = 'skeleton_warrior' | 'skeleton_archer' | 'dark_witch' | 'boss_witch';

export type PlatformKind = 'solid' | 'bridge' | 'moving' | 'falling';

export interface SolidRectDef {
  /** Tile column (inclusive) */
  x: number;
  /** Tile row (inclusive) */
  y: number;
  /** Width in tiles */
  w: number;
  /** Height in tiles */
  h: number;
  /** Tile variant style */
  style?: 'ground' | 'stone' | 'bridge' | 'castle' | 'boss_floor';
}

export interface MovingPlatformDef {
  x: number;
  y: number;
  w: number;
  moveX?: number;
  moveY?: number;
  speed?: number;
  style?: 'bridge' | 'stone' | 'castle';
}

export interface FallingPlatformDef {
  x: number;
  y: number;
  w: number;
}

export interface SpikeDef {
  x: number;
  y: number;
  count: number;
  orientation?: 'up' | 'down';
}

export interface MagicTrapDef {
  x: number;
  y: number;
  intervalMs: number;
  initialDelayMs?: number;
  direction?: 'up' | 'down';
  rangeTiles?: number;
}

export interface EnemySpawnDef {
  type: EnemyType;
  x: number;
  y: number;
  patrolMinX?: number;
  patrolMaxX?: number;
}

export interface PickupDef {
  type: 'coin' | 'potion';
  x: number;
  y: number;
}

export interface DestructibleDef {
  type: 'crate' | 'barrel';
  x: number;
  y: number;
  drop?: 'coin' | 'potion' | 'none';
}

export interface PropDef {
  type: 'tree' | 'dead_tree' | 'tombstone' | 'ruin_pillar' | 'bush' | 'torch' | 'banner' | 'window' | 'arch' | 'mushroom' | 'fence' | 'chains';
  x: number;
  y: number;
  scale?: number;
  flipX?: boolean;
}

export interface CheckpointDef {
  x: number;
  y: number;
}

export interface LevelDef {
  index: number;
  theme: ThemeId;
  name: string;
  subtitle: string;
  widthTiles: number;
  heightTiles: number;
  spawn: { x: number; y: number };
  exit?: { x: number; y: number };
  bossTriggerX?: number;
  bossArenaMinX?: number;
  bossArenaMaxX?: number;
  introText?: string[];
  solids: SolidRectDef[];
  oneWayPlatforms: Array<{ x: number; y: number; w: number; style?: 'bridge' | 'stone' | 'castle' }>;
  movingPlatforms: MovingPlatformDef[];
  fallingPlatforms: FallingPlatformDef[];
  spikes: SpikeDef[];
  magicTraps: MagicTrapDef[];
  enemies: EnemySpawnDef[];
  pickups: PickupDef[];
  destructibles: DestructibleDef[];
  props: PropDef[];
  checkpoints: CheckpointDef[];
}

export interface GameRunData {
  levelIndex: number;
  score: number;
  coins: number;
  lives: number;
  hp: number;
  enemiesDefeated: number;
  elapsedSec: number;
  checkpoint?: { x: number; y: number; levelIndex: number } | null;
}

export interface LevelCompleteData {
  completedLevelIndex: number;
  nextLevelIndex: number;
  score: number;
  levelScore: number;
  coins: number;
  enemiesDefeated: number;
  elapsedSec: number;
}

export interface GameOverData {
  score: number;
  coins: number;
  enemiesDefeated: number;
  levelIndex: number;
  levelName: string;
  levelStartSnapshot: GameRunData;
}

export interface HudSnapshot {
  hp: number;
  maxHp: number;
  lives: number;
  coins: number;
  score: number;
  levelIndex: number;
  levelName: string;
  muted: boolean;
  bossName?: string;
  bossHp?: number;
  bossMaxHp?: number;
}
