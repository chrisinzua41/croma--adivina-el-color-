import type { AdminConfig, DiscoveredColor, PlayerStats } from '../types/game';

const STORAGE_KEY = 'croma_game_stats_v1';
const ADMIN_STORAGE_KEY = 'croma_admin_config_v1';

const DEFAULT_STATS: PlayerStats = {
  gamesPlayed: 0,
  totalRounds: 0,
  correctRounds: 0,
  bestScore: 0,
  bestStreak: 0,
  bestMixerAccuracy: 0,
  soundEnabled: true,
  discoveredColors: [],
};

export const DEFAULT_ADMIN_CONFIG: AdminConfig = {
  roundsPerMatch: 10,
  survivalLives: 3,
  basePoints: 100,
  hintPenalty: 30,
  revealTargetCodeInPlay: false,
};

export function loadStats(): PlayerStats {
  if (typeof window === 'undefined') return DEFAULT_STATS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATS;
    const parsed = JSON.parse(raw) as Partial<PlayerStats>;
    return {
      ...DEFAULT_STATS,
      ...parsed,
      discoveredColors: Array.isArray(parsed.discoveredColors)
        ? parsed.discoveredColors
        : [],
    };
  } catch {
    return DEFAULT_STATS;
  }
}

export function saveStats(stats: PlayerStats): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function clearStats(): PlayerStats {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  }
  return DEFAULT_STATS;
}

export function addDiscoveredColor(
  existing: DiscoveredColor[],
  entry: DiscoveredColor
): DiscoveredColor[] {
  const filtered = existing.filter((item) => item.hex !== entry.hex);
  return [entry, ...filtered].slice(0, 36);
}

export function loadAdminConfig(): AdminConfig {
  if (typeof window === 'undefined') return DEFAULT_ADMIN_CONFIG;
  try {
    const raw = window.localStorage.getItem(ADMIN_STORAGE_KEY);
    if (!raw) return DEFAULT_ADMIN_CONFIG;
    const parsed = JSON.parse(raw) as Partial<AdminConfig>;
    return {
      ...DEFAULT_ADMIN_CONFIG,
      ...parsed,
    };
  } catch {
    return DEFAULT_ADMIN_CONFIG;
  }
}

export function saveAdminConfig(config: AdminConfig): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Ignore
  }
}
