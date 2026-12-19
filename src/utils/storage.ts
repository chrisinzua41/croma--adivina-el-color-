import type { AdminConfig, DiscoveredColor, PlayerStats } from '../types/game';

const STORAGE_KEY = 'croma_game_stats_v1';
const ADMIN_STORAGE_KEY = 'croma_admin_config_v1';
const MATCH_STORAGE_KEY = 'croma_active_match_v1';

export const OWNER_ADMIN_EMAIL = 'chrisinzua41@gmail.com';

const DEFAULT_STATS: PlayerStats = {
  gamesPlayed: 0,
  totalRounds: 0,
  correctRounds: 0,
  bestScore: 0,
  bestStreak: 0,
  bestMixerAccuracy: 0,
  soundEnabled: true,
  discoveredColors: [],
  pointsBalance: 0,
  adminUnlocked: false,
  freeHints: 0,
  streakShields: 0,
  liveDeltaUnlocked: false,
  skipIntro: false,
  topTimes: [],
  redeemedCodes: [],
  level: 1,
  xp: 0,
  eliminators: 0,
  xpBoostCharges: 0,
  pointBoostCharges: 0,
  vipUnlocked: false,
};

export const DEFAULT_ADMIN_CONFIG: AdminConfig = {
  roundsPerMatch: 10,
  survivalLives: 3,
  basePoints: 100,
  hintPenalty: 30,
  revealTargetCodeInPlay: false,
  adminUsers: [OWNER_ADMIN_EMAIL],
  announcementText: '',
  announcementEnabled: false,
  announcementTone: 'neutral',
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
      level: Math.max(1, Math.floor(Number(parsed.level) || 1)),
      xp: Math.max(0, Math.floor(Number(parsed.xp) || 0)),
      eliminators: Math.max(0, Math.floor(Number(parsed.eliminators) || 0)),
      xpBoostCharges: Math.max(
        0,
        Math.floor(Number(parsed.xpBoostCharges) || 0)
      ),
      pointBoostCharges: Math.max(
        0,
        Math.floor(Number(parsed.pointBoostCharges) || 0)
      ),
      vipUnlocked: Boolean(parsed.vipUnlocked),
      discoveredColors: Array.isArray(parsed.discoveredColors)
        ? parsed.discoveredColors
        : [],
      topTimes: Array.isArray(parsed.topTimes) ? parsed.topTimes : [],
      redeemedCodes: Array.isArray(parsed.redeemedCodes)
        ? parsed.redeemedCodes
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
    const rawUsers = Array.isArray(parsed.adminUsers) ? parsed.adminUsers : [];
    const adminUsers = rawUsers.some(
      (u) => u.trim().toLowerCase() === OWNER_ADMIN_EMAIL
    )
      ? rawUsers
      : [OWNER_ADMIN_EMAIL, ...rawUsers];

    return {
      ...DEFAULT_ADMIN_CONFIG,
      ...parsed,
      adminUsers,
      announcementText:
        typeof parsed.announcementText === 'string'
          ? parsed.announcementText
          : '',
      announcementEnabled: Boolean(parsed.announcementEnabled),
      announcementTone:
        parsed.announcementTone === 'highlight' ||
        parsed.announcementTone === 'alert'
          ? parsed.announcementTone
          : 'neutral',
    };
  } catch {
    return DEFAULT_ADMIN_CONFIG;
  }
}

export function isAuthorizedAdminEmail(
  email: string,
  adminUsers: string[]
): boolean {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return false;
  if (normalized === OWNER_ADMIN_EMAIL) return true;
  return adminUsers.some((u) => u.trim().toLowerCase() === normalized);
}

export function saveAdminConfig(config: AdminConfig): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Ignore
  }
}

export function loadActiveMatch(): import('../types/game').SavedMatchState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(MATCH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as import('../types/game').SavedMatchState;
    if (!parsed || !parsed.roundConfig || !parsed.roundConfig.target) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveActiveMatch(
  match: import('../types/game').SavedMatchState
): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(MATCH_STORAGE_KEY, JSON.stringify(match));
  } catch {
    // Ignore
  }
}

