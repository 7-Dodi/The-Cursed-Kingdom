import { LEVELS } from '../levels';
import { PHYSICS } from '../config/constants';
import { GameRunData } from '../types/game';

export const SAVE_STORAGE_KEY = 'the_cursed_kingdom_save_v1';
const LEGACY_HIGHSCORE_KEY = 'tck_highscore';
const SAVE_VERSION = 1;

export type LevelProgressStatus = 'completed' | 'unlocked' | 'locked';

export interface SaveData {
  version: typeof SAVE_VERSION;
  highestUnlockedLevel: number;
  lastLevelIndex: number;
  completedLevels: number[];
  campaignCompleted: boolean;
  hasStartedCampaign: boolean;
  highScore: number;
  lastScore: number;
  totalCoins: number;
  totalEnemiesDefeated: number;
  bestScoresByLevel: Record<number, number>;
  updatedAt: string;
}

export interface LevelCompletionStats {
  score: number;
  coins: number;
  enemiesDefeated: number;
  levelScore: number;
}

function clampInt(value: unknown, min: number, max: number, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.max(min, Math.min(max, Math.floor(value)));
}

function nonNegativeInt(value: unknown, fallback = 0): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) return fallback;
  return Math.floor(value);
}

export class SaveManager {
  private static instance: SaveManager;
  private readonly maxLevelIndex = Math.max(0, LEVELS.length - 1);
  private cache: SaveData;

  private constructor() {
    this.cache = this.readFromStorage();
  }

  public static get(): SaveManager {
    if (!SaveManager.instance) {
      SaveManager.instance = new SaveManager();
    }
    return SaveManager.instance;
  }

  public getStorageKey(): string {
    return SAVE_STORAGE_KEY;
  }

  public createDefaultSave(preserveHighScore = 0): SaveData {
    return {
      version: SAVE_VERSION,
      highestUnlockedLevel: 0,
      lastLevelIndex: 0,
      completedLevels: [],
      campaignCompleted: false,
      hasStartedCampaign: false,
      highScore: nonNegativeInt(preserveHighScore),
      lastScore: 0,
      totalCoins: 0,
      totalEnemiesDefeated: 0,
      bestScoresByLevel: {},
      updatedAt: new Date().toISOString(),
    };
  }

  private readLegacyHighScore(): number {
    try {
      const raw = window.localStorage.getItem(LEGACY_HIGHSCORE_KEY);
      if (!raw) return 0;
      const parsed = Number(raw);
      return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 0;
    } catch {
      return 0;
    }
  }

  private sanitize(raw: unknown): SaveData {
    const legacyHigh = this.readLegacyHighScore();
    const base = this.createDefaultSave(legacyHigh);
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      return base;
    }

    const obj = raw as Record<string, unknown>;
    const highestUnlocked = clampInt(obj.highestUnlockedLevel, 0, this.maxLevelIndex, 0);
    const lastLevel = clampInt(obj.lastLevelIndex, 0, highestUnlocked, 0);

    const completedSet = new Set<number>();
    if (Array.isArray(obj.completedLevels)) {
      for (const item of obj.completedLevels) {
        if (typeof item === 'number' && Number.isInteger(item) && item >= 0 && item <= this.maxLevelIndex) {
          completedSet.add(item);
        }
      }
    }
    const completedLevels = Array.from(completedSet).sort((a, b) => a - b);

    // Ensure consistency: if level N is completed, N+1 should be unlocked
    let inferredUnlocked = highestUnlocked;
    for (const idx of completedLevels) {
      if (idx + 1 <= this.maxLevelIndex && idx + 1 > inferredUnlocked) {
        inferredUnlocked = idx + 1;
      }
    }

    const bestScoresByLevel: Record<number, number> = {};
    if (obj.bestScoresByLevel && typeof obj.bestScoresByLevel === 'object' && !Array.isArray(obj.bestScoresByLevel)) {
      for (const [k, v] of Object.entries(obj.bestScoresByLevel as Record<string, unknown>)) {
        const lvl = Number(k);
        if (Number.isInteger(lvl) && lvl >= 0 && lvl <= this.maxLevelIndex) {
          const val = nonNegativeInt(v, -1);
          if (val >= 0) bestScoresByLevel[lvl] = val;
        }
      }
    }

    const highScore = Math.max(legacyHigh, nonNegativeInt(obj.highScore, 0));
    const hasStartedCampaign =
      obj.hasStartedCampaign === true ||
      completedLevels.length > 0 ||
      inferredUnlocked > 0 ||
      lastLevel > 0;

