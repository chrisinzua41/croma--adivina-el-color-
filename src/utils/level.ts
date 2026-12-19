import type { PlayerStats } from '../types/game';

export const MAX_PLAYER_LEVEL = 9999;

export function xpForNextLevel(level: number): number {
  const safeLevel = Math.max(1, Math.floor(level));
  return 100 + (safeLevel - 1) * 40;
}

export function addXpToStats(
  stats: PlayerStats,
  rawXpGained: number
): PlayerStats {
  const baseXp = Math.max(0, Math.round(rawXpGained));
  if (baseXp === 0) return stats;

  let multiplier = 1;
  let nextXpBoost = stats.xpBoostCharges;
  if (stats.xpBoostCharges > 0) {
    multiplier *= 2;
    nextXpBoost = Math.max(0, stats.xpBoostCharges - 1);
  }
  if (stats.vipUnlocked) {
    multiplier *= 1.15;
  }

  let level = Math.max(1, Math.floor(stats.level || 1));
  let xp = Math.max(0, Math.round(stats.xp || 0)) + Math.round(baseXp * multiplier);

  while (level < MAX_PLAYER_LEVEL) {
    const needed = xpForNextLevel(level);
    if (xp < needed) break;
    xp -= needed;
    level += 1;
  }

  return {
    ...stats,
    level,
    xp,
    xpBoostCharges: nextXpBoost,
  };
}

export function grantLevelsToStats(
  stats: PlayerStats,
  deltaLevels: number
): PlayerStats {
  const safeDelta = Math.max(1, Math.round(deltaLevels));
  const nextLevel = Math.min(
    MAX_PLAYER_LEVEL,
    Math.max(1, Math.floor(stats.level || 1)) + safeDelta
  );
  return {
    ...stats,
    level: nextLevel,
  };
}