export function clearActiveMatch(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(MATCH_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

const REDEEM_CODES_STORAGE_KEY = 'croma_redeem_codes_v1';

export function normalizeRedeemCode(raw: string): string {
  return raw
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '')
    .slice(0, 32);
}

export function loadRedeemCodes(): import('../types/game').RedeemCode[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(REDEEM_CODES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? (parsed as import('../types/game').RedeemCode[])
      : [];
  } catch {
    return [];
  }
}

export function saveRedeemCodes(
  codes: import('../types/game').RedeemCode[]
): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      REDEEM_CODES_STORAGE_KEY,
      JSON.stringify(codes.slice(0, 100))
    );
  } catch {
    // Ignore
  }
}

const ADMIN_MODIFIERS_STORAGE_KEY = 'croma_admin_modifiers_v1';

export const DEFAULT_ADMIN_MODIFIERS: import('../types/game').AdminModifiers = {
  infiniteAmmo: false,
  godMode: false,
  espTargetHighlight: false,
  infiniteXp: false,
  freezeTimer: false,
  alwaysShowMemory: false,
  goldenFever: false,
  doubleStreakBonus: false,
  twoChoicesOnly: false,
  autoMagnetBonus: false,
  autoHintFree: false,
  tripleStreakStep: false,
  feverAlwaysOn: false,
  autoDoubleBet: false,
  xrayDeltaMeter: false,
  instantSpeedBonus: false,
  autoEliminateHalf: false,
  jackpotRounds: false,
  autoShieldFree: false,
  unlimitedSkips: false,
  mixerEasyTolerance: false,
  megaJackpot: false,
  zeroPenalty: false,
  ultraXp10: false,
  scoreMultiplier: 1,
};

export function loadAdminModifiers(): import('../types/game').AdminModifiers {
  if (typeof window === 'undefined') return DEFAULT_ADMIN_MODIFIERS;
  try {
    const raw = window.localStorage.getItem(ADMIN_MODIFIERS_STORAGE_KEY);
    if (!raw) return DEFAULT_ADMIN_MODIFIERS;
    const parsed = JSON.parse(
      raw
    ) as Partial<import('../types/game').AdminModifiers>;
    const mult = parsed.scoreMultiplier;
    return {
      infiniteAmmo: Boolean(parsed.infiniteAmmo),
      godMode: Boolean(parsed.godMode),
      espTargetHighlight: Boolean(parsed.espTargetHighlight),
      infiniteXp: Boolean(parsed.infiniteXp),
      freezeTimer: Boolean(parsed.freezeTimer),
      alwaysShowMemory: Boolean(parsed.alwaysShowMemory),
      goldenFever: Boolean(parsed.goldenFever),
      doubleStreakBonus: Boolean(parsed.doubleStreakBonus),
      twoChoicesOnly: Boolean(parsed.twoChoicesOnly),
      autoMagnetBonus: Boolean(parsed.autoMagnetBonus),
      autoHintFree: Boolean(parsed.autoHintFree),
      tripleStreakStep: Boolean(parsed.tripleStreakStep),
      feverAlwaysOn: Boolean(parsed.feverAlwaysOn),
      autoDoubleBet: Boolean(parsed.autoDoubleBet),
      xrayDeltaMeter: Boolean(parsed.xrayDeltaMeter),
      instantSpeedBonus: Boolean(parsed.instantSpeedBonus),
      autoEliminateHalf: Boolean(parsed.autoEliminateHalf),
      jackpotRounds: Boolean(parsed.jackpotRounds),
      autoShieldFree: Boolean(parsed.autoShieldFree),
      unlimitedSkips: Boolean(parsed.unlimitedSkips),
      mixerEasyTolerance: Boolean(parsed.mixerEasyTolerance),
      megaJackpot: Boolean(parsed.megaJackpot),
      zeroPenalty: Boolean(parsed.zeroPenalty),
      ultraXp10: Boolean(parsed.ultraXp10),
      scoreMultiplier:
        mult === 2 ||
        mult === 5 ||
        mult === 10 ||
        mult === 25 ||
        mult === 50 ||
        mult === 100
          ? mult
          : 1,
    };
  } catch {
    return DEFAULT_ADMIN_MODIFIERS;
  }
}

export function saveAdminModifiers(
  mods: import('../types/game').AdminModifiers
): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      ADMIN_MODIFIERS_STORAGE_KEY,
      JSON.stringify(mods)
    );
  } catch {
    // Ignore
  }
}