    return {
      version: SAVE_VERSION,
      highestUnlockedLevel: inferredUnlocked,
      lastLevelIndex: Math.min(lastLevel, inferredUnlocked),
      completedLevels,
      campaignCompleted: obj.campaignCompleted === true || completedSet.has(this.maxLevelIndex),
      hasStartedCampaign,
      highScore,
      lastScore: nonNegativeInt(obj.lastScore, 0),
      totalCoins: nonNegativeInt(obj.totalCoins, 0),
      totalEnemiesDefeated: nonNegativeInt(obj.totalEnemiesDefeated, 0),
      bestScoresByLevel,
      updatedAt: typeof obj.updatedAt === 'string' && obj.updatedAt.length > 0 ? obj.updatedAt : base.updatedAt,
    };
  }

  private readFromStorage(): SaveData {
    try {
      const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
      if (!raw) {
        return this.createDefaultSave(this.readLegacyHighScore());
      }
      const parsed: unknown = JSON.parse(raw);
      return this.sanitize(parsed);
    } catch {
      return this.createDefaultSave(this.readLegacyHighScore());
    }
  }

  private writeToStorage(data: SaveData): void {
    const clean = this.sanitize(data);
    clean.updatedAt = new Date().toISOString();
    this.cache = clean;
    try {
      window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(clean));
    } catch {
      // LocalStorage unavailable or quota exceeded — keep in-memory state working safely.
    }
  }

  public load(): SaveData {
    // Re-read defensively so external clears or another tab stay respected.
    this.cache = this.readFromStorage();
    return {
      ...this.cache,
      completedLevels: [...this.cache.completedLevels],
      bestScoresByLevel: { ...this.cache.bestScoresByLevel },
    };
  }

  public hasSave(): boolean {
    const data = this.load();
    return (
      data.hasStartedCampaign ||
      data.completedLevels.length > 0 ||
      data.highestUnlockedLevel > 0 ||
      data.lastLevelIndex > 0
    );
  }

  public startNewCampaign(): SaveData {
    const prev = this.load();
    const fresh = this.createDefaultSave(prev.highScore);
    fresh.hasStartedCampaign = true;
    fresh.lastLevelIndex = 0;
    fresh.highestUnlockedLevel = 0;
    this.writeToStorage(fresh);
    return this.load();
  }

  public setCurrentLevel(levelIndex: number): SaveData {
    const data = this.load();
    const clamped = clampInt(levelIndex, 0, data.highestUnlockedLevel, 0);
    data.lastLevelIndex = clamped;
    data.hasStartedCampaign = true;
    this.writeToStorage(data);
    return this.load();
  }

  public recordLevelComplete(levelIndex: number, stats: LevelCompletionStats): SaveData {
    const data = this.load();
    const safeIdx = clampInt(levelIndex, 0, this.maxLevelIndex, 0);

    const completedSet = new Set(data.completedLevels);
    completedSet.add(safeIdx);
    data.completedLevels = Array.from(completedSet).sort((a, b) => a - b);

    const nextIndex = safeIdx + 1;
    if (nextIndex <= this.maxLevelIndex) {
      data.highestUnlockedLevel = Math.max(data.highestUnlockedLevel, nextIndex);
      data.lastLevelIndex = nextIndex;
    } else {
      data.campaignCompleted = true;
      data.lastLevelIndex = safeIdx;
    }

    data.hasStartedCampaign = true;
    data.lastScore = nonNegativeInt(stats.score, data.lastScore);
    data.highScore = Math.max(data.highScore, data.lastScore);
    data.totalCoins = Math.max(data.totalCoins, nonNegativeInt(stats.coins, 0));
    data.totalEnemiesDefeated = Math.max(
      data.totalEnemiesDefeated,
      nonNegativeInt(stats.enemiesDefeated, 0)
    );

    const prevBest = data.bestScoresByLevel[safeIdx] ?? 0;
    const candidateLevelScore = nonNegativeInt(stats.levelScore, 0);
    if (candidateLevelScore >= prevBest) {
      data.bestScoresByLevel[safeIdx] = candidateLevelScore;
    }

    this.writeToStorage(data);
    return this.load();
  }

  public recordScore(score: number): SaveData {
    const data = this.load();
    const safeScore = nonNegativeInt(score, 0);
    if (safeScore > data.highScore) {
      data.highScore = safeScore;
      this.writeToStorage(data);
    }
    return this.load();
  }

  public isLevelUnlocked(levelIndex: number): boolean {
    const data = this.load();
    return levelIndex >= 0 && levelIndex <= data.highestUnlockedLevel;
  }

  public isLevelCompleted(levelIndex: number): boolean {
    const data = this.load();
    return data.completedLevels.includes(levelIndex);
  }

  public getLevelStatus(levelIndex: number): LevelProgressStatus {
    const data = this.load();
    if (data.completedLevels.includes(levelIndex)) return 'completed';
    if (levelIndex >= 0 && levelIndex <= data.highestUnlockedLevel) return 'unlocked';
    return 'locked';
  }

  public resetAll(): void {
    this.cache = this.createDefaultSave(0);
    try {
      window.localStorage.removeItem(SAVE_STORAGE_KEY);
      window.localStorage.removeItem(LEGACY_HIGHSCORE_KEY);
    } catch {
      // ignore storage errors
    }
  }
}

/**
 * Single source of truth for constructing run state when entering any level.
 * Always guarantees 100% HP, full lives, and no stale checkpoint state.
 */
export function buildLevelRunData(
  levelIndex: number,
  carry?: { score?: number; coins?: number; enemiesDefeated?: number; elapsedSec?: number }
): GameRunData {
  const safeIndex = Math.max(0, Math.min(LEVELS.length - 1, Math.floor(levelIndex)));
  return {
    levelIndex: safeIndex,
    score: Math.max(0, Math.floor(carry?.score ?? 0)),
    coins: Math.max(0, Math.floor(carry?.coins ?? 0)),
    lives: PHYSICS.PLAYER_START_LIVES,
    hp: PHYSICS.PLAYER_MAX_HP,
    enemiesDefeated: Math.max(0, Math.floor(carry?.enemiesDefeated ?? 0)),
    elapsedSec: Math.max(0, carry?.elapsedSec ?? 0),
    checkpoint: null,
  };
}