const SHOP_PERKS_STORAGE_KEY = 'croma_shop_perks_v1';

export const DEFAULT_SHOP_PERKS: import('../types/game').ShopPerksState = {
  goldenAmulet: false,
  hueRadar: false,
  blitzPlusOneSec: false,
  xpMagnet: false,
  secondChancePerk: false,
  speedDemonPerk: false,
  unlockedThemes: ['christmas', 'studio'],
  activeTheme: 'christmas',
  lastDailyGiftDate: '',
  lastWheelSpinDate: '',
  lastScratchDate: '',
  cratesOpened: 0,
};

export function loadShopPerks(): import('../types/game').ShopPerksState {
  if (typeof window === 'undefined') return DEFAULT_SHOP_PERKS;
  try {
    const raw = window.localStorage.getItem(SHOP_PERKS_STORAGE_KEY);
    if (!raw) return DEFAULT_SHOP_PERKS;
    const parsed = JSON.parse(
      raw
    ) as Partial<import('../types/game').ShopPerksState>;
    const unlocked: import('../types/game').ArenaThemeId[] = Array.isArray(
      parsed.unlockedThemes
    )
      ? Array.from(new Set(['christmas', 'studio', ...parsed.unlockedThemes]))
      : ['christmas', 'studio'];
    const active =
      parsed.activeTheme && unlocked.includes(parsed.activeTheme)
        ? parsed.activeTheme
        : 'christmas';
    return {
      goldenAmulet: Boolean(parsed.goldenAmulet),
      hueRadar: Boolean(parsed.hueRadar),
      blitzPlusOneSec: Boolean(parsed.blitzPlusOneSec),
      xpMagnet: Boolean(parsed.xpMagnet),
      secondChancePerk: Boolean(parsed.secondChancePerk),
      speedDemonPerk: Boolean(parsed.speedDemonPerk),
      unlockedThemes: unlocked,
      activeTheme: active,
      lastDailyGiftDate:
        typeof parsed.lastDailyGiftDate === 'string'
          ? parsed.lastDailyGiftDate
          : '',
      lastWheelSpinDate:
        typeof parsed.lastWheelSpinDate === 'string'
          ? parsed.lastWheelSpinDate
          : '',
      lastScratchDate:
        typeof parsed.lastScratchDate === 'string'
          ? parsed.lastScratchDate
          : '',
      cratesOpened: Math.max(0, Math.floor(Number(parsed.cratesOpened) || 0)),
    };
  } catch {
    return DEFAULT_SHOP_PERKS;
  }
}

export function saveShopPerks(
  perks: import('../types/game').ShopPerksState
): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SHOP_PERKS_STORAGE_KEY, JSON.stringify(perks));
  } catch {
    // Ignore
  }
}

const DAILY_QUESTS_STORAGE_KEY = 'croma_daily_quests_v1';

export function getTodayDateKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
    2,
    '0'
  )}-${String(now.getDate()).padStart(2, '0')}`;
}

export function loadDailyQuests(): import('../types/game').DailyQuestsState {
  const today = getTodayDateKey();
  const empty: import('../types/game').DailyQuestsState = {
    dateKey: today,
    roundsWonToday: 0,
    matchesCompletedToday: 0,
    minigamePointsToday: 0,
    claimedIds: [],
  };
  if (typeof window === 'undefined') return empty;
  try {
    const raw = window.localStorage.getItem(DAILY_QUESTS_STORAGE_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(
      raw
    ) as Partial<import('../types/game').DailyQuestsState>;
    if (parsed.dateKey !== today) return empty;
    return {
      dateKey: today,
      roundsWonToday: Math.max(0, Math.floor(Number(parsed.roundsWonToday) || 0)),
      matchesCompletedToday: Math.max(
        0,
        Math.floor(Number(parsed.matchesCompletedToday) || 0)
      ),
      minigamePointsToday: Math.max(
        0,
        Math.floor(Number(parsed.minigamePointsToday) || 0)
      ),
      claimedIds: Array.isArray(parsed.claimedIds) ? parsed.claimedIds : [],
    };
  } catch {
    return empty;
  }
}

export function saveDailyQuests(
  quests: import('../types/game').DailyQuestsState
): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      DAILY_QUESTS_STORAGE_KEY,
      JSON.stringify(quests)
    );
  } catch {
    // Ignore
  }
}
