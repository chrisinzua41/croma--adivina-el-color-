import type { User } from 'firebase/auth';
import { AlertTriangle, Ban, Lock } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { AccountStatsModal } from './components/AccountStatsModal';
import { AdminView, type AdminItemGrantPatch } from './components/AdminView';
import { AnnouncementBanner } from './components/AnnouncementBanner';
import {
  ALL_VALID_DIFFICULTIES,
  ALL_VALID_FORMATS,
  ALL_VALID_MATCH_TYPES,
  ALL_VALID_MODES,
  ALL_VALID_THEMES,
  COMMAND_SPECS,
  CommandBar,
  RIVAL_MODIFIER_KEYS,
  type CommandResult,
} from './components/CommandBar';
import { CrateOpenModal, type CrateOpenResult } from './components/CrateOpenModal';
import { FriendRequestModal } from './components/FriendRequestModal';
import { GameArena } from './components/GameArena';
import { GameOverView } from './components/GameOverView';
import { GiftRevealModal } from './components/GiftRevealModal';
import { GoogleGLogo } from './components/GoogleGLogo';
import { HolidayOverlay } from './components/HolidayOverlay';
import { IntroView } from './components/IntroView';
import { MiniGamesView } from './components/MiniGamesView';
import { OfflineBanner } from './components/OfflineBanner';
import { PlayerListModal } from './components/PlayerListModal';
import { RulesView } from './components/RulesView';
import { SocialView } from './components/SocialView';
import {
  ShopGiftModal,
  type AcceptedFriendSummary,
} from './components/ShopGiftModal';
import {
  ADMIN_PANEL_PRICE,
  ARENA_THEMES,
  ShopView,
  type ShopItemId,
} from './components/ShopView';
import type { GiftableShopItem } from './utils/shopGifts';
import { StatsArchiveView } from './components/StatsArchiveView';
import { StudioStatusBar } from './components/StudioStatusBar';
import {
  TitleMenu,
  type ColorWheelPrize,
  type ScratchPrize,
} from './components/TitleMenu';
import { TopBar } from './components/TopBar';
import { TopLeaderboardView } from './components/TopLeaderboardView';
import { VideoIntroSplash } from './components/VideoIntroSplash';
import {
  banPlayerInCloud,
  claimFriendGiftInCloud,
  claimPlayerGiftInCloud,
  deleteBanInCloud,
  deleteFriendRequestInCloud,
  deletePlayerGiftInCloud,
  deleteRedeemCodeFromCloud,
  deleteWarningInCloud,
  getRedeemCodeFromCloud,
  incrementRedeemCodeUsesInCloud,
  listOwnerBansFromCloud,
  listOwnerGiftsFromCloud,
  listOwnerWarningsFromCloud,
  listPublicPlayersFromCloud,
  listRedeemCodesFromCloud,
  listRegisteredPlayersFromCloud,
  loadGlobalConfigFromCloud,
  loadUserProgressFromCloud,
  grantVerificationInCloud,
  revokeVerificationInCloud,
  respondFriendRequestInCloud,
  saveGlobalConfigToCloud,
  saveRedeemCodeToCloud,
  saveUserProgressToCloud,
  sendChatMessageInCloud,
  sendFriendGiftInCloud,
  sendFriendRequestInCloud,
  sendPlayerGiftInCloud,
  signInWithGoogle,
  signOutGoogle,
  subscribeChatMessagesInCloud,
  subscribeFriendRequestsInCloud,
  subscribeIncomingFriendGiftsInCloud,
  subscribeToAuth,
  subscribeUserGiftsInCloud,
  subscribeUserModerationStatusInCloud,
  subscribeVerifiedPlayersInCloud,
  syncPlayerDirectoryToCloud,
  syncPublicPlayerToCloud,
  toggleBanStatusInCloud,
  toggleWarningStatusInCloud,
  warnPlayerInCloud,
} from './firebase';
import type {
  ActiveBanStatus,
  ActivePlayerGift,
  ActiveWarningStatus,
  AdminConfig,
  AdminModifiers,
  ArenaThemeId,
  BannedPlayerEntry,
  ChatMessage,
  ColorFormat,
  ColorSpecimen,
  DailyQuestsState,
  Difficulty,
  FriendGift,
  FriendRequest,
  GameMode,
  GameScreen,
  GiftPayload,
  MatchType,
  PlayerGiftEntry,
  PlayerStats,
  PublicPlayerProfile,
  RGB,
  RedeemCode,
  RegisteredPlayerEntry,
  RoundConfig,
  RoundResult,
  ScoreMultiplier,
  ShopPerksState,
  SocialTab,
  TimeLeaderboardEntry,
  TopLeaderboardEntry,
  VerificationBadgeStyle,
  VerifiedPlayerEntry,
  WarnedPlayerEntry,
} from './types/game';
import {
  DEFAULT_ADMIN_CONFIG,
  DEFAULT_ADMIN_MODIFIERS,
  OWNER_ADMIN_EMAIL,
  addDiscoveredColor,
  clearActiveMatch,
  clearStats,
  getTodayDateKey,
  isAuthorizedAdminEmail,
  loadActiveMatch,
  loadAdminConfig,
  loadAdminModifiers,
  loadDailyQuests,
  loadRedeemCodes,
  loadShopPerks,
  loadStats,
  normalizeRedeemCode,
  saveActiveMatch,
  saveAdminConfig,
  saveAdminModifiers,
  saveDailyQuests,
  saveRedeemCodes,
  saveShopPerks,
  saveStats,
} from './utils/storage';
import { getUnlockedAchievements } from './utils/achievements';
import {
  formatColorCode,
  generateRound,
  getSpanishColorName,
  hslToRgb,
  rgbToHex,
  rgbToHsl,
} from './utils/colorEngine';
import { addXpToStats, grantLevelsToStats } from './utils/level';
import {
  formatShortAmount,
  parseFlexibleAmount,
  safeAddAmount,
} from './utils/amount';
import {
  DEFAULT_VERIFICATION_STYLE,
  findVerifiedPlayer,
  normalizeVerificationLabel,
  parseVerificationStyle,
} from './utils/verification';
import {
  playComboFeverSound,
  playCorrectSound,
  playHintSound,
  playVictorySound,
  playWrongSound,
} from './utils/sound';

export default function App() {
  const [stats, setStats] = useState<PlayerStats>(() => loadStats());
  const [adminConfig, setAdminConfig] = useState<AdminConfig>(() =>
    loadAdminConfig()
  );
  const [adminModifiers, setAdminModifiers] = useState<AdminModifiers>(() =>
    loadAdminModifiers()
  );
  const [redeemCodes, setRedeemCodes] = useState<RedeemCode[]>(() =>
    loadRedeemCodes()
  );
  const [shopPerks, setShopPerks] = useState<ShopPerksState>(() =>
    loadShopPerks()
  );
  const [dailyQuests, setDailyQuests] = useState<DailyQuestsState>(() =>
    loadDailyQuests()
  );
  const [lastCrateReward, setLastCrateReward] = useState<string | null>(null);
  const [activeCrateResult, setActiveCrateResult] =
    useState<CrateOpenResult | null>(null);
  const [initialSavedMatch] = useState(() => loadActiveMatch());
  const [hasAdminInvite] = useState(() => {
    if (typeof window !== 'undefined') {
      return new URLSearchParams(window.location.search).get('admin') === '1';
    }
    return false;
  });
  const [isDevWorkspace] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.location.hostname.startsWith('ais-dev-');
    }
    return false;
  });
  const [adminEmailInput, setAdminEmailInput] = useState('');
  const [adminVerifyError, setAdminVerifyError] = useState<string | null>(null);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const cloudDocExistsRef = useRef(false);
  const syncedUidRef = useRef<string | null>(null);
  const lastSyncedJsonRef = useRef('');
  const statsRef = useRef(stats);
  statsRef.current = stats;

  const [showVideoIntro, setShowVideoIntro] = useState(() => !hasAdminInvite);
  const [snowEnabled, setSnowEnabled] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem('croma_christmas_snow_v1');
      return saved === null ? true : saved === '1';
    } catch {
      return true;
    }
  });
  const handleToggleSnow = () => {
    setSnowEnabled((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem('croma_christmas_snow_v1', next ? '1' : '0');
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };
  const [customTopEntries, setCustomTopEntries] = useState<
    TopLeaderboardEntry[]
  >(() => {
    try {
      const raw = window.localStorage.getItem('croma_top_leaderboard_v1');
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const saveCustomTopEntries = (next: TopLeaderboardEntry[]) => {
    setCustomTopEntries(next);
    try {
      window.localStorage.setItem(
        'croma_top_leaderboard_v1',
        JSON.stringify(next)
      );
    } catch {
      // Ignore storage errors
    }
  };
  const handleAddTopEntry = (name: string, scoreValue: number, note?: string) => {
    const cleanedName = name.trim();
    const safeScore = Math.max(0, Math.round(scoreValue));
    const entry: TopLeaderboardEntry = {
      id: `top-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: cleanedName,
      score: safeScore,
      note: note?.trim() || undefined,
      source: 'manual',
      addedAt: new Date().toISOString(),
    };
    const filtered = customTopEntries.filter(
      (item) => item.name.toLowerCase() !== cleanedName.toLowerCase()
    );
    const next = [...filtered, entry].sort((a, b) => b.score - a.score);
    saveCustomTopEntries(next);
  };
  const handleRemoveTopEntry = (id: string) => {
    const next = customTopEntries.filter((item) => item.id !== id);
    saveCustomTopEntries(next);
  };
  const [welcomeBonusClaimed, setWelcomeBonusClaimed] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem('croma_welcome_bonus_v1') === '1';
    } catch {
      return false;
    }
  });
  const [screen, setScreen] = useState<GameScreen>(() => {
    if (hasAdminInvite) return 'ADMIN';
    if (!stats.skipIntro) return 'INTRO';
    if (initialSavedMatch) return 'PLAYING';
    return 'TITLE_MENU';
  });
  const lastScreenBeforeAdminRef = useRef<GameScreen>('TITLE_MENU');

  // Match configuration
  const [mode, setMode] = useState<GameMode>(
    () => initialSavedMatch?.mode ?? 'classic'
  );
  const [difficulty, setDifficulty] = useState<Difficulty>(
    () => initialSavedMatch?.difficulty ?? 'normal'
  );
  const [format, setFormat] = useState<ColorFormat>(
    () => initialSavedMatch?.format ?? 'hex'
  );
  const [matchType, setMatchType] = useState<MatchType>(
    () => initialSavedMatch?.matchType ?? 'rounds10'
  );

  // Active match state
  const [matchActive, setMatchActive] = useState(() =>
    Boolean(initialSavedMatch)
  );
  const [roundNumber, setRoundNumber] = useState(
    () => initialSavedMatch?.roundNumber ?? 1
  );
  const [lives, setLives] = useState(
    () => initialSavedMatch?.lives ?? adminConfig.survivalLives
  );
  const [score, setScore] = useState(() => initialSavedMatch?.score ?? 0);
  const [streak, setStreak] = useState(() => initialSavedMatch?.streak ?? 0);
  const [bestStreakInMatch, setBestStreakInMatch] = useState(
    () => initialSavedMatch?.bestStreakInMatch ?? 0
  );
  const [matchElapsedMs, setMatchElapsedMs] = useState(
    () => initialSavedMatch?.elapsedMs ?? 0
  );
  const [blitzRemainingMs, setBlitzRemainingMs] = useState(
    () => initialSavedMatch?.blitzRemainingMs ?? 60000
  );
  const [isDailyChallenge, setIsDailyChallenge] = useState(false);
  const [freeSkipsLeft, setFreeSkipsLeft] = useState(1);
  const [roundConfig, setRoundConfig] = useState<RoundConfig>(
    () =>
      initialSavedMatch?.roundConfig ??
      generateRound('normal', 'hex', undefined, initialSavedMatch?.mode ?? 'classic')
  );
  const [lastResult, setLastResult] = useState<RoundResult | null>(
    () => initialSavedMatch?.lastResult ?? null
  );
  const [history, setHistory] = useState<RoundResult[]>(
    () => initialSavedMatch?.history ?? []
  );
  const [isNewRecord, setIsNewRecord] = useState(false);
  const [lastMatchDurationMs, setLastMatchDurationMs] = useState(0);
  const [lastTimeBonus, setLastTimeBonus] = useState(0);
  const [lastPreviousMaxTimeMs, setLastPreviousMaxTimeMs] = useState(0);
  const [lastTimeEntryId, setLastTimeEntryId] = useState<string | null>(null);
  const [announcementDismissed, setAnnouncementDismissed] = useState(false);
  const [showAccountModal, setShowAccountModal] = useState(false);
  const [achievementBanner, setAchievementBanner] = useState<string | null>(
    null
  );
  const unlockedAchievementIdsRef = useRef<Set<string>>(
    new Set(getUnlockedAchievements(stats).map((a) => a.id))
  );
  const [bannedPlayers, setBannedPlayers] = useState<BannedPlayerEntry[]>([]);
  const [activeBanStatus, setActiveBanStatus] = useState<ActiveBanStatus>({
    banned: false,
    reason: '',
  });
  const [warnedPlayers, setWarnedPlayers] = useState<WarnedPlayerEntry[]>([]);
  const [giftedPlayers, setGiftedPlayers] = useState<PlayerGiftEntry[]>([]);
  const [displayedGift, setDisplayedGift] = useState<ActivePlayerGift | null>(
    null
  );
  const claimedGiftKeysRef = useRef<Set<string>>(new Set());
  const [registeredPlayers, setRegisteredPlayers] = useState<
    RegisteredPlayerEntry[]
  >([]);
  const [playersLoading, setPlayersLoading] = useState(false);
  const [showPlayersModal, setShowPlayersModal] = useState(false);
  const [activeWarningStatus, setActiveWarningStatus] =
    useState<ActiveWarningStatus>({
      warned: false,
      message: '',
      warningCount: 0,
    });
  const [warningModalDismissed, setWarningModalDismissed] = useState(false);
  const [socialTab, setSocialTab] = useState<SocialTab>('chat');
  const [publicPlayers, setPublicPlayers] = useState<PublicPlayerProfile[]>([]);
  const [publicPlayersLoading, setPublicPlayersLoading] = useState(false);
  const [friendRequests, setFriendRequests] = useState<FriendRequest[]>([]);
  const [verifiedPlayers, setVerifiedPlayers] = useState<VerifiedPlayerEntry[]>([]);
  const [dismissedFriendRequestIds, setDismissedFriendRequestIds] = useState<
    string[]
  >([]);
  const [activeChatRoomId, setActiveChatRoomId] = useState<string>('global');
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [gamePaused, setGamePaused] = useState(false);
  const [showShopGiftModal, setShowShopGiftModal] = useState(false);
  const [shopGiftInitialItemId, setShopGiftInitialItemId] = useState<
    string | null
  >(null);
  const [incomingFriendGifts, setIncomingFriendGifts] = useState<FriendGift[]>(
    []
  );
  const claimedFriendGiftIdsRef = useRef<Set<string>>(new Set());

  const hasActiveMatch = matchActive && screen !== 'GAME_OVER';
  const resolvedAuthEmail = (
    authUser?.email ||
    authUser?.providerData?.find((p) => Boolean(p.email))?.email ||
    ''
  )
    .trim()
    .toLowerCase();
  const hasGoogleProvider = Boolean(
    authUser?.providerData?.some((p) => p.providerId === 'google.com')
  );
  const isVerifiedAuthEmail = Boolean(
    authUser && (authUser.emailVerified || hasGoogleProvider)
  );
  const isSupremeOwner = Boolean(
    isVerifiedAuthEmail && resolvedAuthEmail === OWNER_ADMIN_EMAIL
  );
  const isSignedInAdmin = Boolean(
    isVerifiedAuthEmail &&
      isAuthorizedAdminEmail(resolvedAuthEmail, adminConfig.adminUsers)
  );
  const hasFreeAdminAccess =
    stats.adminUnlocked || hasAdminInvite || isDevWorkspace || isSignedInAdmin;
  const activeModifiers: AdminModifiers = hasFreeAdminAccess
    ? adminModifiers
    : DEFAULT_ADMIN_MODIFIERS;

  // Subscribe to Firebase Auth state
  useEffect(() => {
    const unsubscribe = subscribeToAuth((user) => {
      setAuthUser(user);
      setAuthReady(true);
      if (!user) {
        syncedUidRef.current = null;
        cloudDocExistsRef.current = false;
        lastSyncedJsonRef.current = '';
        setBannedPlayers([]);
        setActiveBanStatus({ banned: false, reason: '' });
        setWarnedPlayers([]);
        setGiftedPlayers([]);
        setDisplayedGift(null);
        claimedGiftKeysRef.current.clear();
        setRegisteredPlayers([]);
        setPlayersLoading(false);
        setShowPlayersModal(false);
        setActiveWarningStatus({
          warned: false,
          message: '',
          warningCount: 0,
        });
        setWarningModalDismissed(false);
        setPublicPlayers([]);
        setPublicPlayersLoading(false);
        setFriendRequests([]);
        setVerifiedPlayers([]);
        setDismissedFriendRequestIds([]);
        setActiveChatRoomId('global');
        setChatMessages([]);
      }
    });
    return unsubscribe;
  }, []);

  // Live real-time listener for ban and warning status on the signed-in account
  useEffect(() => {
    if (!authReady || !authUser) return;
    const unsubscribe = subscribeUserModerationStatusInCloud(authUser, {
      onBanChange: (banStatus) => {
        setActiveBanStatus(banStatus);
      },
      onWarningChange: (warningStatus) => {
        setActiveWarningStatus((prev) => {
          if (
            warningStatus.warned &&
            (warningStatus.warningCount !== prev.warningCount ||
              warningStatus.message !== prev.message ||
              !prev.warned)
          ) {
            setWarningModalDismissed(false);
          }
          return warningStatus;
        });
      },
    });
    return unsubscribe;
  }, [authReady, authUser]);

  // Live real-time listener for owner gifts sent via AddGift
  useEffect(() => {
    if (!authReady || !authUser) return;
    const unsubscribe = subscribeUserGiftsInCloud(authUser, (gift) => {
      if (!gift || !gift.hasGift) return;
      const giftKey = `${gift.giftBoxId}:${gift.giftSeq}`;
      if (claimedGiftKeysRef.current.has(giftKey)) return;
      setDisplayedGift((prev) => {
        if (prev && `${prev.giftBoxId}:${prev.giftSeq}` === giftKey) {
          return prev;
        }
        return gift;
      });
    });
    return unsubscribe;
  }, [authReady, authUser]);

  // Live real-time listener for incoming/outgoing friend requests and accepted friendships
  useEffect(() => {
    if (!authReady || !authUser) {
      setFriendRequests([]);
      return;
    }
    return subscribeFriendRequestsInCloud(authUser.uid, (list) => {
      setFriendRequests(list);
    });
  }, [authReady, authUser]);

  // Live real-time listener for custom verification badges
  useEffect(() => {
    if (!authReady || !authUser) {
      setVerifiedPlayers([]);
      return;
    }
    return subscribeVerifiedPlayersInCloud((list) => {
      setVerifiedPlayers(list);
    });
  }, [authReady, authUser]);

  // Live real-time listener for incoming pending friend gifts
  useEffect(() => {
    if (!authReady || !authUser) {
      setIncomingFriendGifts([]);
      return;
    }
    return subscribeIncomingFriendGiftsInCloud(authUser.uid, (list) => {
      setIncomingFriendGifts(
        list.filter((g) => !claimedFriendGiftIdsRef.current.has(g.giftId))
      );
    });
  }, [authReady, authUser]);

  // Auto-clear pause whenever leaving PLAYING screen
  useEffect(() => {
    if (screen !== 'PLAYING' && gamePaused) {
      setGamePaused(false);
    }
  }, [screen, gamePaused]);

  // Live real-time listener for the active chat room ('global' or friend DM room)
  useEffect(() => {
    if (!authReady || !authUser || screen !== 'SOCIAL' || socialTab !== 'chat') {
      return;
    }
    setChatMessages([]);
    return subscribeChatMessagesInCloud(activeChatRoomId, (msgs) => {
      setChatMessages(msgs);
    });
  }, [authReady, authUser, screen, socialTab, activeChatRoomId]);

  // Load owner-only ban, warning, gift, and player directories when supreme owner is signed in
  useEffect(() => {
    if (!authReady || !isSupremeOwner) {
      setBannedPlayers([]);
      setWarnedPlayers([]);
      setGiftedPlayers([]);
      setRegisteredPlayers([]);
      setPlayersLoading(false);
      return;
    }
    let active = true;
    setPlayersLoading(true);
    Promise.all([
      listOwnerBansFromCloud(),
      listOwnerWarningsFromCloud(),
      listOwnerGiftsFromCloud(),
      listRegisteredPlayersFromCloud(),
    ])
      .then(([banEntries, warningEntries, giftEntries, playerEntries]) => {
        if (!active) return;
        setBannedPlayers(banEntries);
        setWarnedPlayers(warningEntries);
        setGiftedPlayers(giftEntries);
        setRegisteredPlayers(playerEntries);
      })
      .catch(() => {
        // Ignore offline errors
      })
      .finally(() => {
        if (active) {
          setPlayersLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [authReady, isSupremeOwner]);

  // Load global config on startup if available
  useEffect(() => {
    let active = true;
    loadGlobalConfigFromCloud()
      .then((cloudConfig) => {
        if (!active || !cloudConfig) return;
        setAdminConfig((prev) => {
          const next: AdminConfig = {
            ...prev,
            ...cloudConfig,
            adminUsers: Array.isArray(cloudConfig.adminUsers)
              ? cloudConfig.adminUsers
              : prev.adminUsers,
          };
          saveAdminConfig(next);
          return next;
        });
      })
      .catch(() => {
        // Offline or non-fatal config read fallback to localStorage
      });
    return () => {
      active = false;
    };
  }, []);

  // Load admin redeem codes from Firestore when signed in as verified admin
  useEffect(() => {
    if (!authReady || !isSignedInAdmin) return;
    let active = true;
    listRedeemCodesFromCloud()
      .then((cloudCodes) => {
        if (!active) return;
        setRedeemCodes((prev) => {
          const byCode = new Map<string, RedeemCode>();
          for (const item of prev) byCode.set(item.code, item);
          for (const item of cloudCodes) byCode.set(item.code, item);
          const merged = Array.from(byCode.values());
          saveRedeemCodes(merged);
          return merged;
        });
      })
      .catch(() => {
        // Fallback to localStorage redeem codes if offline
      });
    return () => {
      active = false;
    };
  }, [authReady, isSignedInAdmin]);

  // Initial sync of signed-in player's cloud progress
  useEffect(() => {
    if (!authReady || !authUser) return;
    if (syncedUidRef.current === authUser.uid) return;
    syncedUidRef.current = authUser.uid;
    let cancelled = false;

    const syncInitial = async () => {
      try {
        const cloud = await loadUserProgressFromCloud(authUser.uid);
        if (cancelled) return;

        if (!cloud) {
          cloudDocExistsRef.current = false;
          await saveUserProgressToCloud(authUser.uid, statsRef.current, true);
          void syncPlayerDirectoryToCloud(authUser, statsRef.current).catch(
            () => {}
          );
          void syncPublicPlayerToCloud(authUser, statsRef.current).catch(
            () => {}
          );
          if (!cancelled) {
            cloudDocExistsRef.current = true;
            lastSyncedJsonRef.current = JSON.stringify(statsRef.current);
          }
          return;
        }

        cloudDocExistsRef.current = true;
        const local = statsRef.current;

        const mergedColorsMap = new Map<string, (typeof local.discoveredColors)[number]>();
        for (const item of [
          ...(Array.isArray(cloud.discoveredColors) ? cloud.discoveredColors : []),
          ...local.discoveredColors,
        ]) {
          if (item?.hex && !mergedColorsMap.has(item.hex)) {
            mergedColorsMap.set(item.hex, item);
          }
        }

        const mergedTimesMap = new Map<string, TimeLeaderboardEntry>();
        for (const t of [
          ...(Array.isArray(cloud.topTimes) ? cloud.topTimes : []),
          ...local.topTimes,
        ]) {
          if (t?.id && !mergedTimesMap.has(t.id)) {
            mergedTimesMap.set(t.id, t);
          }
        }

        const cloudLevel = cloud.level ?? 1;
        const resolvedLevel = Math.max(local.level, cloudLevel);
        const resolvedXp =
          cloudLevel > local.level
            ? cloud.xp ?? 0
            : cloudLevel === local.level
            ? Math.max(local.xp, cloud.xp ?? 0)
            : local.xp;

        const merged: PlayerStats = {
          ...local,
          gamesPlayed: Math.max(local.gamesPlayed, cloud.gamesPlayed ?? 0),
          totalRounds: Math.max(local.totalRounds, cloud.totalRounds ?? 0),
          correctRounds: Math.max(local.correctRounds, cloud.correctRounds ?? 0),
          bestScore: Math.max(local.bestScore, cloud.bestScore ?? 0),
          bestStreak: Math.max(local.bestStreak, cloud.bestStreak ?? 0),
          bestMixerAccuracy: Math.max(
            local.bestMixerAccuracy,
            cloud.bestMixerAccuracy ?? 0
          ),
          level: resolvedLevel,
          xp: resolvedXp,
          soundEnabled: cloud.soundEnabled ?? local.soundEnabled,
          pointsBalance: Math.max(local.pointsBalance, cloud.pointsBalance ?? 0),
          adminUnlocked: Boolean(local.adminUnlocked || cloud.adminUnlocked),
          freeHints: Math.max(local.freeHints, cloud.freeHints ?? 0),
          streakShields: Math.max(
            local.streakShields,
            cloud.streakShields ?? 0
          ),
          eliminators: Math.max(local.eliminators, cloud.eliminators ?? 0),
          xpBoostCharges: Math.max(
            local.xpBoostCharges,
            cloud.xpBoostCharges ?? 0
          ),
          pointBoostCharges: Math.max(
            local.pointBoostCharges,
            cloud.pointBoostCharges ?? 0
          ),
          liveDeltaUnlocked: Boolean(
            local.liveDeltaUnlocked || cloud.liveDeltaUnlocked
          ),
          vipUnlocked: Boolean(local.vipUnlocked || cloud.vipUnlocked),
          skipIntro: Boolean(cloud.skipIntro ?? local.skipIntro),
          discoveredColors: Array.from(mergedColorsMap.values()).slice(0, 36),
          topTimes: Array.from(mergedTimesMap.values())
            .sort((a, b) => b.durationMs - a.durationMs)
            .slice(0, 10),
          redeemedCodes: Array.from(
            new Set([
              ...(Array.isArray(cloud.redeemedCodes) ? cloud.redeemedCodes : []),
              ...(Array.isArray(local.redeemedCodes) ? local.redeemedCodes : []),
            ])
          ).slice(0, 50),
        };

        saveStats(merged);
        setStats(merged);
        lastSyncedJsonRef.current = '';
        void syncPlayerDirectoryToCloud(authUser, merged).catch(() => {});
        void syncPublicPlayerToCloud(authUser, merged).catch(() => {});
      } catch (err) {
        console.error('Error syncing cloud profile:', err);
      }
    };

    void syncInitial();
    return () => {
      cancelled = true;
    };
  }, [authReady, authUser]);

  // Debounced cloud write when local stats change for an authenticated user
  useEffect(() => {
    if (!authReady || !authUser) return;
    if (syncedUidRef.current !== authUser.uid) return;
    const serialized = JSON.stringify(stats);
    if (serialized === lastSyncedJsonRef.current) return;

    const timer = window.setTimeout(() => {
      void saveUserProgressToCloud(
        authUser.uid,
        stats,
        !cloudDocExistsRef.current
      )
        .then(() => {
          cloudDocExistsRef.current = true;
          lastSyncedJsonRef.current = serialized;
          void syncPlayerDirectoryToCloud(authUser, stats).catch(() => {});
          void syncPublicPlayerToCloud(authUser, stats).catch(() => {});
        })
        .catch((err) => {
          console.error('Failed to persist stats to Firestore:', err);
        });
    }, 1200);

    return () => window.clearTimeout(timer);
  }, [stats, authReady, authUser]);

  // Detect newly unlocked achievements and display non-blocking banner
  useEffect(() => {
    const currentUnlocked = getUnlockedAchievements(stats);
    const newlyUnlocked = currentUnlocked.filter(
      (a) => !unlockedAchievementIdsRef.current.has(a.id)
    );
    for (const a of currentUnlocked) {
      unlockedAchievementIdsRef.current.add(a.id);
    }
    if (newlyUnlocked.length > 0 && stats.gamesPlayed + stats.totalRounds > 0) {
      const title = newlyUnlocked[0].title;
      setAchievementBanner(`Logro desbloqueado: ${title}`);
      const timer = window.setTimeout(() => {
        setAchievementBanner((prev) =>
          prev === `Logro desbloqueado: ${title}` ? null : prev
        );
      }, 4000);
      return () => window.clearTimeout(timer);
    }
  }, [stats]);

  useEffect(() => {
    if (!matchActive || screen !== 'PLAYING' || activeBanStatus.banned || gamePaused) return;
    let lastTick = Date.now();
    const interval = window.setInterval(() => {
      const now = Date.now();
      const delta = now - lastTick;
      lastTick = now;
      if (delta > 0 && delta < 5000) {
        setMatchElapsedMs((prev) => prev + delta);
        if ((matchType === 'blitz' || matchType === 'lightning') && !activeModifiers.freezeTimer) {
          setBlitzRemainingMs((prev) => Math.max(0, prev - delta));
        }
      }
    }, 250);
    return () => window.clearInterval(interval);
  }, [matchActive, screen, matchType, activeModifiers.freezeTimer, activeBanStatus.banned, gamePaused]);

  // Auto-finish blitz / lightning match when countdown hits 0
  useEffect(() => {
    if (
      matchActive &&
      screen === 'PLAYING' &&
      !activeBanStatus.banned &&
      !gamePaused &&
      (matchType === 'blitz' || matchType === 'lightning') &&
      !activeModifiers.freezeTimer &&
      blitzRemainingMs <= 0 &&
      lastResult === null
    ) {
      finalizeMatch(score, bestStreakInMatch);
    }
  });

  useEffect(() => {
    if (!matchActive) return;
    saveActiveMatch({
      mode,
      difficulty,
      format,
      matchType,
      roundNumber,
      lives,
      score,
      streak,
      bestStreakInMatch,
      elapsedMs: matchElapsedMs,
      blitzRemainingMs,
      roundConfig,
      lastResult,
      history,
    });
  }, [
    matchActive,
    mode,
    difficulty,
    format,
    matchType,
    roundNumber,
    lives,
    score,
    streak,
    bestStreakInMatch,
    matchElapsedMs,
    blitzRemainingMs,
    roundConfig,
    lastResult,
    history,
  ]);

  const handleSignInWithGoogle = async () => {
    setAuthBusy(true);
    setAuthNotice(null);
    try {
      const user = await signInWithGoogle();
      if (user) {
        setAuthNotice(null);
      }
    } catch (error) {
      console.error('Google Sign-In failed:', error);
      setAuthNotice(
        'No se pudo iniciar sesión con Google. Verifica que las ventanas emergentes estén permitidas.'
      );
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    setAuthBusy(true);
    try {
      await signOutGoogle();
    } finally {
      setAuthBusy(false);
    }
  };

  const updateAndPersistStats = (updater: (prev: PlayerStats) => PlayerStats) => {
    setStats((prev) => {
      const next = updater(prev);
      saveStats(next);
      return next;
    });
  };

  const updateAndPersistShopPerks = (
    updater: (prev: ShopPerksState) => ShopPerksState
  ) => {
    setShopPerks((prev) => {
      const next = updater(prev);
      saveShopPerks(next);
      return next;
    });
  };

  const updateAndPersistDailyQuests = (
    updater: (prev: DailyQuestsState) => DailyQuestsState
  ) => {
    setDailyQuests((prev) => {
      const today = getTodayDateKey();
      const base: DailyQuestsState =
        prev.dateKey === today
          ? prev
          : {
              dateKey: today,
              roundsWonToday: 0,
              matchesCompletedToday: 0,
              minigamePointsToday: 0,
              claimedIds: [],
            };
      const next = updater(base);
      saveDailyQuests(next);
      return next;
    });
  };

  const handleUpdateAdminConfig = (next: AdminConfig) => {
    if (
      next.announcementText !== adminConfig.announcementText ||
      next.announcementEnabled !== adminConfig.announcementEnabled ||
      next.announcementTone !== adminConfig.announcementTone
    ) {
      setAnnouncementDismissed(false);
    }
    setAdminConfig(next);
    saveAdminConfig(next);
    if (isSignedInAdmin) {
      void saveGlobalConfigToCloud(next).catch((err) => {
        console.error('Failed to sync global config:', err);
      });
    }
  };

  const handleResetAdminConfig = () => {
    setAdminConfig(DEFAULT_ADMIN_CONFIG);
    saveAdminConfig(DEFAULT_ADMIN_CONFIG);
    if (isSignedInAdmin) {
      void saveGlobalConfigToCloud(DEFAULT_ADMIN_CONFIG).catch((err) => {
        console.error('Failed to reset global config:', err);
      });
    }
  };

  const handleCreateRedeemCode = async (
    item: RedeemCode
  ): Promise<{ ok: boolean; message: string }> => {
    if (redeemCodes.some((c) => c.code === item.code)) {
      return {
        ok: false,
        message: `El código ${item.code} ya existe. Usa otro nombre.`,
      };
    }

    if (isSignedInAdmin && authUser) {
      try {
        const existingCloud = await getRedeemCodeFromCloud(item.code);
        if (existingCloud) {
          return {
            ok: false,
            message: `El código ${item.code} ya existe en la nube.`,
          };
        }
        await saveRedeemCodeToCloud(
          authUser.uid,
          { ...item, createdBy: authUser.uid },
          true
        );
      } catch (error) {
        console.error('Error creating redeem code in cloud:', error);
        return {
          ok: false,
          message: 'No se pudo guardar el código en la nube. Intenta de nuevo.',
        };
      }
    }

    const createdItem: RedeemCode = {
      ...item,
      createdBy: authUser?.uid,
    };
    const nextList = [createdItem, ...redeemCodes];
    setRedeemCodes(nextList);
    saveRedeemCodes(nextList);
    return {
      ok: true,
      message: `Código ${item.code} creado y disponible para canjear en la Tienda.`,
    };
  };

  const handleToggleRedeemCodeActive = async (code: string): Promise<void> => {
    const target = redeemCodes.find((c) => c.code === code);
    if (!target) return;
    const updated: RedeemCode = { ...target, active: !target.active };

    if (isSignedInAdmin && authUser) {
      try {
        await saveRedeemCodeToCloud(authUser.uid, updated, false);
      } catch (err) {
        console.error('Error updating redeem code:', err);
      }
    }

    const nextList = redeemCodes.map((c) => (c.code === code ? updated : c));
    setRedeemCodes(nextList);
    saveRedeemCodes(nextList);
  };

  const handleDeleteRedeemCode = async (code: string): Promise<void> => {
    if (isSignedInAdmin && authUser) {
      try {
        await deleteRedeemCodeFromCloud(code);
      } catch (err) {
        console.error('Error deleting redeem code:', err);
      }
    }

    const nextList = redeemCodes.filter((c) => c.code !== code);
    setRedeemCodes(nextList);
    saveRedeemCodes(nextList);
  };

  const handleRedeemCode = async (
    rawCode: string
  ): Promise<{ ok: boolean; message: string }> => {
    const normalized = normalizeRedeemCode(rawCode);
    if (normalized.length < 3) {
      return {
        ok: false,
        message: 'Ingresa un código válido de al menos 3 caracteres.',
      };
    }

    if (stats.redeemedCodes.includes(normalized)) {
      return {
        ok: false,
        message: `Ya canjeaste el código ${normalized} anteriormente.`,
      };
    }

    let found: RedeemCode | null =
      redeemCodes.find((c) => c.code === normalized) ?? null;
    let fromCloud = false;

    try {
      const cloudMatch = await getRedeemCodeFromCloud(normalized);
      if (cloudMatch) {
        found = cloudMatch;
        fromCloud = true;
      }
    } catch {
      // Offline or local-only fallback
    }

    if (!found) {
      return {
        ok: false,
        message: 'Ese código no existe o no es válido.',
      };
    }

    if (!found.active) {
      return {
        ok: false,
        message: 'Este código está pausado por el administrador.',
      };
    }

    if (found.maxUses > 0 && found.usesCount >= found.maxUses) {
      return {
        ok: false,
        message: 'Este código ya alcanzó su límite máximo de canjes.',
      };
    }

    if (stats.pointsBalance < found.requiredPoints) {
      return {
        ok: false,
        message: `Necesitas al menos ${found.requiredPoints.toLocaleString('es-ES')} puntos para canjear este código.`,
      };
    }

    if (stats.gamesPlayed < found.requiredGames) {
      return {
        ok: false,
        message: `Necesitas haber jugado al menos ${found.requiredGames} partidas para canjear este código.`,
      };
    }

    if (found.requiredItem === 'free_hint' && stats.freeHints < 1) {
      return {
        ok: false,
        message:
          'Necesitas tener al menos 1 Pista sin penalización en tu inventario para canjear este código.',
      };
    }

    if (found.requiredItem === 'streak_shield' && stats.streakShields < 1) {
      return {
        ok: false,
        message:
          'Necesitas tener al menos 1 Escudo de racha en tu inventario para canjear este código.',
      };
    }

    if (found.requiredItem === 'live_delta' && !stats.liveDeltaUnlocked) {
      return {
        ok: false,
        message:
          'Necesitas tener desbloqueado el Medidor ΔE en vivo para canjear este código.',
      };
    }

    if (fromCloud && authUser?.emailVerified) {
      try {
        await incrementRedeemCodeUsesInCloud(found.code, found.usesCount);
      } catch (err) {
        console.error('Error incrementing cloud code uses:', err);
        return {
          ok: false,
          message: 'No se pudo validar el canje en la nube. Intenta de nuevo.',
        };
      }
    }

    const updatedCode: RedeemCode = {
      ...found,
      usesCount: found.usesCount + 1,
    };
    const nextCodes = redeemCodes.some((c) => c.code === found.code)
      ? redeemCodes.map((c) => (c.code === found.code ? updatedCode : c))
      : [updatedCode, ...redeemCodes];
    setRedeemCodes(nextCodes);
    saveRedeemCodes(nextCodes);

    updateAndPersistStats((prev) => ({
      ...prev,
      pointsBalance: prev.pointsBalance + found.rewardPoints,
      freeHints: prev.freeHints + found.rewardFreeHints,
      streakShields: prev.streakShields + found.rewardStreakShields,
      liveDeltaUnlocked:
        prev.liveDeltaUnlocked || found.rewardUnlockLiveDelta,
      adminUnlocked: prev.adminUnlocked || found.rewardUnlockAdmin,
      redeemedCodes: [found.code, ...prev.redeemedCodes].slice(0, 50),
    }));

    if (stats.soundEnabled) {
      playVictorySound();
    }

    const rewardsList: string[] = [];
    if (found.rewardPoints > 0) {
      rewardsList.push(`+${found.rewardPoints.toLocaleString('es-ES')} puntos`);
    }
    if (found.rewardFreeHints > 0) {
      rewardsList.push(`×${found.rewardFreeHints} pistas sin penalización`);
    }
    if (found.rewardStreakShields > 0) {
      rewardsList.push(`×${found.rewardStreakShields} escudos de racha`);
    }
    if (found.rewardUnlockLiveDelta) {
      rewardsList.push('Medidor ΔE en vivo');
    }
    if (found.rewardUnlockAdmin) {
      rewardsList.push('Admin Panel');
    }

    return {
      ok: true,
      message: `Código ${found.code} canjeado. Recibiste: ${rewardsList.join(', ')}.`,
    };
  };

  const startNewGame = (
    overrideMode = mode,
    overrideDiff = difficulty,
    overrideFmt = format,
    overrideMatchType = matchType,
    dailyTarget?: { rgb: RGB; name?: string }
  ) => {
    const extraStartingLife =
      (overrideMatchType === 'survival' || overrideMatchType === 'sudden') &&
      shopPerks.secondChancePerk
        ? 1
        : 0;
    setRoundNumber(1);
    setLives(
      (overrideMatchType === 'sudden' ? 1 : adminConfig.survivalLives) +
        extraStartingLife
    );
    setScore(0);
    setStreak(0);
    setBestStreakInMatch(0);
    setMatchElapsedMs(0);
    setBlitzRemainingMs(overrideMatchType === 'lightning' ? 15000 : 60000);
    setIsDailyChallenge(Boolean(dailyTarget));
    setFreeSkipsLeft(1);
    setHistory([]);
    setLastResult(null);
    setIsNewRecord(false);
    setLastMatchDurationMs(0);
    setLastTimeBonus(0);
    setLastPreviousMaxTimeMs(0);
    setLastTimeEntryId(null);
    setRoundConfig(
      generateRound(overrideDiff, overrideFmt, dailyTarget, overrideMode)
    );
    setMode(overrideMode);
    setMatchType(overrideMatchType);
    setMatchActive(true);
    setGamePaused(false);
    setScreen('PLAYING');
  };

  const finalizeMatch = (finalScore: number, finalBestStreak: number) => {
    if (stats.soundEnabled) {
      playVictorySound();
    }

    const finalDurationMs = Math.max(1000, matchElapsedMs);
    const previousMaxTimeMs =
      stats.topTimes.length > 0
        ? Math.max(...stats.topTimes.map((item) => item.durationMs))
        : 0;
    const beatPreviousTime =
      stats.topTimes.length > 0 &&
      Math.floor(finalDurationMs / 1000) > Math.floor(previousMaxTimeMs / 1000);
    const timeBonusEarned = beatPreviousTime ? 900000 : 0;
    const totalFinalScore = finalScore + timeBonusEarned;
    const entryId = `time-${Date.now()}`;

    const newTimeEntry: TimeLeaderboardEntry = {
      id: entryId,
      durationMs: finalDurationMs,
      score: totalFinalScore,
      bonusEarned: timeBonusEarned,
      mode,
      difficulty,
      achievedAt: new Date().toISOString(),
    };

    const beatRecord = totalFinalScore > stats.bestScore && totalFinalScore > 0;
    setIsNewRecord(beatRecord);
    setScore(totalFinalScore);
    setLastMatchDurationMs(finalDurationMs);
    setLastTimeBonus(timeBonusEarned);
    setLastPreviousMaxTimeMs(previousMaxTimeMs);
    setLastTimeEntryId(entryId);

    updateAndPersistStats((prev) => ({
      ...prev,
      gamesPlayed: prev.gamesPlayed + 1,
      bestScore: Math.max(prev.bestScore, totalFinalScore),
      bestStreak: Math.max(prev.bestStreak, finalBestStreak),
      pointsBalance: prev.pointsBalance + timeBonusEarned,
      topTimes: [newTimeEntry, ...prev.topTimes]
        .sort((a, b) => b.durationMs - a.durationMs)
        .slice(0, 10),
    }));

    updateAndPersistDailyQuests((prev) => ({
      ...prev,
      matchesCompletedToday: prev.matchesCompletedToday + 1,
    }));

    setMatchActive(false);
    clearActiveMatch();
    setScreen('GAME_OVER');
  };

  const recordRoundOutcome = (
    isCorrect: boolean,
    selected: ColorSpecimen | null,
    pointsEarned: number,
    usedHint: boolean,
    usedFreeHint: boolean,
    accuracyPercent?: number,
    meta?: { responseTimeMs: number; doubleBet: boolean }
  ) => {
    const target = roundConfig.target;
    const isDoubleBet = Boolean(meta?.doubleBet || activeModifiers.autoDoubleBet);
    const doubleBetRiskyMiss =
      Boolean(meta?.doubleBet) &&
      !activeModifiers.autoDoubleBet &&
      !activeModifiers.infiniteAmmo &&
      !activeModifiers.autoShieldFree;
    const shieldSaved =
      !isCorrect &&
      streak > 0 &&
      !doubleBetRiskyMiss &&
      (activeModifiers.infiniteAmmo ||
        activeModifiers.autoShieldFree ||
        stats.streakShields > 0);
    const consumeShield =
      shieldSaved &&
      !activeModifiers.infiniteAmmo &&
      !activeModifiers.autoShieldFree;
    const consumeFreeHint =
      usedFreeHint &&
      !activeModifiers.infiniteAmmo &&
      !activeModifiers.autoHintFree;
    const hasPointBoost =
      isCorrect &&
      pointsEarned > 0 &&
      (stats.pointBoostCharges > 0 || activeModifiers.autoMagnetBonus);
    const isGoldenRound = roundNumber % 5 === 0 || activeModifiers.goldenFever;
    const dailyBonus =
      isCorrect && isDailyChallenge && roundNumber === 1 ? 200 : 0;
    const suddenMultiplier = matchType === 'sudden' ? 1.5 : 1;
    const lightningMultiplier = matchType === 'lightning' ? 1.75 : 1;
    const marathonMultiplier =
      matchType === 'marathon' ? 1 + (roundNumber - 1) * 0.05 : 1;
    const goldenMultiplier = isGoldenRound
      ? shopPerks.goldenAmulet
        ? 2.5
        : 2
      : 1;
    const isFeverActive = streak >= 5 || activeModifiers.feverAlwaysOn;
    const feverMultiplier = isFeverActive ? 1.5 : 1;
    const doubleBetMultiplier = isDoubleBet ? 2 : 1;
    const rawSpeedBonus = !isCorrect
      ? 0
      : activeModifiers.instantSpeedBonus
      ? 150
      : !meta
      ? 0
      : meta.responseTimeMs < 2500
      ? 100
      : meta.responseTimeMs < 4500
      ? 50
      : 0;
    const speedBonus = Math.round(
      rawSpeedBonus * (shopPerks.speedDemonPerk ? 1.5 : 1)
    );
    const jackpotBonus =
      isCorrect && activeModifiers.jackpotRounds ? 500 : 0;
    const megaJackpotBonus =
      isCorrect && activeModifiers.megaJackpot ? 2500 : 0;
    const effectivePoints = isCorrect
      ? Math.round(
          (hasPointBoost ? pointsEarned * 1.5 : pointsEarned) *
            suddenMultiplier *
            lightningMultiplier *
            marathonMultiplier *
            goldenMultiplier *
            feverMultiplier *
            doubleBetMultiplier
        ) +
        dailyBonus +
        speedBonus +
        jackpotBonus +
        megaJackpotBonus
      : 0;
    const consumePointBoost =
      isCorrect &&
      pointsEarned > 0 &&
      stats.pointBoostCharges > 0 &&
      !activeModifiers.infiniteAmmo &&
      !activeModifiers.autoMagnetBonus;
    const streakStepCount = activeModifiers.tripleStreakStep ? 3 : 1;
    const nextStreak = isCorrect
      ? streak + streakStepCount
      : shieldSaved || activeModifiers.zeroPenalty
      ? streak
      : 0;
    const nextBestStreak = Math.max(bestStreakInMatch, nextStreak);
    const nextScore = score + effectivePoints;

    if (stats.soundEnabled) {
      if (isCorrect) {
        if (streak < 5 && nextStreak >= 5) {
          playComboFeverSound();
        } else {
          playCorrectSound(nextStreak);
        }
      } else {
        playWrongSound();
      }
    }

    setScore(nextScore);
    setStreak(nextStreak);
    setBestStreakInMatch(nextBestStreak);

    if (isCorrect) {
      updateAndPersistDailyQuests((prev) => ({
        ...prev,
        roundsWonToday: prev.roundsWonToday + 1,
      }));
    }

    if (isCorrect && (matchType === 'blitz' || matchType === 'lightning')) {
      const baseTimeAdd = matchType === 'lightning' ? 3000 : 2000;
      const blitzAddMs = baseTimeAdd + (shopPerks.blitzPlusOneSec ? 1000 : 0);
      setBlitzRemainingMs((prev) => Math.min(90000, prev + blitzAddMs));
    }

    if (
      !isCorrect &&
      (matchType === 'survival' || matchType === 'sudden') &&
      !activeModifiers.godMode
    ) {
      setLives((prev) => Math.max(0, prev - 1));
    }

    const result: RoundResult = {
      roundNumber,
      target,
      selected,
      isCorrect,
      pointsEarned: effectivePoints,
      accuracyPercent,
      usedHint,
      shieldSaved,
      goldenRound: isGoldenRound,
      speedBonus: speedBonus > 0 ? speedBonus : undefined,
      feverActive: isCorrect && isFeverActive ? true : undefined,
      doubleBetUsed: isDoubleBet ? true : undefined,
    };

    setLastResult(result);
    setHistory((prev) => [...prev, result]);

    const xpMult =
      (activeModifiers.infiniteXp ? 5 : 1) *
      (activeModifiers.ultraXp10 ? 10 : 1) *
      (shopPerks.xpMagnet ? 1.5 : 1);
    const rawXp = Math.round(
      (isCorrect ? 35 + Math.min(nextStreak, 10) * 5 : 10) * xpMult
    );

    updateAndPersistStats((prev) => {
      const updatedBase: PlayerStats = {
        ...prev,
        totalRounds: prev.totalRounds + 1,
        correctRounds: prev.correctRounds + (isCorrect ? 1 : 0),
        bestStreak: Math.max(prev.bestStreak, nextStreak),
        pointsBalance: prev.pointsBalance + effectivePoints,
        freeHints:
          consumeFreeHint && prev.freeHints > 0
            ? prev.freeHints - 1
            : prev.freeHints,
        streakShields:
          consumeShield && prev.streakShields > 0
            ? prev.streakShields - 1
            : prev.streakShields,
        pointBoostCharges:
          consumePointBoost && prev.pointBoostCharges > 0
            ? prev.pointBoostCharges - 1
            : prev.pointBoostCharges,
        bestMixerAccuracy:
          accuracyPercent !== undefined
            ? Math.max(prev.bestMixerAccuracy, accuracyPercent)
            : prev.bestMixerAccuracy,
        discoveredColors: isCorrect
          ? addDiscoveredColor(prev.discoveredColors, {
              hex: target.hex,
              name: target.name,
              rgbString: formatColorCode(target.rgb, target.hsl, 'rgb'),
              hslString: formatColorCode(target.rgb, target.hsl, 'hsl'),
              discoveredAt: new Date().toISOString(),
              mode,
            })
          : prev.discoveredColors,
      };
      return addXpToStats(updatedBase, rawXp);
    });
  };

  const handleSelectOption = (
    specimen: ColorSpecimen,
    usedHint: boolean,
    meta?: { responseTimeMs: number; doubleBet: boolean }
  ) => {
    if (lastResult !== null) return;
    const isCorrect = specimen.isTarget;
    const streakStep = activeModifiers.doubleStreakBonus ? 50 : 25;
    const streakBonus = Math.min(streak, 8) * streakStep;
    const usedFreeHint =
      usedHint &&
      (activeModifiers.infiniteAmmo ||
        activeModifiers.autoHintFree ||
        stats.freeHints > 0);
    const hintPenalty =
      usedHint && !usedFreeHint && !activeModifiers.zeroPenalty
        ? adminConfig.hintPenalty
        : 0;
    const baseEarned = Math.max(
      20,
      adminConfig.basePoints + streakBonus - hintPenalty
    );
    const pointsEarned = isCorrect
      ? baseEarned * activeModifiers.scoreMultiplier
      : 0;

    recordRoundOutcome(
      isCorrect,
      specimen,
      pointsEarned,
      usedHint,
      usedFreeHint,
      undefined,
      meta
    );
  };

  const handleSubmitMixer = (
    guessRgb: RGB,
    accuracy: number,
    isSuccess: boolean,
    usedHint: boolean,
    meta?: { responseTimeMs: number; doubleBet: boolean }
  ) => {
    if (lastResult !== null) return;
    const guessHsl = rgbToHsl(guessRgb);
    const guessSpecimen: ColorSpecimen = {
      id: 'mixer-guess',
      rgb: guessRgb,
      hsl: guessHsl,
      hex: rgbToHex(guessRgb),
      name: getSpanishColorName(guessHsl),
      formattedCode: rgbToHex(guessRgb),
      isTarget: false,
    };

    const usedFreeHint =
      usedHint &&
      (activeModifiers.infiniteAmmo ||
        activeModifiers.autoHintFree ||
        stats.freeHints > 0);
    const hintPenalty =
      usedHint && !usedFreeHint && !activeModifiers.zeroPenalty
        ? adminConfig.hintPenalty
        : 0;
    const streakStep = activeModifiers.doubleStreakBonus ? 40 : 20;
    const streakBonus = Math.min(streak, 8) * streakStep;
    const accuracyPoints = Math.round((accuracy / 100) * adminConfig.basePoints * 1.4);
    const baseEarned = Math.max(
      25,
      accuracyPoints + streakBonus - hintPenalty
    );
    const pointsEarned = isSuccess
      ? baseEarned * activeModifiers.scoreMultiplier
      : 0;

    recordRoundOutcome(
      isSuccess,
      guessSpecimen,
      pointsEarned,
      usedHint,
      usedFreeHint,
      accuracy,
      meta
    );
  };

  const handleUpdateAdminModifiers = (next: AdminModifiers) => {
    setAdminModifiers(next);
    saveAdminModifiers(next);
  };

  const handleInstantWinRound = () => {
    if (!matchActive) {
      startNewGame();
      return;
    }
    if (lastResult !== null) {
      handleNextRound();
      return;
    }
    const streakBonus = Math.min(streak, 8) * 25;
    const pointsEarned =
      Math.max(20, adminConfig.basePoints + streakBonus) *
      activeModifiers.scoreMultiplier;
    recordRoundOutcome(
      true,
      roundConfig.target,
      pointsEarned,
      false,
      false,
      mode === 'mixer' ? 100 : undefined
    );
  };

  const handleInstantWinMatch = () => {
    const totalMatchRounds =
      matchType === 'marathon' ? 20 : adminConfig.roundsPerMatch;
    const remainingRounds =
      matchType === 'rounds10' || matchType === 'marathon'
        ? Math.max(1, totalMatchRounds - roundNumber + 1)
        : 5;
    const winBonus =
      remainingRounds *
      adminConfig.basePoints *
      activeModifiers.scoreMultiplier;
    const nextScore = score + winBonus;
    updateAndPersistStats((prev) => ({
      ...prev,
      pointsBalance: prev.pointsBalance + winBonus,
    }));
    finalizeMatch(nextScore, Math.max(bestStreakInMatch, streak + remainingRounds));
  };

  const handleSkipRound = () => {
    if (!matchActive) {
      startNewGame();
      return;
    }
    setLastResult(null);
    setRoundConfig(generateRound(difficulty, format, undefined, mode));
  };

  const handleClaimDailyGift = () => {
    const today = getTodayDateKey();
    if (shopPerks.lastDailyGiftDate === today) return;
    updateAndPersistShopPerks((prev) => ({
      ...prev,
      lastDailyGiftDate: today,
    }));
    updateAndPersistStats((prev) =>
      addXpToStats(
        {
          ...prev,
          pointsBalance: prev.pointsBalance + 250,
          freeHints: prev.freeHints + 1,
          eliminators: prev.eliminators + 1,
        },
        100
      )
    );
    if (stats.soundEnabled) playVictorySound();
  };

  const handleSpinColorWheel = (prize: ColorWheelPrize) => {
    const today = getTodayDateKey();
    if (shopPerks.lastWheelSpinDate === today) return;
    updateAndPersistShopPerks((prev) => ({
      ...prev,
      lastWheelSpinDate: today,
    }));
    updateAndPersistStats((prev) => {
      const updatedBase: PlayerStats = {
        ...prev,
        pointsBalance: prev.pointsBalance + (prize.points ?? 0),
        streakShields: prev.streakShields + (prize.shields ?? 0),
        eliminators: prev.eliminators + (prize.bombs ?? 0),
      };
      return prize.xp ? addXpToStats(updatedBase, prize.xp) : updatedBase;
    });
    if (stats.soundEnabled) playVictorySound();
  };

  const handleScratchCard = (prize: ScratchPrize) => {
    const today = getTodayDateKey();
    if (shopPerks.lastScratchDate === today) return;
    updateAndPersistShopPerks((prev) => ({
      ...prev,
      lastScratchDate: today,
    }));
    updateAndPersistStats((prev) => {
      const updatedBase: PlayerStats = {
        ...prev,
        pointsBalance: prev.pointsBalance + (prize.points ?? 0),
        freeHints: prev.freeHints + (prize.freeHints ?? 0),
        streakShields: prev.streakShields + (prize.shields ?? 0),
      };
      return prize.xp ? addXpToStats(updatedBase, prize.xp) : updatedBase;
    });
    if (stats.soundEnabled) playVictorySound();
  };

  const handleBuyOrEquipTheme = (themeId: ArenaThemeId) => {
    if (shopPerks.unlockedThemes.includes(themeId)) {
      updateAndPersistShopPerks((prev) => ({ ...prev, activeTheme: themeId }));
      return;
    }
    const meta = ARENA_THEMES.find((t) => t.id === themeId);
    if (!meta || stats.pointsBalance < meta.price) return;
    updateAndPersistStats((prev) => ({
      ...prev,
      pointsBalance: prev.pointsBalance - meta.price,
    }));
    updateAndPersistShopPerks((prev) => ({
      ...prev,
      unlockedThemes: Array.from(new Set([...prev.unlockedThemes, themeId])),
      activeTheme: themeId,
    }));
    if (stats.soundEnabled) playVictorySound();
  };

  const handleClaimDailyQuest = (questId: string) => {
    const rewards: Record<string, number> = {
      rounds_5: 200,
      match_1: 300,
      mini_150: 250,
    };
    const pts = rewards[questId];
    if (!pts || dailyQuests.claimedIds.includes(questId)) return;
    updateAndPersistDailyQuests((prev) => ({
      ...prev,
      claimedIds: [...prev.claimedIds, questId],
    }));
    updateAndPersistStats((prev) =>
      addXpToStats(
        { ...prev, pointsBalance: prev.pointsBalance + pts },
        80
      )
    );
    if (stats.soundEnabled) playVictorySound();
  };

  const handleBuyShopItem = (itemId: ShopItemId) => {
    if (itemId === 'perk_golden_amulet') {
      if (shopPerks.goldenAmulet || stats.pointsBalance < 3200) return;
      updateAndPersistStats((prev) => ({
        ...prev,
        pointsBalance: prev.pointsBalance - 3200,
      }));
      updateAndPersistShopPerks((prev) => ({ ...prev, goldenAmulet: true }));
      if (stats.soundEnabled) playVictorySound();
      return;
    }

    if (itemId === 'perk_hue_radar') {
      if (shopPerks.hueRadar || stats.pointsBalance < 2800) return;
      updateAndPersistStats((prev) => ({
        ...prev,
        pointsBalance: prev.pointsBalance - 2800,
      }));
      updateAndPersistShopPerks((prev) => ({ ...prev, hueRadar: true }));
      if (stats.soundEnabled) playVictorySound();
      return;
    }

    if (itemId === 'perk_blitz_plus') {
      if (shopPerks.blitzPlusOneSec || stats.pointsBalance < 2100) return;
      updateAndPersistStats((prev) => ({
        ...prev,
        pointsBalance: prev.pointsBalance - 2100,
      }));
      updateAndPersistShopPerks((prev) => ({ ...prev, blitzPlusOneSec: true }));
      if (stats.soundEnabled) playVictorySound();
      return;
    }

    if (itemId === 'perk_xp_magnet') {
      if (shopPerks.xpMagnet || stats.pointsBalance < 2400) return;
      updateAndPersistStats((prev) => ({
        ...prev,
        pointsBalance: prev.pointsBalance - 2400,
      }));
      updateAndPersistShopPerks((prev) => ({ ...prev, xpMagnet: true }));
      if (stats.soundEnabled) playVictorySound();
      return;
    }

    if (itemId === 'perk_second_chance') {
      if (shopPerks.secondChancePerk || stats.pointsBalance < 3500) return;
      updateAndPersistStats((prev) => ({
        ...prev,
        pointsBalance: prev.pointsBalance - 3500,
      }));
      updateAndPersistShopPerks((prev) => ({ ...prev, secondChancePerk: true }));
      if (stats.soundEnabled) playVictorySound();
      return;
    }

    if (itemId === 'perk_speed_demon') {
      if (shopPerks.speedDemonPerk || stats.pointsBalance < 2600) return;
      updateAndPersistStats((prev) => ({
        ...prev,
        pointsBalance: prev.pointsBalance - 2600,
      }));
      updateAndPersistShopPerks((prev) => ({ ...prev, speedDemonPerk: true }));
      if (stats.soundEnabled) playVictorySound();
      return;
    }

    if (itemId === 'crate_basic') {
      if (stats.pointsBalance < 600) return;
      const roll = Math.random();
      const openId = `crate-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      updateAndPersistShopPerks((prev) => ({
        ...prev,
        cratesOpened: prev.cratesOpened + 1,
      }));
      if (roll < 0.3) {
        updateAndPersistStats((prev) => ({
          ...prev,
          pointsBalance: prev.pointsBalance - 600 + 1100,
        }));
        setLastCrateReward('¡+1 100 puntos directos de la Caja Cromática!');
        setActiveCrateResult({
          openId,
          crateId: 'crate_basic',
          crateName: 'Caja Cromática',
          price: 600,
          rarityLabel: 'Premio en puntos',
          headline: '¡Lluvia de puntos!',
          items: [
            {
              label: 'Puntos directos',
              value: '+1 100 pts',
              tone: 'amber',
              iconType: 'points',
            },
          ],
        });
      } else if (roll < 0.55) {
        updateAndPersistStats((prev) => ({
          ...prev,
          pointsBalance: prev.pointsBalance - 600,
          freeHints: prev.freeHints + 4,
          eliminators: prev.eliminators + 2,
        }));
        setLastCrateReward('¡+4 Pistas gratis y +2 Bombas 50/50!');
        setActiveCrateResult({
          openId,
          crateId: 'crate_basic',
          crateName: 'Caja Cromática',
          price: 600,
          rarityLabel: 'Suministros tácticos',
          headline: '¡Kit de pistas y bombas!',
          items: [
            {
              label: 'Pistas gratis',
              value: '×4 Pistas',
              tone: 'blue',
              iconType: 'hint',
            },
            {
              label: 'Bombas 50/50',
              value: '×2 Bombas',
              tone: 'red',
              iconType: 'bomb',
            },
          ],
        });
      } else if (roll < 0.8) {
        updateAndPersistStats((prev) => ({
          ...prev,
          pointsBalance: prev.pointsBalance - 600,
          streakShields: prev.streakShields + 2,
        }));
        setLastCrateReward('¡+2 Escudos de racha!');
        setActiveCrateResult({
          openId,
          crateId: 'crate_basic',
          crateName: 'Caja Cromática',
          price: 600,
          rarityLabel: 'Defensa de racha',
          headline: '¡Escudos asegurados!',
          items: [
            {
              label: 'Escudos de racha',
              value: '×2 Escudos',
              tone: 'emerald',
              iconType: 'shield',
            },
          ],
        });
      } else {
        updateAndPersistStats((prev) =>
          addXpToStats(
            {
              ...prev,
              pointsBalance: prev.pointsBalance - 600,
              xpBoostCharges: prev.xpBoostCharges + 4,
            },
            350
          )
        );
        setLastCrateReward('¡+4 Cargas Doble XP y +350 XP!');
        setActiveCrateResult({
          openId,
          crateId: 'crate_basic',
          crateName: 'Caja Cromática',
          price: 600,
          rarityLabel: 'Impulso de nivel',
          headline: '¡Subida de experiencia!',
          items: [
            {
              label: 'Cargas Doble XP',
              value: '×4 Cargas',
              tone: 'violet',
              iconType: 'boost',
            },
            {
              label: 'Experiencia',
              value: '+350 XP',
              tone: 'cyan',
              iconType: 'xp',
            },
          ],
        });
      }
      return;
    }

    if (itemId === 'crate_elite') {
      if (stats.pointsBalance < 2200) return;
      const openId = `crate-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const unownedTheme = ARENA_THEMES.find(
        (t) => t.price > 0 && !shopPerks.unlockedThemes.includes(t.id)
      );
      const roll = Math.random();
      if (unownedTheme && roll < 0.25) {
        updateAndPersistStats((prev) => ({
          ...prev,
          pointsBalance: prev.pointsBalance - 2200 + 500,
        }));
        updateAndPersistShopPerks((prev) => ({
          ...prev,
          cratesOpened: prev.cratesOpened + 1,
          unlockedThemes: Array.from(
            new Set([...prev.unlockedThemes, unownedTheme.id])
          ),
          activeTheme: unownedTheme.id,
        }));
        setLastCrateReward(
          `¡Tema visual «${unownedTheme.name}» desbloqueado y equipado + 500 pts!`
        );
        setActiveCrateResult({
          openId,
          crateId: 'crate_elite',
          crateName: 'Cofre Dorado Élite',
          price: 2200,
          rarityLabel: 'Épico · Tema exclusivo',
          headline: `¡Tema «${unownedTheme.name}»!`,
          items: [
            {
              label: 'Tema equipado',
              value: unownedTheme.name,
              tone: 'violet',
              iconType: 'theme',
              swatchColor: unownedTheme.previewAccent,
            },
            {
              label: 'Puntos extra',
              value: '+500 pts',
              tone: 'amber',
              iconType: 'points',
            },
          ],
        });
      } else if (roll < 0.55) {
        updateAndPersistShopPerks((prev) => ({
          ...prev,
          cratesOpened: prev.cratesOpened + 1,
        }));
        updateAndPersistStats((prev) => ({
          ...prev,
          pointsBalance: prev.pointsBalance - 2200 + 4200,
        }));
        setLastCrateReward('¡Premio mayor: +4 200 puntos del Cofre Dorado!');
        setActiveCrateResult({
          openId,
          crateId: 'crate_elite',
          crateName: 'Cofre Dorado Élite',
          price: 2200,
          rarityLabel: 'Épico · Premio mayor',
          headline: '¡Tesoro Dorado!',
          items: [
            {
              label: 'Puntos directos',
              value: '+4 200 pts',
              tone: 'amber',
              iconType: 'points',
            },
          ],
        });
      } else {
        updateAndPersistShopPerks((prev) => ({
          ...prev,
          cratesOpened: prev.cratesOpened + 1,
        }));
        updateAndPersistStats((prev) =>
          addXpToStats(
            {
              ...prev,
              pointsBalance: prev.pointsBalance - 2200,
              freeHints: prev.freeHints + 5,
              streakShields: prev.streakShields + 4,
              eliminators: prev.eliminators + 4,
              pointBoostCharges: prev.pointBoostCharges + 5,
            },
            1200
          )
        );
        setLastCrateReward(
          '¡Súper lote: +5 Pistas, +4 Escudos, +4 Bombas, +5 Bonos +50% y +1 200 XP!'
        );
        setActiveCrateResult({
          openId,
          crateId: 'crate_elite',
          crateName: 'Cofre Dorado Élite',
          price: 2200,
          rarityLabel: 'Épico · Súper lote',
          headline: '¡Arsenal Élite completo!',
          items: [
            { label: 'Pistas gratis', value: '×5 Pistas', tone: 'blue', iconType: 'hint' },
            { label: 'Escudos de racha', value: '×4 Escudos', tone: 'emerald', iconType: 'shield' },
            { label: 'Bombas 50/50', value: '×4 Bombas', tone: 'red', iconType: 'bomb' },
            { label: 'Bonos +50% pts', value: '×5 Cargas', tone: 'amber', iconType: 'boost' },
            { label: 'Experiencia', value: '+1 200 XP', tone: 'violet', iconType: 'xp' },
          ],
        });
      }
      return;
    }

    if (itemId === 'crate_mythic') {
      if (stats.pointsBalance < 4800) return;
      const openId = `crate-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const unownedTheme = ARENA_THEMES.find(
        (t) => t.price > 0 && !shopPerks.unlockedThemes.includes(t.id)
      );
      const roll = Math.random();
      if (unownedTheme && roll < 0.35) {
        updateAndPersistStats((prev) => ({
          ...prev,
          pointsBalance: prev.pointsBalance - 4800 + 1500,
        }));
        updateAndPersistShopPerks((prev) => ({
          ...prev,
          cratesOpened: prev.cratesOpened + 1,
          unlockedThemes: Array.from(
            new Set([...prev.unlockedThemes, unownedTheme.id])
          ),
          activeTheme: unownedTheme.id,
        }));
        setLastCrateReward(
          `¡Cofre Mítico: tema «${unownedTheme.name}» equipado + 1 500 pts!`
        );
        setActiveCrateResult({
          openId,
          crateId: 'crate_mythic',
          crateName: 'Cofre Mítico Arcoíris',
          price: 4800,
          rarityLabel: 'Mítico · Tema + Puntos',
          headline: `¡Tema «${unownedTheme.name}»!`,
          items: [
            {
              label: 'Tema desbloqueado',
              value: unownedTheme.name,
              tone: 'violet',
              iconType: 'theme',
              swatchColor: unownedTheme.previewAccent,
            },
            {
              label: 'Puntos extra',
              value: '+1 500 pts',
              tone: 'amber',
              iconType: 'points',
            },
          ],
        });
      } else if (roll < 0.68) {
        updateAndPersistShopPerks((prev) => ({
          ...prev,
          cratesOpened: prev.cratesOpened + 1,
        }));
        updateAndPersistStats((prev) => ({
          ...prev,
          pointsBalance: prev.pointsBalance - 4800 + 8000,
        }));
        setLastCrateReward('¡Bote Legendario: +8 000 puntos del Cofre Mítico!');
        setActiveCrateResult({
          openId,
          crateId: 'crate_mythic',
          crateName: 'Cofre Mítico Arcoíris',
          price: 4800,
          rarityLabel: 'Mítico · Bote Legendario',
          headline: '¡Bote de 8 000 puntos!',
          items: [
            {
              label: 'Puntos directos',
              value: '+8 000 pts',
              tone: 'amber',
              iconType: 'points',
            },
          ],
        });
      } else {
        updateAndPersistShopPerks((prev) => ({
          ...prev,
          cratesOpened: prev.cratesOpened + 1,
        }));
        updateAndPersistStats((prev) =>
          addXpToStats(
            {
              ...prev,
              pointsBalance: prev.pointsBalance - 4800,
              freeHints: prev.freeHints + 6,
              streakShields: prev.streakShields + 6,
              eliminators: prev.eliminators + 6,
              xpBoostCharges: prev.xpBoostCharges + 6,
              pointBoostCharges: prev.pointBoostCharges + 6,
            },
            2500
          )
        );
        setLastCrateReward(
          '¡Pack Mítico: +6 Pistas, +6 Escudos, +6 Bombas, +6 XP/Pts y +2 500 XP!'
        );
        setActiveCrateResult({
          openId,
          crateId: 'crate_mythic',
          crateName: 'Cofre Mítico Arcoíris',
          price: 4800,
          rarityLabel: 'Mítico · Pack total',
          headline: '¡Pack Mítico ×6!',
          items: [
            { label: 'Pistas gratis', value: '×6 Pistas', tone: 'blue', iconType: 'hint' },
            { label: 'Escudos de racha', value: '×6 Escudos', tone: 'emerald', iconType: 'shield' },
            { label: 'Bombas 50/50', value: '×6 Bombas', tone: 'red', iconType: 'bomb' },
            { label: 'Doble XP y +50% pts', value: '×6 y ×6', tone: 'amber', iconType: 'boost' },
            { label: 'Experiencia', value: '+2 500 XP', tone: 'violet', iconType: 'xp' },
          ],
        });
      }
      return;
    }

    if (itemId === 'crate_cosmic') {
      if (stats.pointsBalance < 7500) return;
      const openId = `crate-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const unownedTheme = ARENA_THEMES.find(
        (t) => t.price > 0 && !shopPerks.unlockedThemes.includes(t.id)
      );
      const roll = Math.random();
      if (unownedTheme && roll < 0.4) {
        updateAndPersistStats((prev) => ({
          ...prev,
          pointsBalance: prev.pointsBalance - 7500 + 4500,
        }));
        updateAndPersistShopPerks((prev) => ({
          ...prev,
          cratesOpened: prev.cratesOpened + 1,
          unlockedThemes: Array.from(
            new Set([...prev.unlockedThemes, unownedTheme.id])
          ),
          activeTheme: unownedTheme.id,
        }));
        setLastCrateReward(
          `¡Caja Cósmica: tema «${unownedTheme.name}» equipado + 4 500 pts!`
        );
        setActiveCrateResult({
          openId,
          crateId: 'crate_cosmic',
          crateName: 'Caja Cósmica Galaxia',
          price: 7500,
          rarityLabel: 'Cósmico · Reliquia Galaxia',
          headline: `¡Tema «${unownedTheme.name}» + 4 500 pts!`,
          items: [
            {
              label: 'Tema equipado',
              value: unownedTheme.name,
              tone: 'cyan',
              iconType: 'theme',
              swatchColor: unownedTheme.previewAccent,
            },
            {
              label: 'Puntos estelares',
              value: '+4 500 pts',
              tone: 'amber',
              iconType: 'points',
            },
          ],
        });
      } else if (roll < 0.72) {
        updateAndPersistShopPerks((prev) => ({
          ...prev,
          cratesOpened: prev.cratesOpened + 1,
        }));
        updateAndPersistStats((prev) => ({
          ...prev,
          pointsBalance: prev.pointsBalance - 7500 + 15000,
        }));
        setLastCrateReward('¡Supernova Cósmica: +15 000 puntos directos!');
        setActiveCrateResult({
          openId,
          crateId: 'crate_cosmic',
          crateName: 'Caja Cósmica Galaxia',
          price: 7500,
          rarityLabel: 'Cósmico · Supernova',
          headline: '¡+15 000 puntos directos!',
          items: [
            {
              label: 'Bote Supernova',
              value: '+15 000 pts',
              tone: 'amber',
              iconType: 'points',
            },
          ],
        });
      } else {
        updateAndPersistShopPerks((prev) => ({
          ...prev,
          cratesOpened: prev.cratesOpened + 1,
        }));
        updateAndPersistStats((prev) =>
          addXpToStats(
            {
              ...prev,
              pointsBalance: prev.pointsBalance - 7500,
              freeHints: prev.freeHints + 10,
              streakShields: prev.streakShields + 10,
              eliminators: prev.eliminators + 10,
              xpBoostCharges: prev.xpBoostCharges + 10,
              pointBoostCharges: prev.pointBoostCharges + 10,
            },
            5000
          )
        );
        setLastCrateReward(
          '¡Pack Galaxia: ×10 de cada suministro y +5 000 XP!'
        );
        setActiveCrateResult({
          openId,
          crateId: 'crate_cosmic',
          crateName: 'Caja Cósmica Galaxia',
          price: 7500,
          rarityLabel: 'Cósmico · Megapack Galaxia',
          headline: '¡Arsenal Galaxia ×10!',
          items: [
            { label: 'Pistas gratis', value: '×10 Pistas', tone: 'blue', iconType: 'hint' },
            { label: 'Escudos de racha', value: '×10 Escudos', tone: 'emerald', iconType: 'shield' },
            { label: 'Bombas 50/50', value: '×10 Bombas', tone: 'red', iconType: 'bomb' },
            { label: 'Doble XP y +50% pts', value: '×10 y ×10', tone: 'amber', iconType: 'boost' },
            { label: 'Experiencia', value: '+5 000 XP', tone: 'cyan', iconType: 'xp' },
          ],
        });
      }
      return;
    }

    if (itemId === 'crate_legendary') {
      if (stats.pointsBalance < 12000) return;
      const openId = `crate-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const unownedTheme = ARENA_THEMES.find(
        (t) => t.price > 0 && !shopPerks.unlockedThemes.includes(t.id)
      );
      const roll = Math.random();
      if (unownedTheme && roll < 0.45) {
        updateAndPersistStats((prev) => ({
          ...prev,
          pointsBalance: prev.pointsBalance - 12000 + 9000,
        }));
        updateAndPersistShopPerks((prev) => ({
          ...prev,
          cratesOpened: prev.cratesOpened + 1,
          unlockedThemes: Array.from(
            new Set([...prev.unlockedThemes, unownedTheme.id])
          ),
          activeTheme: unownedTheme.id,
        }));
        setLastCrateReward(
          `¡Cofre Leyenda: tema «${unownedTheme.name}» equipado + 9 000 pts!`
        );
        setActiveCrateResult({
          openId,
          crateId: 'crate_legendary',
          crateName: 'Cofre Leyenda Supremo',
          price: 12000,
          rarityLabel: 'Supremo · Tema + 9 000 pts',
          headline: `¡Tema «${unownedTheme.name}» + 9 000 pts!`,
          items: [
            {
              label: 'Tema desbloqueado',
              value: unownedTheme.name,
              tone: 'violet',
              iconType: 'theme',
              swatchColor: unownedTheme.previewAccent,
            },
            {
              label: 'Bote supremo',
              value: '+9 000 pts',
              tone: 'amber',
              iconType: 'points',
            },
          ],
        });
      } else if (roll < 0.72) {
        updateAndPersistShopPerks((prev) => ({
          ...prev,
          cratesOpened: prev.cratesOpened + 1,
        }));
        updateAndPersistStats((prev) => ({
          ...prev,
          pointsBalance: prev.pointsBalance - 12000 + 25000,
        }));
        setLastCrateReward('¡Bote Supremo: +25 000 puntos directos!');
        setActiveCrateResult({
          openId,
          crateId: 'crate_legendary',
          crateName: 'Cofre Leyenda Supremo',
          price: 12000,
          rarityLabel: 'Supremo · Bote Imperial',
          headline: '¡+25 000 puntos directos!',
          items: [
            {
              label: 'Bote Imperial',
              value: '+25 000 pts',
              tone: 'amber',
              iconType: 'points',
            },
          ],
        });
      } else {
        updateAndPersistShopPerks((prev) => ({
          ...prev,
          cratesOpened: prev.cratesOpened + 1,
        }));
        updateAndPersistStats((prev) =>
          addXpToStats(
            {
              ...prev,
              pointsBalance: prev.pointsBalance - 12000,
              freeHints: prev.freeHints + 20,
              streakShields: prev.streakShields + 20,
              eliminators: prev.eliminators + 20,
              xpBoostCharges: prev.xpBoostCharges + 20,
              pointBoostCharges: prev.pointBoostCharges + 20,
            },
            10000
          )
        );
        setLastCrateReward(
          '¡Arsenal Leyenda: ×20 de cada suministro y +10 000 XP!'
        );
        setActiveCrateResult({
          openId,
          crateId: 'crate_legendary',
          crateName: 'Cofre Leyenda Supremo',
          price: 12000,
          rarityLabel: 'Supremo · Arsenal Leyenda',
          headline: '¡Arsenal Leyenda ×20!',
          items: [
            { label: 'Pistas gratis', value: '×20 Pistas', tone: 'blue', iconType: 'hint' },
            { label: 'Escudos de racha', value: '×20 Escudos', tone: 'emerald', iconType: 'shield' },
            { label: 'Bombas 50/50', value: '×20 Bombas', tone: 'red', iconType: 'bomb' },
            { label: 'Doble XP y +50% pts', value: '×20 y ×20', tone: 'amber', iconType: 'boost' },
            { label: 'Experiencia', value: '+10 000 XP', tone: 'violet', iconType: 'xp' },
          ],
        });
      }
      return;
    }

    if (itemId === 'crate_christmas') {
      if (stats.pointsBalance < 4500) return;
      const openId = `crate-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const unownedTheme = ARENA_THEMES.find(
        (t) => t.price > 0 && !shopPerks.unlockedThemes.includes(t.id)
      );
      const roll = Math.random();
      if (unownedTheme && roll < 0.4) {
        updateAndPersistStats((prev) => ({
          ...prev,
          pointsBalance: prev.pointsBalance - 4500 + 5000,
        }));
        updateAndPersistShopPerks((prev) => ({
          ...prev,
          cratesOpened: prev.cratesOpened + 1,
          unlockedThemes: Array.from(
            new Set([...prev.unlockedThemes, unownedTheme.id])
          ),
          activeTheme: unownedTheme.id,
        }));
        setLastCrateReward(
          `¡Cofre Navidad: tema «${unownedTheme.name}» equipado + 5 000 pts!`
        );
        setActiveCrateResult({
          openId,
          crateId: 'crate_christmas',
          crateName: 'Cofre Especial Navidad',
          price: 4500,
          rarityLabel: 'Navidad · Tema + 5 000 pts',
          headline: `¡Tema «${unownedTheme.name}» + 5 000 pts!`,
          items: [
            {
              label: 'Tema desbloqueado',
              value: unownedTheme.name,
              tone: 'emerald',
              iconType: 'theme',
              swatchColor: unownedTheme.previewAccent,
            },
            {
              label: 'Regalo navideño',
              value: '+5 000 pts',
              tone: 'amber',
              iconType: 'points',
            },
          ],
        });
      } else if (roll < 0.72) {
        updateAndPersistShopPerks((prev) => ({
          ...prev,
          cratesOpened: prev.cratesOpened + 1,
        }));
        updateAndPersistStats((prev) => ({
          ...prev,
          pointsBalance: prev.pointsBalance - 4500 + 10000,
        }));
        setLastCrateReward('¡Bote de Navidad: +10 000 puntos directos!');
        setActiveCrateResult({
          openId,
          crateId: 'crate_christmas',
          crateName: 'Cofre Especial Navidad',
          price: 4500,
          rarityLabel: 'Navidad · Bote Festivo',
          headline: '¡+10 000 puntos directos!',
          items: [
            {
              label: 'Bote de Navidad',
              value: '+10 000 pts',
              tone: 'amber',
              iconType: 'points',
            },
          ],
        });
      } else {
        updateAndPersistShopPerks((prev) => ({
          ...prev,
          cratesOpened: prev.cratesOpened + 1,
        }));
        updateAndPersistStats((prev) =>
          addXpToStats(
            {
              ...prev,
              pointsBalance: prev.pointsBalance - 4500,
              freeHints: prev.freeHints + 12,
              streakShields: prev.streakShields + 12,
              eliminators: prev.eliminators + 12,
              xpBoostCharges: prev.xpBoostCharges + 12,
              pointBoostCharges: prev.pointBoostCharges + 12,
            },
            5000
          )
        );
        setLastCrateReward(
          '¡Pack Regalo Navidad: ×12 de cada suministro y +5 000 XP!'
        );
        setActiveCrateResult({
          openId,
          crateId: 'crate_christmas',
          crateName: 'Cofre Especial Navidad',
          price: 4500,
          rarityLabel: 'Navidad · Arsenal Festivo',
          headline: '¡Arsenal Festivo ×12!',
          items: [
            { label: 'Pistas gratis', value: '×12 Pistas', tone: 'blue', iconType: 'hint' },
            { label: 'Escudos de racha', value: '×12 Escudos', tone: 'emerald', iconType: 'shield' },
            { label: 'Bombas 50/50', value: '×12 Bombas', tone: 'red', iconType: 'bomb' },
            { label: 'Doble XP y +50% pts', value: '×12 y ×12', tone: 'amber', iconType: 'boost' },
            { label: 'Experiencia', value: '+5 000 XP', tone: 'violet', iconType: 'xp' },
          ],
        });
      }
      return;
    }

    updateAndPersistStats((prev) => {
      if (itemId === 'admin_panel') {
        if (prev.adminUnlocked || prev.pointsBalance < ADMIN_PANEL_PRICE) {
          return prev;
        }
        return {
          ...prev,
          pointsBalance: prev.pointsBalance - ADMIN_PANEL_PRICE,
          adminUnlocked: true,
        };
      }
      if (itemId === 'free_hints_pack') {
        if (prev.pointsBalance < 450) return prev;
        return {
          ...prev,
          pointsBalance: prev.pointsBalance - 450,
          freeHints: prev.freeHints + 3,
        };
      }
      if (itemId === 'streak_shield') {
        if (prev.pointsBalance < 900) return prev;
        return {
          ...prev,
          pointsBalance: prev.pointsBalance - 900,
          streakShields: prev.streakShields + 1,
        };
      }
      if (itemId === 'live_delta') {
        if (prev.liveDeltaUnlocked || prev.pointsBalance < 2400) return prev;
        return {
          ...prev,
          pointsBalance: prev.pointsBalance - 2400,
          liveDeltaUnlocked: true,
        };
      }
      if (itemId === 'eliminator_pack') {
        if (prev.pointsBalance < 750) return prev;
        return {
          ...prev,
          pointsBalance: prev.pointsBalance - 750,
          eliminators: prev.eliminators + 3,
        };
      }
      if (itemId === 'xp_boost_pack') {
        if (prev.pointsBalance < 1200) return prev;
        return {
          ...prev,
          pointsBalance: prev.pointsBalance - 1200,
          xpBoostCharges: prev.xpBoostCharges + 5,
        };
      }
      if (itemId === 'point_magnet_pack') {
        if (prev.pointsBalance < 1500) return prev;
        return {
          ...prev,
          pointsBalance: prev.pointsBalance - 1500,
          pointBoostCharges: prev.pointBoostCharges + 5,
        };
      }
      if (itemId === 'vip_frame') {
        if (prev.vipUnlocked || prev.pointsBalance < 4500) return prev;
        return {
          ...prev,
          pointsBalance: prev.pointsBalance - 4500,
          vipUnlocked: true,
        };
      }
      if (itemId === 'bundle_survival') {
        if (prev.pointsBalance < 1850) return prev;
        return {
          ...prev,
          pointsBalance: prev.pointsBalance - 1850,
          freeHints: prev.freeHints + 3,
          streakShields: prev.streakShields + 3,
          eliminators: prev.eliminators + 4,
        };
      }
      if (itemId === 'bundle_turbo') {
        if (prev.pointsBalance < 2600) return prev;
        return addXpToStats(
          {
            ...prev,
            pointsBalance: prev.pointsBalance - 2600,
            xpBoostCharges: prev.xpBoostCharges + 8,
            pointBoostCharges: prev.pointBoostCharges + 8,
          },
          600
        );
      }
      if (itemId === 'bundle_master') {
        if (prev.pointsBalance < 5500) return prev;
        return {
          ...prev,
          pointsBalance: prev.pointsBalance - 5500,
          freeHints: prev.freeHints + 10,
          streakShields: prev.streakShields + 5,
          eliminators: prev.eliminators + 8,
          xpBoostCharges: prev.xpBoostCharges + 10,
          pointBoostCharges: prev.pointBoostCharges + 10,
        };
      }
      if (itemId === 'bundle_lightning') {
        if (prev.pointsBalance < 1800) return prev;
        return {
          ...prev,
          pointsBalance: prev.pointsBalance - 1800,
          freeHints: prev.freeHints + 4,
          xpBoostCharges: prev.xpBoostCharges + 4,
          pointBoostCharges: prev.pointBoostCharges + 4,
        };
      }
      if (itemId === 'bundle_arcade') {
        if (prev.pointsBalance < 3100) return prev;
        return {
          ...prev,
          pointsBalance: prev.pointsBalance - 3100,
          freeHints: prev.freeHints + 6,
          streakShields: prev.streakShields + 6,
          eliminators: prev.eliminators + 6,
          xpBoostCharges: prev.xpBoostCharges + 6,
        };
      }
      if (itemId === 'bundle_christmas') {
        if (prev.pointsBalance < 2900) return prev;
        return {
          ...prev,
          pointsBalance: prev.pointsBalance - 2900,
          freeHints: prev.freeHints + 8,
          streakShields: prev.streakShields + 8,
          eliminators: prev.eliminators + 8,
          xpBoostCharges: prev.xpBoostCharges + 8,
          pointBoostCharges: prev.pointBoostCharges + 8,
        };
      }
      return prev;
    });
    if (stats.soundEnabled) {
      playVictorySound();
    }
  };

  const handleUseEliminator = () => {
    if (activeModifiers.infiniteAmmo) return;
    updateAndPersistStats((prev) => ({
      ...prev,
      eliminators: Math.max(0, prev.eliminators - 1),
    }));
  };

  const handleRerollRound = () => {
    if (lastResult !== null) return;
    const hasUnlimitedSkips =
      activeModifiers.infiniteAmmo || activeModifiers.unlimitedSkips;
    if (!hasUnlimitedSkips && freeSkipsLeft <= 0) return;
    if (!hasUnlimitedSkips) {
      setFreeSkipsLeft((prev) => Math.max(0, prev - 1));
    }
    if (stats.soundEnabled) playHintSound();
    setRoundConfig(generateRound(difficulty, format, undefined, mode));
  };

  const handleNextRound = () => {
    const totalMatchRounds =
      matchType === 'marathon' ? 20 : adminConfig.roundsPerMatch;
    const isOutOfRounds =
      (matchType === 'rounds10' || matchType === 'marathon') &&
      roundNumber >= totalMatchRounds;
    const isOutOfLives =
      (matchType === 'survival' || matchType === 'sudden') && lives <= 0;
    const isOutOfBlitzTime =
      (matchType === 'blitz' || matchType === 'lightning') &&
      blitzRemainingMs <= 0;

    if (isOutOfRounds || isOutOfLives || isOutOfBlitzTime) {
      finalizeMatch(score, bestStreakInMatch);
      return;
    }

    setRoundNumber((prev) => prev + 1);
    setLastResult(null);
    setRoundConfig(generateRound(difficulty, format, undefined, mode));
  };

  const handleToggleSound = () => {
    updateAndPersistStats((prev) => ({
      ...prev,
      soundEnabled: !prev.soundEnabled,
    }));
  };

  const handleResetStats = () => {
    const reset = clearStats();
    clearActiveMatch();
    setMatchActive(false);
    setStats(reset);
  };

  const handleSaveAll = () => {
    saveStats(stats);
    saveAdminConfig(adminConfig);
    if (matchActive) {
      saveActiveMatch({
        mode,
        difficulty,
        format,
        matchType,
        roundNumber,
        lives,
        score,
        streak,
        bestStreakInMatch,
        elapsedMs: matchElapsedMs,
        blitzRemainingMs,
        roundConfig,
        lastResult,
        history,
      });
    }
  };

  const handleWarnPlayer = async (
    rawTarget: string,
    rawMessage: string
  ): Promise<{ ok: boolean; message: string }> => {
    if (!isSupremeOwner || !authUser) {
      return {
        ok: false,
        message: 'Solo el propietario puede emitir advertencias.',
      };
    }
    const cleaned = rawTarget.trim();
    if (cleaned.length < 2) {
      return {
        ok: false,
        message: 'Ingresa un correo de Google o UID válido.',
      };
    }
    if (
      cleaned.toLowerCase() === OWNER_ADMIN_EMAIL ||
      cleaned === authUser.uid
    ) {
      return {
        ok: false,
        message: 'No puedes enviar una advertencia a la cuenta del propietario.',
      };
    }

    try {
      const entry = await warnPlayerInCloud(authUser.uid, cleaned, rawMessage);
      setWarnedPlayers((prev) => {
        const filtered = prev.filter((item) => item.warnId !== entry.warnId);
        return [entry, ...filtered];
      });
      return {
        ok: true,
        message: `Advertencia #${entry.warningCount} enviada a ${entry.targetLabel}.`,
      };
    } catch (error) {
      console.error('Error warning player:', error);
      return {
        ok: false,
        message: 'No se pudo guardar la advertencia en Firestore.',
      };
    }
  };

  const handleToggleWarningActive = async (
    warnId: string,
    active: boolean
  ): Promise<void> => {
    if (!isSupremeOwner || !authUser) return;
    await toggleWarningStatusInCloud(authUser.uid, warnId, active);
    setWarnedPlayers((prev) =>
      prev.map((item) => (item.warnId === warnId ? { ...item, active } : item))
    );
  };

  const handleDeleteWarning = async (warnId: string): Promise<void> => {
    if (!isSupremeOwner) return;
    await deleteWarningInCloud(warnId);
    setWarnedPlayers((prev) => prev.filter((item) => item.warnId !== warnId));
  };

  const handleBanPlayer = async (
    rawTarget: string,
    rawReason: string
  ): Promise<{ ok: boolean; message: string }> => {
    if (!isSupremeOwner || !authUser) {
      return {
        ok: false,
        message: 'Solo el propietario tiene permiso para usar AddBan.',
      };
    }
    const cleaned = rawTarget.trim();
    if (cleaned.length < 2) {
      return {
        ok: false,
        message: 'Ingresa un correo de Google o UID válido.',
      };
    }
    if (
      cleaned.toLowerCase() === OWNER_ADMIN_EMAIL ||
      cleaned === authUser.uid
    ) {
      return {
        ok: false,
        message: 'No puedes aplicar AddBan a la cuenta del propietario.',
      };
    }

    try {
      const entry = await banPlayerInCloud(authUser.uid, cleaned, rawReason);
      setBannedPlayers((prev) => {
        const filtered = prev.filter((item) => item.banId !== entry.banId);
        return [entry, ...filtered];
      });
      return {
        ok: true,
        message: `AddBan aplicado a ${entry.targetLabel} al instante.`,
      };
    } catch (error) {
      console.error('Error banning player:', error);
      return {
        ok: false,
        message: 'No se pudo guardar el AddBan en Firestore.',
      };
    }
  };

  const handleToggleBanActive = async (
    banId: string,
    active: boolean
  ): Promise<void> => {
    if (!isSupremeOwner || !authUser) return;
    await toggleBanStatusInCloud(authUser.uid, banId, active);
    setBannedPlayers((prev) =>
      prev.map((item) => (item.banId === banId ? { ...item, active } : item))
    );
  };

  const handleDeleteBan = async (banId: string): Promise<void> => {
    if (!isSupremeOwner) return;
    await deleteBanInCloud(banId);
    setBannedPlayers((prev) => prev.filter((item) => item.banId !== banId));
  };

  const handleGiftPlayer = async (
    rawTarget: string,
    payload: GiftPayload
  ): Promise<{ ok: boolean; message: string }> => {
    if (!isSupremeOwner || !authUser) {
      return {
        ok: false,
        message: 'Solo el propietario tiene permiso para usar AddGift.',
      };
    }
    const cleaned = rawTarget.trim();
    if (cleaned.length < 2) {
      return {
        ok: false,
        message: 'Ingresa un correo de Google o UID válido.',
      };
    }
    const hasAnyReward =
      payload.points > 0 ||
      payload.xp > 0 ||
      payload.freeHints > 0 ||
      payload.streakShields > 0 ||
      payload.eliminators > 0 ||
      payload.unlockVip ||
      payload.unlockLiveDelta ||
      payload.unlockAdmin;

    if (!hasAnyReward) {
      return {
        ok: false,
        message: 'Incluye al menos una recompensa o desbloqueo en el regalo.',
      };
    }

    try {
      const entry = await sendPlayerGiftInCloud(authUser.uid, cleaned, payload);
      setGiftedPlayers((prev) => {
        const filtered = prev.filter((item) => item.giftBoxId !== entry.giftBoxId);
        return [entry, ...filtered];
      });
      return {
        ok: true,
        message: `Regalo #${entry.giftSeq} enviado a ${entry.targetLabel}.`,
      };
    } catch (error) {
      console.error('Error sending gift:', error);
      return {
        ok: false,
        message: 'No se pudo enviar el AddGift en Firestore.',
      };
    }
  };

  const handleDeleteGift = async (giftBoxId: string): Promise<void> => {
    if (!isSupremeOwner) return;
    await deletePlayerGiftInCloud(giftBoxId);
    setGiftedPlayers((prev) =>
      prev.filter((item) => item.giftBoxId !== giftBoxId)
    );
  };

  const resolveVerificationTarget = (
    rawQuery: string,
    explicitDisplayName?: string
  ): { uid: string; displayName: string } | null => {
    const cleaned = rawQuery.trim();
    if (!cleaned) return null;
    const lower = cleaned.toLowerCase();

    if (
      authUser &&
      (lower === 'yo' || lower === 'me' || lower === 'self' || lower === 'mi')
    ) {
      const selfName =
        explicitDisplayName?.trim() ||
        authUser.displayName ||
        authUser.email?.split('@')[0] ||
        'Jugador';
      return { uid: authUser.uid, displayName: selfName };
    }

    const fromRegistered = registeredPlayers.find(
      (p) =>
        p.uid === cleaned ||
        (Boolean(p.email) && p.email.toLowerCase() === lower) ||
        p.displayName.toLowerCase() === lower ||
        p.displayName.toLowerCase().replace(/\s+/g, '_') === lower
    );
    if (fromRegistered) {
      return {
        uid: fromRegistered.uid,
        displayName: explicitDisplayName?.trim() || fromRegistered.displayName,
      };
    }

    const fromPublic = publicPlayers.find(
      (p) =>
        p.uid === cleaned ||
        p.displayName.toLowerCase() === lower ||
        p.displayName.toLowerCase().replace(/\s+/g, '_') === lower
    );
    if (fromPublic) {
      return {
        uid: fromPublic.uid,
        displayName: explicitDisplayName?.trim() || fromPublic.displayName,
      };
    }

    if (authUser && (cleaned === authUser.uid || lower === resolvedAuthEmail)) {
      return {
        uid: authUser.uid,
        displayName:
          explicitDisplayName?.trim() ||
          authUser.displayName ||
          authUser.email?.split('@')[0] ||
          'Jugador',
      };
    }

    // Fallback: if input matches valid Firestore ID format (UID), allow direct assignment
    if (/^[a-zA-Z0-9_\-]+$/.test(cleaned) && cleaned.length >= 6) {
      return {
        uid: cleaned,
        displayName: explicitDisplayName?.trim() || `Jugador ${cleaned.slice(0, 6)}`,
      };
    }

    return null;
  };

  const handleVerifyPlayer = async (target: {
    uid?: string;
    targetQuery?: string;
    displayName?: string;
    style: VerificationBadgeStyle;
    label?: string;
  }): Promise<{ ok: boolean; message: string }> => {
    if (!authUser || (!isSupremeOwner && !isSignedInAdmin)) {
      return {
        ok: false,
        message:
          'Inicia sesión con tu cuenta de propietario o administrador para otorgar insignias de verificación.',
      };
    }
    const queryStr = target.uid || target.targetQuery || '';
    const resolved = resolveVerificationTarget(queryStr, target.displayName);
    if (!resolved) {
      return {
        ok: false,
        message:
          'No se encontró ese jugador. Selecciona uno de la lista o escribe su UID exacto / "yo".',
      };
    }
    const finalLabel = normalizeVerificationLabel(target.label, target.style);
    try {
      const saved = await grantVerificationInCloud(authUser.uid, {
        uid: resolved.uid,
        displayName: resolved.displayName,
        style: target.style,
        label: finalLabel,
      });
      setVerifiedPlayers((prev) => {
        const filtered = prev.filter((item) => item.uid !== saved.uid);
        return [saved, ...filtered];
      });
      return {
        ok: true,
        message: `Insignia "${saved.label}" otorgada a ${saved.displayName}.`,
      };
    } catch {
      return {
        ok: false,
        message:
          'No se pudo guardar la insignia en Firestore. Verifica tus permisos de administrador.',
      };
    }
  };

  const handleRevokeVerification = async (
    uid: string
  ): Promise<{ ok: boolean; message: string }> => {
    if (!authUser || (!isSupremeOwner && !isSignedInAdmin)) {
      return {
        ok: false,
        message:
          'Solo el propietario o un administrador pueden quitar insignias de verificación.',
      };
    }
    try {
      await revokeVerificationInCloud(uid);
      setVerifiedPlayers((prev) => prev.filter((item) => item.uid !== uid));
      return {
        ok: true,
        message: 'Insignia de verificación eliminada correctamente.',
      };
    } catch {
      return {
        ok: false,
        message: 'No se pudo quitar la insignia en Firestore.',
      };
    }
  };

  const handleClaimGift = async (gift: ActivePlayerGift): Promise<boolean> => {
    if (!authUser) return false;
    const giftKey = `${gift.giftBoxId}:${gift.giftSeq}`;
    if (claimedGiftKeysRef.current.has(giftKey)) return true;
    claimedGiftKeysRef.current.add(giftKey);
    try {
      await claimPlayerGiftInCloud(gift.giftBoxId);
      updateAndPersistStats((prev) => {
        let next: PlayerStats = {
          ...prev,
          pointsBalance: prev.pointsBalance + gift.points,
          freeHints: prev.freeHints + gift.freeHints,
          streakShields: prev.streakShields + gift.streakShields,
          eliminators: prev.eliminators + gift.eliminators,
          vipUnlocked: prev.vipUnlocked || gift.unlockVip,
          liveDeltaUnlocked: prev.liveDeltaUnlocked || gift.unlockLiveDelta,
          adminUnlocked: prev.adminUnlocked || gift.unlockAdmin,
        };
        if (gift.xp > 0) {
          next = addXpToStats(next, gift.xp);
        }
        return next;
      });
      setGiftedPlayers((prev) =>
        prev.map((item) =>
          item.giftBoxId === gift.giftBoxId ? { ...item, active: false } : item
        )
      );
      if (stats.soundEnabled) {
        playVictorySound();
      }
      return true;
    } catch (error) {
      claimedGiftKeysRef.current.delete(giftKey);
      console.error('Error claiming gift:', error);
      return false;
    }
  };

  const handleSendShopGift = async (payload: {
    friend: AcceptedFriendSummary;
    item: GiftableShopItem;
    message: string;
  }): Promise<{ ok: boolean; message: string }> => {
    if (!authUser) {
      return {
        ok: false,
        message: 'Debes iniciar sesión con Google para regalar a un amigo.',
      };
    }
    if (stats.pointsBalance < payload.item.price) {
      return {
        ok: false,
        message: 'No tienes suficientes puntos disponibles para este regalo.',
      };
    }
    try {
      await sendFriendGiftInCloud(authUser, {
        friendshipId: payload.friend.friendshipId,
        toUid: payload.friend.uid,
        toName: payload.friend.displayName,
        itemId: payload.item.id,
        itemTitle: payload.item.title,
        points: payload.item.points,
        freeHints: payload.item.freeHints,
        streakShields: payload.item.streakShields,
        eliminators: payload.item.eliminators,
        xp: payload.item.xp,
        xpBoostCharges: payload.item.xpBoostCharges,
        pointBoostCharges: payload.item.pointBoostCharges,
        unlockVip: payload.item.unlockVip,
        unlockLiveDelta: payload.item.unlockLiveDelta,
        unlockAdmin: payload.item.unlockAdmin,
        message: payload.message,
      });
      updateAndPersistStats((prev) => ({
        ...prev,
        pointsBalance: Math.max(0, prev.pointsBalance - payload.item.price),
      }));
      if (stats.soundEnabled) {
        playVictorySound();
      }
      return {
        ok: true,
        message: `¡Regalo enviado! ${payload.friend.displayName} recibirá «${payload.item.title}».`,
      };
    } catch (error) {
      console.error('Error sending friend gift:', error);
      return {
        ok: false,
        message:
          'No se pudo enviar el regalo. Verifica que ambos sean amigos aceptados.',
      };
    }
  };

  const handleClaimFriendGift = async (gift: FriendGift): Promise<boolean> => {
    if (!authUser) return false;
    if (claimedFriendGiftIdsRef.current.has(gift.giftId)) return true;
    claimedFriendGiftIdsRef.current.add(gift.giftId);
    try {
      await claimFriendGiftInCloud(gift.giftId);
      updateAndPersistStats((prev) => {
        let next: PlayerStats = {
          ...prev,
          pointsBalance: prev.pointsBalance + gift.points,
          freeHints: prev.freeHints + gift.freeHints,
          streakShields: prev.streakShields + gift.streakShields,
          eliminators: prev.eliminators + gift.eliminators,
          xpBoostCharges: prev.xpBoostCharges + gift.xpBoostCharges,
          pointBoostCharges: prev.pointBoostCharges + gift.pointBoostCharges,
          vipUnlocked: prev.vipUnlocked || gift.unlockVip,
          liveDeltaUnlocked: prev.liveDeltaUnlocked || gift.unlockLiveDelta,
          adminUnlocked: prev.adminUnlocked || gift.unlockAdmin,
        };
        if (gift.xp > 0) {
          next = addXpToStats(next, gift.xp);
        }
        return next;
      });
      if (stats.soundEnabled) {
        playVictorySound();
      }
      return true;
    } catch (error) {
      claimedFriendGiftIdsRef.current.delete(gift.giftId);
      console.error('Error claiming friend gift:', error);
      return false;
    }
  };

  const handleRefreshRegisteredPlayers = async (): Promise<void> => {
    if (!isSupremeOwner) return;
    setPlayersLoading(true);
    try {
      const [playerEntries, banEntries, warningEntries, giftEntries] =
        await Promise.all([
          listRegisteredPlayersFromCloud(),
          listOwnerBansFromCloud(),
          listOwnerWarningsFromCloud(),
          listOwnerGiftsFromCloud(),
        ]);
      setRegisteredPlayers(playerEntries);
      setBannedPlayers(banEntries);
      setWarnedPlayers(warningEntries);
      setGiftedPlayers(giftEntries);
    } catch {
      // Ignore offline errors
    } finally {
      setPlayersLoading(false);
    }
  };

  const handleRefreshPublicPlayers = async (): Promise<void> => {
    if (!authUser) return;
    setPublicPlayersLoading(true);
    try {
      const list = await listPublicPlayersFromCloud();
      setPublicPlayers(list);
    } catch {
      // Ignore offline errors
    } finally {
      setPublicPlayersLoading(false);
    }
  };

  const handleSendFriendRequest = async (target: {
    uid: string;
    displayName: string;
    photoURL?: string;
  }): Promise<{ ok: boolean; message: string }> => {
    if (!authUser) {
      return {
        ok: false,
        message: 'Inicia sesión con Google para añadir amigos.',
      };
    }
    try {
      const res = await sendFriendRequestInCloud(authUser, target);
      if (res.status === 'accepted') {
        return {
          ok: true,
          message: `Ya eres amigo de ${target.displayName}.`,
        };
      }
      return {
        ok: true,
        message: `Solicitud de amistad enviada a ${target.displayName}.`,
      };
    } catch (error) {
      console.error('Error sending friend request:', error);
      return {
        ok: false,
        message:
          'No se pudo enviar la solicitud. Asegúrate de que el jugador haya iniciado sesión recientemente.',
      };
    }
  };

  const handleAcceptFriendRequest = async (
    request: FriendRequest
  ): Promise<void> => {
    try {
      await respondFriendRequestInCloud(request.requestId, 'accepted');
    } catch (error) {
      console.error('Error accepting friend request:', error);
    }
  };

  const handleRejectFriendRequest = async (
    request: FriendRequest
  ): Promise<void> => {
    try {
      await respondFriendRequestInCloud(request.requestId, 'rejected');
    } catch (error) {
      console.error('Error rejecting friend request:', error);
    }
  };

  const handleDeleteFriendRequest = async (requestId: string): Promise<void> => {
    try {
      await deleteFriendRequestInCloud(requestId);
    } catch (error) {
      console.error('Error deleting friend request:', error);
    }
  };

  const handleSendChatMessage = async (
    roomId: string,
    text: string
  ): Promise<void> => {
    if (!authUser) return;
    await sendChatMessageInCloud(
      roomId,
      authUser,
      stats.level,
      isSupremeOwner,
      text
    );
  };

  const incomingPendingFriendRequests = authUser
    ? friendRequests.filter(
        (r) => r.status === 'pending' && r.toUid === authUser.uid
      )
    : [];
  const popupFriendRequests = incomingPendingFriendRequests.filter(
    (r) => !dismissedFriendRequestIds.includes(r.requestId)
  );

  const handleNavigate = (targetScreen: GameScreen) => {
    if (targetScreen === 'PLAYING' && !hasActiveMatch) {
      startNewGame();
      return;
    }
    setScreen(targetScreen);
  };

  const isAccountBanned = Boolean(authUser && activeBanStatus.banned);

  const handleExecuteCommand = async (raw: string): Promise<CommandResult> => {
    const trimmed = raw.trim();
    if (!trimmed.startsWith('/')) {
      return { ok: true, tone: 'info', text: `Tú: ${trimmed}` };
    }
    const body = trimmed.slice(1).trim();
    if (!body) {
      return {
        ok: false,
        tone: 'error',
        text: 'Escribe un comando después de /. Prueba /help.',
      };
    }

    const normCmd = (v: string) =>
      v
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');

    const parts = body.split(/\s+/);
    const cmdName = normCmd(parts[0]);
    const args = parts.slice(1);
    const spec = COMMAND_SPECS.find(
      (c) =>
        normCmd(c.name) === cmdName ||
        c.aliases?.some((a) => normCmd(a) === cmdName)
    );

    if (!spec) {
      return {
        ok: false,
        tone: 'error',
        text: `Comando desconocido "/${parts[0]}". Escribe /help para ver todos.`,
      };
    }

    const isAdminCmdAllowed =
      hasFreeAdminAccess ||
      (spec.name === 'players' && (isSupremeOwner || isSignedInAdmin));

    if (spec.ownerOnly && !isSupremeOwner) {
      return {
        ok: false,
        tone: 'error',
        text: `/${spec.name} requiere la cuenta del propietario.`,
      };
    }

    if (spec.adminOnly && !isAdminCmdAllowed) {
      return {
        ok: false,
        tone: 'error',
        text: `/${spec.name} requiere acceso al Admin Panel.`,
      };
    }

    const setSnowExplicit = (next: boolean) => {
      setSnowEnabled(next);
      try {
        window.localStorage.setItem('croma_christmas_snow_v1', next ? '1' : '0');
      } catch {
        // Ignore storage errors
      }
    };

    switch (spec.name) {
      case 'clear':
        return { ok: true, text: '', clearLogs: true };

      case 'help': {
        const target = args[0]?.toLowerCase();
        if (target) {
          const found = COMMAND_SPECS.find(
            (c) => c.name === target || c.aliases?.includes(target)
          );
          if (!found) {
            return {
              ok: false,
              tone: 'error',
              text: `No existe el comando "/${target}".`,
            };
          }
          const tag = found.adminOnly ? ' [ADMIN]' : '';
          return {
            ok: true,
            tone: 'info',
            text: `${found.usage}${tag} — ${found.description}`,
          };
        }
        const publicList = COMMAND_SPECS.filter((c) => !c.adminOnly)
          .map((c) => `/${c.name}`)
          .join(' ');
        const adminList = COMMAND_SPECS.filter((c) => c.adminOnly)
          .map((c) => `/${c.name}`)
          .join(' ');
        return {
          ok: true,
          tone: 'info',
          text: `Públicos: ${publicList}\nAdmin: ${adminList}`,
        };
      }

      case 'play': {
        const maybeMode = args[0]?.toLowerCase();
        if (maybeMode) {
          if (!ALL_VALID_MODES.includes(maybeMode as GameMode)) {
            return {
              ok: false,
              tone: 'error',
              text: `Modo inválido "${maybeMode}". Opciones: ${ALL_VALID_MODES.join(', ')}.`,
            };
          }
          startNewGame(maybeMode as GameMode, difficulty, format, matchType);
          return { ok: true, text: `Partida iniciada en modo ${maybeMode}.` };
        }
        startNewGame();
        return { ok: true, text: `Partida iniciada (${mode} · ${matchType}).` };
      }

      case 'mode': {
        const picked = args[0]?.toLowerCase();
        if (!picked || !ALL_VALID_MODES.includes(picked as GameMode)) {
          return {
            ok: false,
            tone: 'error',
            text: `Uso: /mode <${ALL_VALID_MODES.join('|')}>`,
          };
        }
        setMode(picked as GameMode);
        if (screen === 'PLAYING') {
          startNewGame(picked as GameMode, difficulty, format, matchType);
        }
        return { ok: true, text: `Modo cambiado a ${picked}.` };
      }

      case 'match': {
        const picked = args[0]?.toLowerCase();
        if (!picked || !ALL_VALID_MATCH_TYPES.includes(picked as MatchType)) {
          return {
            ok: false,
            tone: 'error',
            text: `Uso: /match <${ALL_VALID_MATCH_TYPES.join('|')}>`,
          };
        }
        setMatchType(picked as MatchType);
        if (screen === 'PLAYING') {
          startNewGame(mode, difficulty, format, picked as MatchType);
        }
        return { ok: true, text: `Formato de partida: ${picked}.` };
      }

      case 'difficulty': {
        const picked = args[0]?.toLowerCase();
        if (!picked || !ALL_VALID_DIFFICULTIES.includes(picked as Difficulty)) {
          return {
            ok: false,
            tone: 'error',
            text: `Uso: /difficulty <${ALL_VALID_DIFFICULTIES.join('|')}>`,
          };
        }
        setDifficulty(picked as Difficulty);
        if (screen === 'PLAYING') {
          startNewGame(mode, picked as Difficulty, format, matchType);
        }
        return { ok: true, text: `Dificultad cambiada a ${picked}.` };
      }

      case 'format': {
        const picked = args[0]?.toLowerCase();
        if (!picked || !ALL_VALID_FORMATS.includes(picked as ColorFormat)) {
          return {
            ok: false,
            tone: 'error',
            text: `Uso: /format <${ALL_VALID_FORMATS.join('|')}>`,
          };
        }
        setFormat(picked as ColorFormat);
        if (screen === 'PLAYING') {
          startNewGame(mode, difficulty, picked as ColorFormat, matchType);
        }
        return { ok: true, text: `Formato de color: ${picked.toUpperCase()}.` };
      }

      case 'random': {
        const rMode =
          ALL_VALID_MODES[Math.floor(Math.random() * ALL_VALID_MODES.length)];
        const rDiff =
          ALL_VALID_DIFFICULTIES[
            Math.floor(Math.random() * ALL_VALID_DIFFICULTIES.length)
          ];
        const rFmt =
          ALL_VALID_FORMATS[Math.floor(Math.random() * ALL_VALID_FORMATS.length)];
        const rMatch =
          ALL_VALID_MATCH_TYPES[
            Math.floor(Math.random() * ALL_VALID_MATCH_TYPES.length)
          ];
        startNewGame(rMode, rDiff, rFmt, rMatch);
        return {
          ok: true,
          text: `Partida aleatoria: ${rMode} · ${rDiff} · ${rFmt.toUpperCase()} · ${rMatch}.`,
        };
      }

      case 'shop':
        setScreen('SHOP');
        return { ok: true, text: 'Tienda Navideña abierta.' };

      case 'minigames':
        setScreen('MINIGAMES');
        return { ok: true, text: 'Zona de 21 minijuegos abierta.' };

      case 'stats':
        setScreen('STATS');
        return { ok: true, text: 'Estadísticas y logros abiertos.' };

      case 'top':
        setScreen('TOP');
        return { ok: true, text: 'Tabla de Top abierta.' };

      case 'rules':
        setScreen('RULES');
        return { ok: true, text: 'Reglas y guía abiertas.' };

      case 'intro':
        setScreen('INTRO');
        return { ok: true, text: 'Portada navideña abierta.' };

      case 'home':
        setScreen('TITLE_MENU');
        return { ok: true, text: 'Menú principal abierto.' };

      case 'theme': {
        const picked = args[0]?.toLowerCase() as ArenaThemeId | undefined;
        if (!picked || !ALL_VALID_THEMES.includes(picked)) {
          return {
            ok: false,
            tone: 'error',
            text: `Uso: /theme <${ALL_VALID_THEMES.join('|')}>`,
          };
        }
        const alreadyOwned = shopPerks.unlockedThemes.includes(picked);
        if (!alreadyOwned && !hasFreeAdminAccess) {
          return {
            ok: false,
            tone: 'error',
            text: `El tema "${picked}" aún no está desbloqueado. Cómpralo en /shop.`,
          };
        }
        updateAndPersistShopPerks((prev) => ({
          ...prev,
          unlockedThemes: Array.from(new Set([...prev.unlockedThemes, picked])),
          activeTheme: picked,
        }));
        const meta = ARENA_THEMES.find((t) => t.id === picked);
        return {
          ok: true,
          text: `Tema equipado: ${meta?.name ?? picked}.`,
        };
      }

      case 'snow': {
        const action = (args[0] ?? 'toggle').toLowerCase();
        if (action === 'on') {
          setSnowExplicit(true);
          return { ok: true, text: 'Nieve navideña activada.' };
        }
        if (action === 'off') {
          setSnowExplicit(false);
          return { ok: true, text: 'Nieve navideña desactivada.' };
        }
        if (action === 'toggle') {
          const next = !snowEnabled;
          setSnowExplicit(next);
          return {
            ok: true,
            text: next
              ? 'Nieve navideña activada.'
              : 'Nieve navideña desactivada.',
          };
        }
        return { ok: false, tone: 'error', text: 'Uso: /snow <on|off|toggle>' };
      }

      case 'sound': {
        const action = (args[0] ?? 'toggle').toLowerCase();
        if (action === 'on') {
          updateAndPersistStats((prev) => ({ ...prev, soundEnabled: true }));
          return { ok: true, text: 'Sonido activado.' };
        }
        if (action === 'off') {
          updateAndPersistStats((prev) => ({ ...prev, soundEnabled: false }));
          return { ok: true, text: 'Sonido desactivado.' };
        }
        if (action === 'toggle') {
          const next = !stats.soundEnabled;
          handleToggleSound();
          return {
            ok: true,
            text: next ? 'Sonido activado.' : 'Sonido desactivado.',
          };
        }
        return { ok: false, tone: 'error', text: 'Uso: /sound <on|off|toggle>' };
      }

      // Admin commands
      case 'admin': {
        if (screen === 'ADMIN') {
          setScreen(
            lastScreenBeforeAdminRef.current !== 'ADMIN'
              ? lastScreenBeforeAdminRef.current
              : hasActiveMatch
              ? 'PLAYING'
              : 'TITLE_MENU'
          );
          return { ok: true, text: 'Admin Panel cerrado.' };
        }
        lastScreenBeforeAdminRef.current = screen;
        setScreen('ADMIN');
        return { ok: true, text: 'Admin Panel abierto.' };
      }

      case 'players':
        setShowPlayersModal(true);
        void handleRefreshRegisteredPlayers();
        return { ok: true, text: 'Lista de jugadores abierta.' };

      case 'win':
        handleInstantWinRound();
        return { ok: true, text: 'Ronda ganada al instante.' };

      case 'winmatch':
        handleInstantWinMatch();
        return { ok: true, text: 'Partida ganada al instante.' };

      case 'skip':
        handleSkipRound();
        return { ok: true, text: 'Ronda saltada.' };

      case 'addpuntos': {
        const parsed = args.length > 0 ? parseFlexibleAmount(args[0]) : null;
        if (parsed === null) {
          return {
            ok: false,
            tone: 'error',
            text: 'Uso: /addpuntos <cantidad> (ej: 1, 10, 100, 1k, 10k, 100k, 1M, 10M, 100M, 1B, 1T, inf)',
          };
        }
        if (matchActive) {
          setScore((prev) => safeAddAmount(prev, parsed));
        }
        updateAndPersistStats((prev) => ({
          ...prev,
          pointsBalance: safeAddAmount(prev.pointsBalance, parsed),
        }));
        return {
          ok: true,
          text: `Puntos ${parsed >= 0 ? '+' : ''}${parsed.toLocaleString('es-ES')} (${formatShortAmount(parsed)}).`,
        };
      }

      case 'setpoints': {
        const parsed = args.length > 0 ? parseFlexibleAmount(args[0]) : null;
        if (parsed === null) {
          return {
            ok: false,
            tone: 'error',
            text: 'Uso: /setpoints <cantidad> (ej: 100, 1k, 10M, 100M, 1B, inf)',
          };
        }
        const safeAmount = Math.max(0, parsed);
        updateAndPersistStats((prev) => ({
          ...prev,
          pointsBalance: safeAmount,
        }));
        return {
          ok: true,
          text: `Balance fijado en ${safeAmount.toLocaleString('es-ES')} pts (${formatShortAmount(safeAmount)}).`,
        };
      }

      case 'xp': {
        const parsed = args.length > 0 ? parseFlexibleAmount(args[0]) : null;
        if (parsed === null) {
          return {
            ok: false,
            tone: 'error',
            text: 'Uso: /xp <cantidad> (ej: 100, 1k, 10M, 100M, inf)',
          };
        }
        const safeXp = Math.max(0, parsed);
        updateAndPersistStats((prev) => addXpToStats(prev, safeXp));
        return {
          ok: true,
          text: `XP +${safeXp.toLocaleString('es-ES')} (${formatShortAmount(safeXp)}).`,
        };
      }

      case 'level': {
        const delta = Number(args[0]);
        if (!Number.isFinite(delta) || args.length === 0) {
          return { ok: false, tone: 'error', text: 'Uso: /level <cantidad>' };
        }
        const safeLv = Math.round(delta);
        updateAndPersistStats((prev) => grantLevelsToStats(prev, safeLv));
        return { ok: true, text: `Nivel ${safeLv >= 0 ? '+' : ''}${safeLv}.` };
      }

      case 'addracha': {
        const parsed = args.length > 0 ? parseFlexibleAmount(args[0]) : null;
        if (parsed === null) {
          return {
            ok: false,
            tone: 'error',
            text: 'Uso: /addracha <cantidad> (ej: 1, 10, 100, 1k, 10k, 100k, 1M, 10M, 100M, 1B, 1T, inf)',
          };
        }
        const nextMatchStreak = matchActive
          ? safeAddAmount(streak, parsed)
          : 0;
        if (matchActive) {
          setStreak(nextMatchStreak);
          setBestStreakInMatch((prev) => Math.max(prev, nextMatchStreak));
        }
        updateAndPersistStats((prev) => ({
          ...prev,
          bestStreak: matchActive
            ? Math.max(prev.bestStreak, nextMatchStreak)
            : safeAddAmount(prev.bestStreak, parsed),
        }));
        return {
          ok: true,
          text: `Racha ${parsed >= 0 ? '+' : ''}${parsed.toLocaleString('es-ES')} (${formatShortAmount(parsed)}).`,
        };
      }

      case 'life':
        setLives((prev) => prev + 1);
        return { ok: true, text: 'Vida +1 añadida.' };

      case 'time': {
        const secs = Number(args[0]);
        if (!Number.isFinite(secs) || args.length === 0) {
          return { ok: false, tone: 'error', text: 'Uso: /time <segundos>' };
        }
        const msDelta = Math.round(secs * 1000);
        setBlitzRemainingMs((prev) =>
          Math.max(0, Math.min(180000, prev + msDelta))
        );
        return {
          ok: true,
          text: `Tiempo ${secs >= 0 ? '+' : ''}${Math.round(secs)}s (Blitz/Relámpago).`,
        };
      }

      case 'give': {
        const item = args[0]?.toLowerCase();
        const rawQty = args[1] !== undefined ? Number(args[1]) : 5;
        const qty =
          Number.isFinite(rawQty) && rawQty > 0 ? Math.min(999, Math.round(rawQty)) : 5;
        switch (item) {
          case 'hints':
            updateAndPersistStats((prev) => ({
              ...prev,
              freeHints: prev.freeHints + qty,
            }));
            return { ok: true, text: `+${qty} pistas gratis.` };
          case 'shields':
            updateAndPersistStats((prev) => ({
              ...prev,
              streakShields: prev.streakShields + qty,
            }));
            return { ok: true, text: `+${qty} escudos de racha.` };
          case 'bombs':
            updateAndPersistStats((prev) => ({
              ...prev,
              eliminators: prev.eliminators + qty,
            }));
            return { ok: true, text: `+${qty} eliminadores 50/50.` };
          case 'xpboost':
            updateAndPersistStats((prev) => ({
              ...prev,
              xpBoostCharges: prev.xpBoostCharges + qty,
            }));
            return { ok: true, text: `+${qty} potenciadores XP ×2.` };
          case 'ptsboost':
            updateAndPersistStats((prev) => ({
              ...prev,
              pointBoostCharges: prev.pointBoostCharges + qty,
            }));
            return { ok: true, text: `+${qty} potenciadores Pts ×2.` };
          case 'all':
            updateAndPersistStats((prev) => ({
              ...prev,
              freeHints: prev.freeHints + qty,
              streakShields: prev.streakShields + qty,
              eliminators: prev.eliminators + qty,
              xpBoostCharges: prev.xpBoostCharges + qty,
              pointBoostCharges: prev.pointBoostCharges + qty,
            }));
            return { ok: true, text: `+${qty} de cada ítem otorgado.` };
          default:
            return {
              ok: false,
              tone: 'error',
              text: 'Uso: /give <hints|shields|bombs|xpboost|ptsboost|all> [cantidad]',
            };
        }
      }

      case 'unlockall': {
        updateAndPersistStats((prev) => ({
          ...prev,
          adminUnlocked: true,
          liveDeltaUnlocked: true,
          vipUnlocked: true,
          pointsBalance: prev.pointsBalance + 25000,
          freeHints: prev.freeHints + 25,
          streakShields: prev.streakShields + 25,
          eliminators: prev.eliminators + 25,
          xpBoostCharges: prev.xpBoostCharges + 25,
          pointBoostCharges: prev.pointBoostCharges + 25,
        }));
        updateAndPersistShopPerks((prev) => ({
          ...prev,
          goldenAmulet: true,
          hueRadar: true,
          blitzPlusOneSec: true,
          xpMagnet: true,
          secondChancePerk: true,
          speedDemonPerk: true,
          unlockedThemes: [...ALL_VALID_THEMES],
        }));
        return {
          ok: true,
          text: 'Todo desbloqueado: VIP, LiveDelta, Admin, 6 perks, 11 temas y +25 000 pts.',
        };
      }

      case 'rivals': {
        const key = args[0];
        if (!key) {
          return {
            ok: false,
            tone: 'error',
            text: 'Uso: /rivals <mod|all|reset>',
          };
        }
        const lowered = key.toLowerCase();
        if (lowered === 'reset') {
          handleUpdateAdminModifiers({ ...DEFAULT_ADMIN_MODIFIERS });
          return { ok: true, text: 'Todos los modificadores desactivados.' };
        }
        if (lowered === 'all') {
          const allOn: AdminModifiers = {
            ...adminModifiers,
            scoreMultiplier: adminModifiers.scoreMultiplier,
          };
          for (const k of RIVAL_MODIFIER_KEYS) {
            allOn[k] = true;
          }
          handleUpdateAdminModifiers(allOn);
          return { ok: true, text: 'Todos los modificadores activados.' };
        }
        const matchKey = RIVAL_MODIFIER_KEYS.find(
          (k) => k.toLowerCase() === lowered
        );
        if (!matchKey) {
          return {
            ok: false,
            tone: 'error',
            text: `Modificador desconocido "${key}". Usa Tab tras /rivals para ver todos.`,
          };
        }
        const nextVal = !adminModifiers[matchKey];
        handleUpdateAdminModifiers({
          ...adminModifiers,
          [matchKey]: nextVal,
        });
        return {
          ok: true,
          text: `Mod "${matchKey}" ${nextVal ? 'ACTIVADO' : 'DESACTIVADO'}.`,
        };
      }

      case 'multiplier': {
        const num = Number(args[0]) as ScoreMultiplier;
        const valid: ScoreMultiplier[] = [1, 2, 5, 10, 25, 50, 100];
        if (!valid.includes(num)) {
          return {
            ok: false,
            tone: 'error',
            text: 'Uso: /multiplier <1|2|5|10|25|50|100>',
          };
        }
        handleUpdateAdminModifiers({
          ...adminModifiers,
          scoreMultiplier: num,
        });
        return { ok: true, text: `Multiplicador fijado en ×${num}.` };
      }

      case 'announce': {
        const message = args.join(' ').trim();
        if (!message) {
          return { ok: false, tone: 'error', text: 'Uso: /announce <texto>' };
        }
        handleUpdateAdminConfig({
          ...adminConfig,
          announcementEnabled: true,
          announcementText: message,
          announcementTone: 'highlight',
        });
        return { ok: true, text: `Anuncio publicado: "${message}".` };
      }

      case 'announceclear':
        handleUpdateAdminConfig({
          ...adminConfig,
          announcementEnabled: false,
          announcementText: '',
        });
        return { ok: true, text: 'Anuncio global ocultado y limpio.' };

      case 'resetdaily':
        updateAndPersistShopPerks((prev) => ({
          ...prev,
          lastDailyGiftDate: '',
          lastWheelSpinDate: '',
          lastScratchDate: '',
        }));
        updateAndPersistDailyQuests(() => ({
          dateKey: getTodayDateKey(),
          roundsWonToday: 0,
          matchesCompletedToday: 0,
          minigamePointsToday: 0,
          claimedIds: [],
        }));
        return {
          ok: true,
          text: 'Regalo diario, ruleta, rasca y misiones reiniciados.',
        };

      case 'save':
        handleSaveAll();
        return { ok: true, text: 'Progreso y configuración guardados.' };

      case 'rounds': {
        const val = Math.round(Number(args[0]));
        if (!Number.isFinite(val) || val < 1 || val > 50) {
          return { ok: false, tone: 'error', text: 'Uso: /rounds <1-50>' };
        }
        handleUpdateAdminConfig({ ...adminConfig, roundsPerMatch: val });
        return { ok: true, text: `Rondas por partida: ${val}.` };
      }

      case 'lives': {
        const val = Math.round(Number(args[0]));
        if (!Number.isFinite(val) || val < 1 || val > 20) {
          return { ok: false, tone: 'error', text: 'Uso: /lives <1-20>' };
        }
        handleUpdateAdminConfig({ ...adminConfig, survivalLives: val });
        return { ok: true, text: `Vidas iniciales en Supervivencia: ${val}.` };
      }

      case 'basepoints': {
        const val = Math.round(Number(args[0]));
        if (!Number.isFinite(val) || val < 10 || val > 10000) {
          return { ok: false, tone: 'error', text: 'Uso: /basepoints <10-10000>' };
        }
        handleUpdateAdminConfig({ ...adminConfig, basePoints: val });
        return { ok: true, text: `Puntos base por ronda: ${val}.` };
      }

      case 'hintpenalty': {
        const val = Math.round(Number(args[0]));
        if (!Number.isFinite(val) || val < 0 || val > 5000) {
          return { ok: false, tone: 'error', text: 'Uso: /hintpenalty <0-5000>' };
        }
        handleUpdateAdminConfig({ ...adminConfig, hintPenalty: val });
        return { ok: true, text: `Penalización por pista: ${val}.` };
      }

      case 'revealcode': {
        const action = (args[0] ?? 'toggle').toLowerCase();
        let next = !adminConfig.revealTargetCodeInPlay;
        if (action === 'on') next = true;
        else if (action === 'off') next = false;
        else if (action !== 'toggle') {
          return { ok: false, tone: 'error', text: 'Uso: /revealcode <on|off|toggle>' };
        }
        handleUpdateAdminConfig({
          ...adminConfig,
          revealTargetCodeInPlay: next,
        });
        return {
          ok: true,
          text: next
            ? 'Código objetivo visible durante la partida.'
            : 'Código objetivo oculto durante la partida.',
        };
      }

      case 'resetconfig':
        handleResetAdminConfig();
        return { ok: true, text: 'Configuración del Admin Panel restaurada.' };

      case 'unlockshop':
        updateAndPersistShopPerks((prev) => ({
          ...prev,
          goldenAmulet: true,
          hueRadar: true,
          blitzPlusOneSec: true,
          xpMagnet: true,
          secondChancePerk: true,
          speedDemonPerk: true,
          unlockedThemes: [...ALL_VALID_THEMES],
        }));
        return {
          ok: true,
          text: 'Todos los perks y los 11 temas de la Tienda desbloqueados.',
        };

      case 'archive': {
        const count = Math.round(Number(args[0] ?? 5));
        if (!Number.isFinite(count) || count < 1 || count > 50) {
          return { ok: false, tone: 'error', text: 'Uso: /archive <1-50>' };
        }
        updateAndPersistStats((prev) => {
          let nextColors = prev.discoveredColors;
          for (let i = 0; i < count; i += 1) {
            const h = (i * 43 + Math.floor(Math.random() * 25)) % 360;
            const hsl = { h, s: 72, l: 52 };
            const rgb = hslToRgb(hsl);
            nextColors = addDiscoveredColor(nextColors, {
              hex: rgbToHex(rgb),
              name: getSpanishColorName(hsl),
              rgbString: formatColorCode(rgb, hsl, 'rgb'),
              hslString: formatColorCode(rgb, hsl, 'hsl'),
              discoveredAt: new Date().toISOString(),
              mode,
            });
          }
          return { ...prev, discoveredColors: nextColors };
        });
        return { ok: true, text: `+${count} colores añadidos al archivo.` };
      }

      case 'color': {
        const rawHex = args[0]?.trim() ?? '';
        const cleanedHex = rawHex.replace(/^#/, '');
        if (!/^[0-9a-fA-F]{6}$/.test(cleanedHex)) {
          return {
            ok: false,
            tone: 'error',
            text: 'Uso: /color <#RRGGBB> [nombre]',
          };
        }
        const rgb: RGB = {
          r: parseInt(cleanedHex.slice(0, 2), 16),
          g: parseInt(cleanedHex.slice(2, 4), 16),
          b: parseInt(cleanedHex.slice(4, 6), 16),
        };
        const label = args.slice(1).join(' ').trim() || `#${cleanedHex.toUpperCase()}`;
        setLastResult(null);
        setRoundConfig(generateRound(difficulty, format, { rgb, name: label }, mode));
        return {
          ok: true,
          text: `Color objetivo inyectado: #${cleanedHex.toUpperCase()} (${label}).`,
        };
      }

      case 'addcode': {
        const rawCode = (args[0] ?? '').toUpperCase().trim();
        if (!rawCode || rawCode.length < 2) {
          return {
            ok: false,
            tone: 'error',
            text: 'Uso: /addcode <CODIGO> [puntos] [usos]',
          };
        }
        const rewardPoints =
          args[1] !== undefined && Number.isFinite(Number(args[1]))
            ? Math.max(0, Math.round(Number(args[1])))
            : 500;
        const maxUses =
          args[2] !== undefined && Number.isFinite(Number(args[2]))
            ? Math.max(1, Math.round(Number(args[2])))
            : 10;
        const res = await handleCreateRedeemCode({
          code: rawCode,
          active: true,
          maxUses,
          usesCount: 0,
          rewardPoints,
          rewardFreeHints: 0,
          rewardStreakShields: 0,
          rewardUnlockLiveDelta: false,
          rewardUnlockAdmin: false,
          requiredPoints: 0,
          requiredGames: 0,
          requiredItem: 'none',
        });
        return { ok: res.ok, text: res.message };
      }

      case 'togglecode': {
        const rawCode = (args[0] ?? '').toUpperCase().trim();
        const found = redeemCodes.find((c) => c.code.toUpperCase() === rawCode);
        if (!found) {
          return {
            ok: false,
            tone: 'error',
            text: `Código "${rawCode || '?'}" no encontrado.`,
          };
        }
        await handleToggleRedeemCodeActive(found.code);
        return {
          ok: true,
          text: `Código ${found.code} ${!found.active ? 'ACTIVADO' : 'DESACTIVADO'}.`,
        };
      }

      case 'delcode': {
        const rawCode = (args[0] ?? '').toUpperCase().trim();
        const found = redeemCodes.find((c) => c.code.toUpperCase() === rawCode);
        if (!found) {
          return {
            ok: false,
            tone: 'error',
            text: `Código "${rawCode || '?'}" no encontrado.`,
          };
        }
        await handleDeleteRedeemCode(found.code);
        return { ok: true, text: `Código ${found.code} eliminado.` };
      }

      case 'codes': {
        if (redeemCodes.length === 0) {
          return { ok: true, tone: 'info', text: 'No hay códigos creados.' };
        }
        const summary = redeemCodes
          .slice(0, 12)
          .map(
            (c) =>
              `${c.code} (${c.active ? 'ON' : 'OFF'} · ${c.rewardPoints}pts · ${c.usesCount}/${c.maxUses})`
          )
          .join(' | ');
        return { ok: true, tone: 'info', text: `Códigos: ${summary}` };
      }

      case 'addban': {
        const target = args[0] ?? '';
        if (!target) {
          return {
            ok: false,
            tone: 'error',
            text: 'Uso: /addban <jugador> <razón> <duración: 30s|5m|1h|7d|perm>',
          };
        }

        const parseDuration = (
          token: string
        ): { label: string; ms: number | null } | null => {
          const clean = token.trim().toLowerCase();
          if (clean === 'perm' || clean === 'permanente' || clean === 'permanent') {
            return { label: 'Permanente', ms: null };
          }
          const m = clean.match(/^(\d+)(s|m|h|d)$/);
          if (!m) return null;
          const amount = Number(m[1]);
          if (!Number.isFinite(amount) || amount <= 0) return null;
          const unit = m[2];
          if (unit === 's') {
            return {
              label: `${amount} ${amount === 1 ? 'segundo' : 'segundos'}`,
              ms: amount * 1000,
            };
          }
          if (unit === 'm') {
            return {
              label: `${amount} ${amount === 1 ? 'minuto' : 'minutos'}`,
              ms: amount * 60 * 1000,
            };
          }
          if (unit === 'h') {
            return {
              label: `${amount} ${amount === 1 ? 'hora' : 'horas'}`,
              ms: amount * 60 * 60 * 1000,
            };
          }
          return {
            label: `${amount} ${amount === 1 ? 'día' : 'días'}`,
            ms: amount * 24 * 60 * 60 * 1000,
          };
        };

        const rest = args.slice(1);
        let parsedDuration: { label: string; ms: number | null } | null = null;
        let reasonTokens = rest;

        if (rest.length > 0) {
          const maybeLast = parseDuration(rest[rest.length - 1]);
          if (maybeLast) {
            parsedDuration = maybeLast;
            reasonTokens = rest.slice(0, -1);
          }
        }

        const rawReasonText = reasonTokens
          .join(' ')
          .replace(/_/g, ' ')
          .trim();
        const baseReason = rawReasonText || 'Bloqueado desde la barra de comandos.';

        let durationSummary = '';
        if (parsedDuration) {
          if (parsedDuration.ms === null) {
            durationSummary = ' · Duración: Permanente';
          } else {
            const until = new Date(Date.now() + parsedDuration.ms);
            const isOverDay = parsedDuration.ms >= 24 * 60 * 60 * 1000;
            const untilText = until.toLocaleString('es-ES', {
              ...(isOverDay ? { day: '2-digit', month: '2-digit' } : {}),
              hour: '2-digit',
              minute: '2-digit',
              ...(parsedDuration.ms < 60 * 1000 ? { second: '2-digit' } : {}),
            });
            durationSummary = ` · Duración: ${parsedDuration.label} (hasta ${untilText})`;
          }
        }

        const finalReason = `${baseReason}${durationSummary}`.slice(0, 200);
        const res = await handleBanPlayer(target, finalReason);
        return {
          ok: res.ok,
          text: res.ok ? `${res.message}${durationSummary} · Razón: ${baseReason}` : res.message,
        };
      }

      case 'unban': {
        const query = (args[0] ?? '').trim().toLowerCase();
        if (!query) {
          return {
            ok: false,
            tone: 'error',
            text: 'Uso: /unban <correo|uid|banId>',
          };
        }
        const match = bannedPlayers.find(
          (b) =>
            b.banId.toLowerCase() === query ||
            b.targetLabel.toLowerCase() === query ||
            b.targetLabel.toLowerCase().includes(query)
        );
        if (!match) {
          return {
            ok: false,
            tone: 'error',
            text: `No se encontró AddBan para "${args[0]}".`,
          };
        }
        await handleToggleBanActive(match.banId, false);
        return { ok: true, text: `AddBan desactivado para ${match.targetLabel}.` };
      }

      case 'delban': {
        const query = (args[0] ?? '').trim().toLowerCase();
        if (!query) {
          return {
            ok: false,
            tone: 'error',
            text: 'Uso: /delban <correo|uid|banId>',
          };
        }
        const match = bannedPlayers.find(
          (b) =>
            b.banId.toLowerCase() === query ||
            b.targetLabel.toLowerCase() === query ||
            b.targetLabel.toLowerCase().includes(query)
        );
        if (!match) {
          return {
            ok: false,
            tone: 'error',
            text: `No se encontró AddBan para "${args[0]}".`,
          };
        }
        await handleDeleteBan(match.banId);
        return { ok: true, text: `AddBan eliminado para ${match.targetLabel}.` };
      }

      case 'bans': {
        if (bannedPlayers.length === 0) {
          return { ok: true, tone: 'info', text: 'No hay bloqueos (AddBan).' };
        }
        const list = bannedPlayers
          .slice(0, 12)
          .map((b) => `${b.targetLabel} (${b.active ? 'ACTIVO' : 'inactivo'})`)
          .join(' | ');
        return { ok: true, tone: 'info', text: `AddBans: ${list}` };
      }

      case 'añadiradvertencia': {
        const target = args[0] ?? '';
        const message =
          args.slice(1).join(' ').replace(/_/g, ' ').trim() ||
          'Advertencia oficial del propietario.';
        if (!target) {
          return {
            ok: false,
            tone: 'error',
            text: 'Uso: /añadiradvertencia <jugador> <mensaje>',
          };
        }
        const res = await handleWarnPlayer(target, message);
        return { ok: res.ok, text: res.message };
      }

      case 'unwarn': {
        const query = (args[0] ?? '').trim().toLowerCase();
        if (!query) {
          return {
            ok: false,
            tone: 'error',
            text: 'Uso: /unwarn <correo|uid|warnId>',
          };
        }
        const match = warnedPlayers.find(
          (w) =>
            w.warnId.toLowerCase() === query ||
            w.targetLabel.toLowerCase() === query ||
            w.targetLabel.toLowerCase().includes(query)
        );
        if (!match) {
          return {
            ok: false,
            tone: 'error',
            text: `No se encontró advertencia para "${args[0]}".`,
          };
        }
        await handleToggleWarningActive(match.warnId, false);
        return {
          ok: true,
          text: `Advertencia desactivada para ${match.targetLabel}.`,
        };
      }

      case 'delwarn': {
        const query = (args[0] ?? '').trim().toLowerCase();
        if (!query) {
          return {
            ok: false,
            tone: 'error',
            text: 'Uso: /delwarn <correo|uid|warnId>',
          };
        }
        const match = warnedPlayers.find(
          (w) =>
            w.warnId.toLowerCase() === query ||
            w.targetLabel.toLowerCase() === query ||
            w.targetLabel.toLowerCase().includes(query)
        );
        if (!match) {
          return {
            ok: false,
            tone: 'error',
            text: `No se encontró advertencia para "${args[0]}".`,
          };
        }
        await handleDeleteWarning(match.warnId);
        return {
          ok: true,
          text: `Advertencia eliminada para ${match.targetLabel}.`,
        };
      }

      case 'warnings': {
        if (warnedPlayers.length === 0) {
          return { ok: true, tone: 'info', text: 'No hay advertencias.' };
        }
        const list = warnedPlayers
          .slice(0, 12)
          .map(
            (w) =>
              `${w.targetLabel} (#${w.warningCount} · ${w.active ? 'ACTIVA' : 'inactiva'})`
          )
          .join(' | ');
        return { ok: true, tone: 'info', text: `Advertencias: ${list}` };
      }

      case 'addgift': {
        const target = args[0] ?? '';
        if (!target) {
          return {
            ok: false,
            tone: 'error',
            text: 'Uso: /addgift <correo|uid> [puntos] [mensaje]',
          };
        }
        const maybePts = args[1] !== undefined ? Number(args[1]) : NaN;
        const hasNumericPts = Number.isFinite(maybePts) && maybePts >= 0;
        const points = hasNumericPts ? Math.round(maybePts) : 1000;
        const message =
          (hasNumericPts ? args.slice(2) : args.slice(1))
            .join(' ')
            .replace(/_/g, ' ')
            .trim() || '¡Regalo navideño del propietario!';
        const res = await handleGiftPlayer(target, {
          points,
          freeHints: hasNumericPts ? 0 : 2,
          streakShields: hasNumericPts ? 0 : 1,
          eliminators: 0,
          xp: hasNumericPts ? 0 : 250,
          unlockVip: false,
          unlockLiveDelta: false,
          unlockAdmin: false,
          message,
        });
        return { ok: res.ok, text: res.message };
      }

      case 'delgift': {
        const query = (args[0] ?? '').trim().toLowerCase();
        if (!query) {
          return {
            ok: false,
            tone: 'error',
            text: 'Uso: /delgift <correo|uid|giftBoxId>',
          };
        }
        const match = giftedPlayers.find(
          (g) =>
            g.giftBoxId.toLowerCase() === query ||
            g.targetLabel.toLowerCase() === query ||
            g.targetLabel.toLowerCase().includes(query)
        );
        if (!match) {
          return {
            ok: false,
            tone: 'error',
            text: `No se encontró regalo para "${args[0]}".`,
          };
        }
        await handleDeleteGift(match.giftBoxId);
        return { ok: true, text: `Regalo eliminado para ${match.targetLabel}.` };
      }

      case 'gifts': {
        if (giftedPlayers.length === 0) {
          return { ok: true, tone: 'info', text: 'No hay regalos enviados.' };
        }
        const list = giftedPlayers
          .slice(0, 12)
          .map((g) => `${g.targetLabel} (#${g.giftSeq} · ${g.points}pts)`)
          .join(' | ');
        return { ok: true, tone: 'info', text: `Regalos: ${list}` };
      }

      case 'addadmin': {
        const email = (args[0] ?? '').trim().toLowerCase();
        if (!email || !email.includes('@')) {
          return { ok: false, tone: 'error', text: 'Uso: /addadmin <correo>' };
        }
        const existing = adminConfig.adminUsers.map((e) => e.toLowerCase());
        if (existing.includes(email)) {
          return { ok: false, tone: 'error', text: `${email} ya es admin.` };
        }
        handleUpdateAdminConfig({
          ...adminConfig,
          adminUsers: [...adminConfig.adminUsers, email],
        });
        return { ok: true, text: `${email} añadido como administrador.` };
      }

      case 'removeadmin': {
        const email = (args[0] ?? '').trim().toLowerCase();
        if (!email) {
          return { ok: false, tone: 'error', text: 'Uso: /removeadmin <correo>' };
        }
        if (email === OWNER_ADMIN_EMAIL) {
          return {
            ok: false,
            tone: 'error',
            text: 'No puedes quitar al propietario supremo.',
          };
        }
        const nextList = adminConfig.adminUsers.filter(
          (e) => e.toLowerCase() !== email
        );
        if (nextList.length === adminConfig.adminUsers.length) {
          return {
            ok: false,
            tone: 'error',
            text: `${email} no estaba en la lista de admins.`,
          };
        }
        handleUpdateAdminConfig({ ...adminConfig, adminUsers: nextList });
        return { ok: true, text: `${email} quitado de la lista de admins.` };
      }

      case 'addadminpanel': {
        const target = (args[0] ?? '').trim();
        if (!target) {
          return {
            ok: false,
            tone: 'error',
            text: 'Uso: /addadminpanel <jugador> [mensaje]',
          };
        }
        const message =
          args.slice(1).join(' ').replace(/_/g, ' ').trim() ||
          '¡Tienes acceso desbloqueado al Admin Panel!';
        const res = await handleGiftPlayer(target, {
          points: 0,
          freeHints: 0,
          streakShields: 0,
          eliminators: 0,
          xp: 0,
          unlockVip: false,
          unlockLiveDelta: false,
          unlockAdmin: true,
          message,
        });
        let addedToAdmins = false;
        if (target.includes('@')) {
          const email = target.toLowerCase();
          if (
            !adminConfig.adminUsers.some((e) => e.toLowerCase() === email)
          ) {
            handleUpdateAdminConfig({
              ...adminConfig,
              adminUsers: [...adminConfig.adminUsers, email],
            });
            addedToAdmins = true;
          }
        }
        if (!res.ok) {
          return { ok: false, text: res.message };
        }
        return {
          ok: true,
          text: addedToAdmins
            ? `Admin Panel otorgado a ${target} (rol de admin + regalo enviado).`
            : `Admin Panel otorgado a ${target} (regalo de desbloqueo enviado).`,
        };
      }

      case 'addtop': {
        const rawTarget = (args[0] ?? '').trim();
        const rawScore = Number(args[1]);
        if (!rawTarget || args.length < 2 || !Number.isFinite(rawScore) || rawScore < 0) {
          return {
            ok: false,
            tone: 'error',
            text: 'Uso: /addtop <jugador|nombre> <puntos> [nota]',
          };
        }
        const cleanName = rawTarget.replace(/_/g, ' ');
        const note = args.slice(2).join(' ').replace(/_/g, ' ').trim() || undefined;
        handleAddTopEntry(cleanName, rawScore, note);
        if (screen !== 'PLAYING') {
          setScreen('TOP');
        }
        return {
          ok: true,
          text: `Añadido a la Tabla de Top: ${cleanName} (${Math.round(rawScore).toLocaleString('es-ES')} pts)${note ? ` · ${note}` : ''}.`,
        };
      }

      case 'removetop': {
        const query = args.join(' ').replace(/_/g, ' ').trim().toLowerCase();
        if (!query) {
          return { ok: false, tone: 'error', text: 'Uso: /removetop <nombre>' };
        }
        const found = customTopEntries.find(
          (entry) =>
            entry.name.toLowerCase() === query ||
            entry.name.toLowerCase().includes(query)
        );
        if (!found) {
          return {
            ok: false,
            tone: 'error',
            text: `No se encontró "${query}" en el Top oficial.`,
          };
        }
        handleRemoveTopEntry(found.id);
        return { ok: true, text: `Quitado del Top: ${found.name}.` };
      }

      case 'cleartop':
        saveCustomTopEntries([]);
        return {
          ok: true,
          text: 'Registros manuales de la Tabla de Top limpiados.',
        };

      case 'giveverification': {
        const rawTarget = (args[0] ?? '').trim();
        if (!rawTarget) {
          return {
            ok: false,
            tone: 'error',
            text: 'Uso: /giveverification <jugador|yo> [estilo] [etiqueta]',
          };
        }
        const parsedStyle =
          parseVerificationStyle(args[1]) ?? DEFAULT_VERIFICATION_STYLE;
        const customLabel =
          args.length >= 3
            ? args.slice(2).join(' ').replace(/_/g, ' ').trim()
            : args.length === 2 && !parseVerificationStyle(args[1])
            ? args.slice(1).join(' ').replace(/_/g, ' ').trim()
            : undefined;
        const res = await handleVerifyPlayer({
          targetQuery: rawTarget,
          style: parsedStyle,
          label: customLabel,
        });
        return {
          ok: res.ok,
          tone: res.ok ? 'ok' : 'error',
          text: res.message,
        };
      }

      case 'removeverification': {
        const rawTarget = (args[0] ?? '').trim();
        if (!rawTarget) {
          return {
            ok: false,
            tone: 'error',
            text: 'Uso: /removeverification <jugador|UID>',
          };
        }
        const lower = rawTarget.toLowerCase();
        const foundVerified =
          verifiedPlayers.find(
            (v) =>
              v.uid === rawTarget ||
              v.displayName.toLowerCase() === lower ||
              v.displayName.toLowerCase().replace(/\s+/g, '_') === lower
          ) ?? resolveVerificationTarget(rawTarget);
        if (!foundVerified) {
          return {
            ok: false,
            tone: 'error',
            text: `No se encontró un jugador verificado con "${rawTarget}".`,
          };
        }
        const res = await handleRevokeVerification(foundVerified.uid);
        return {
          ok: res.ok,
          tone: res.ok ? 'ok' : 'error',
          text: res.message,
        };
      }

      case 'owner': {
        const ownerCmds = COMMAND_SPECS.filter((c) => c.ownerOnly)
          .map((c) => `/${c.name}`)
          .join(' ');
        return {
          ok: true,
          tone: 'info',
          text: `Comandos exclusivos de Owner:\n${ownerCmds}`,
        };
      }

      default:
        return {
          ok: false,
          tone: 'error',
          text: `Comando "/${spec.name}" no disponible.`,
        };
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F8F6] text-[#121417] pb-14">
      <HolidayOverlay
        enabled={snowEnabled && !showVideoIntro}
        zIndexClass="z-10"
        density="subtle"
      />
      <div
        className={
          isAccountBanned
            ? 'relative z-20 min-h-screen flex flex-col pointer-events-none select-none opacity-65'
            : 'relative z-20 min-h-screen flex flex-col'
        }
        aria-hidden={isAccountBanned ? true : undefined}
      >
      <TopBar
        currentScreen={screen}
        activeSocialTab={socialTab}
        pendingFriendRequestsCount={incomingPendingFriendRequests.length}
        hasActiveMatch={hasActiveMatch}
        showGoogleLogo={!showVideoIntro}
        showPlayersButton={hasFreeAdminAccess || isSupremeOwner || isSignedInAdmin}
        playersCount={registeredPlayers.length}
        onOpenPlayers={() => {
          setShowPlayersModal(true);
          if (isSupremeOwner) {
            void handleRefreshRegisteredPlayers();
          }
        }}
        onOpenSocial={(tab) => {
          setSocialTab(tab);
          setScreen('SOCIAL');
          if (authUser) {
            void handleRefreshPublicPlayers();
          }
        }}
        onNavigate={handleNavigate}
        onNewGame={() => startNewGame()}
      />

      <StudioStatusBar
        pointsBalance={stats.pointsBalance}
        level={stats.level}
        bestStreak={stats.bestStreak}
        vipUnlocked={stats.vipUnlocked}
        snowEnabled={snowEnabled}
        onToggleSnow={handleToggleSnow}
        authUser={authUser}
        authBusy={authBusy}
        onOpenShop={() => setScreen('SHOP')}
        onOpenAccountStats={() => setShowAccountModal(true)}
        onSignInGoogle={() => void handleSignInWithGoogle()}
        onSignOut={() => void handleSignOut()}
      />

      {authNotice && (
        <div className="bg-[#FEF2F2] border-b border-[#FECACA] text-[#991B1B]">
          <div className="max-w-[1140px] mx-auto px-4 sm:px-6 py-2 flex items-center justify-between gap-3 text-xs">
            <span>{authNotice}</span>
            <button
              type="button"
              onClick={() => setAuthNotice(null)}
              className="font-semibold underline cursor-pointer"
            >
              Cerrar
            </button>
          </div>
        </div>
      )}

      {authUser && activeWarningStatus.warned && !activeBanStatus.banned && (
        <div className="bg-[#FFFBEB] border-b border-[#FCD34D] text-[#78350F]">
          <div className="max-w-[1140px] mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0" />
              <span className="font-bold text-[#92400E] shrink-0">
                Tu cuenta está moderada · Advertencia (
                {activeWarningStatus.warningCount}×):
              </span>
              <span className="truncate sm:whitespace-normal">
                {activeWarningStatus.message}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setWarningModalDismissed(false)}
              className="font-semibold text-[#92400E] underline underline-offset-2 shrink-0 cursor-pointer"
            >
              Ver detalle
            </button>
          </div>
        </div>
      )}

      {adminConfig.announcementEnabled &&
        adminConfig.announcementText.trim().length > 0 &&
        !announcementDismissed && (
          <AnnouncementBanner
            text={adminConfig.announcementText}
            tone={adminConfig.announcementTone}
            onDismiss={() => setAnnouncementDismissed(true)}
          />
        )}

      {achievementBanner && (
        <div className="bg-[#121417] text-white border-b border-white/10">
          <div className="max-w-[1140px] mx-auto px-4 sm:px-6 py-2 flex items-center justify-between gap-3 text-xs">
            <span className="font-semibold text-[#FBBC05]">
              {achievementBanner}
            </span>
            <button
              type="button"
              onClick={() => {
                setAchievementBanner(null);
                setScreen('STATS');
              }}
              className="font-medium text-white underline underline-offset-2 cursor-pointer"
            >
              Ver logros
            </button>
          </div>
        </div>
      )}

      <div className="flex-1">
        {screen === 'INTRO' && (
          <IntroView
            key={String(showVideoIntro)}
            skipIntro={stats.skipIntro}
            authUser={authUser}
            authBusy={authBusy}
            welcomeBonusClaimed={welcomeBonusClaimed}
            onClaimWelcomeBonus={() => {
              if (welcomeBonusClaimed) return;
              setWelcomeBonusClaimed(true);
              try {
                window.localStorage.setItem('croma_welcome_bonus_v1', '1');
              } catch {
                // Ignore
              }
              if (stats.soundEnabled) playVictorySound();
              updateAndPersistStats((prev) =>
                addXpToStats(
                  { ...prev, pointsBalance: prev.pointsBalance + 150 },
                  50
                )
              );
            }}
            onSignInGoogle={() => void handleSignInWithGoogle()}
            onToggleSkipIntro={(skip) =>
              updateAndPersistStats((prev) => ({ ...prev, skipIntro: skip }))
            }
            onContinueToSetup={() => setScreen('TITLE_MENU')}
            onQuickPlay={() =>
              hasActiveMatch ? setScreen('PLAYING') : startNewGame()
            }
            onReplayVideoIntro={() => setShowVideoIntro(true)}
          />
        )}

        {screen === 'TITLE_MENU' && (
          <TitleMenu
            mode={mode}
            difficulty={difficulty}
            format={format}
            matchType={matchType}
            roundsPerMatch={adminConfig.roundsPerMatch}
            stats={stats}
            dailyQuests={dailyQuests}
            canSpinWheel={shopPerks.lastWheelSpinDate !== getTodayDateKey()}
            onSpinColorWheel={handleSpinColorWheel}
            canScratchCard={shopPerks.lastScratchDate !== getTodayDateKey()}
            onScratchCard={handleScratchCard}
            onChangeMode={setMode}
            onChangeDifficulty={setDifficulty}
            onChangeFormat={setFormat}
            onChangeMatchType={setMatchType}
            onStartGame={() => startNewGame()}
            onStartRandomGame={() => {
              const allModes: GameMode[] = [
                'classic',
                'reverse',
                'mixer',
                'harmony',
                'memory',
                'contrast',
                'gradient',
                'temperature',
                'sequence',
                'inverse',
              ];
              const allFormats: MatchType[] = [
                'rounds10',
                'marathon',
                'survival',
                'blitz',
                'lightning',
                'sudden',
              ];
              const pickedMode =
                allModes[Math.floor(Math.random() * allModes.length)];
              const pickedMatchType =
                allFormats[Math.floor(Math.random() * allFormats.length)];
              startNewGame(pickedMode, difficulty, format, pickedMatchType);
            }}
            onStartDailyChallenge={(rgb, name) =>
              startNewGame(mode, difficulty, format, matchType, { rgb, name })
            }
            onClaimDailyQuest={handleClaimDailyQuest}
            onOpenRules={() => setScreen('RULES')}
            onOpenIntro={() => setScreen('INTRO')}
            onOpenShop={() => setScreen('SHOP')}
            onOpenStats={() => setScreen('STATS')}
          />
        )}

        {screen === 'PLAYING' && (
          <GameArena
            mode={mode}
            difficulty={difficulty}
            matchType={matchType}
            roundNumber={roundNumber}
            totalRounds={
              matchType === 'marathon' ? 20 : adminConfig.roundsPerMatch
            }
            lives={lives}
            maxLives={
              adminConfig.survivalLives +
              ((matchType === 'survival' || matchType === 'sudden') &&
              shopPerks.secondChancePerk
                ? 1
                : 0)
            }
            score={score}
            streak={streak}
            elapsedMs={matchElapsedMs}
            blitzRemainingMs={blitzRemainingMs}
            historyCount={history.length}
            correctCount={history.filter((r) => r.isCorrect).length}
            freeSkipsLeft={freeSkipsLeft}
            isDailyChallenge={isDailyChallenge}
            hintPenalty={adminConfig.hintPenalty}
            freeHints={stats.freeHints}
            eliminators={stats.eliminators}
            xpBoostCharges={stats.xpBoostCharges}
            pointBoostCharges={stats.pointBoostCharges}
            liveDeltaUnlocked={stats.liveDeltaUnlocked}
            revealTargetNameInPlay={adminConfig.revealTargetCodeInPlay}
            hueRadarActive={shopPerks.hueRadar || hasFreeAdminAccess}
            arenaTheme={shopPerks.activeTheme}
            soundEnabled={stats.soundEnabled}
            adminModifiers={activeModifiers}
            roundConfig={roundConfig}
            lastResult={lastResult}
            onToggleSound={handleToggleSound}
            onSelectOption={handleSelectOption}
            onSubmitMixer={handleSubmitMixer}
            onNextRound={handleNextRound}
            onRerollRound={handleRerollRound}
            onFinishEndlessMatch={() => finalizeMatch(score, bestStreakInMatch)}
            onUseHintSound={() => {
              if (stats.soundEnabled) playHintSound();
            }}
            onUseEliminator={handleUseEliminator}
            onOpenAdmin={
              hasFreeAdminAccess ? () => setScreen('ADMIN') : undefined
            }
            isPaused={gamePaused}
            onTogglePause={() => setGamePaused((prev) => !prev)}
            onRestartMatch={() => startNewGame()}
            onExitToMenu={() => {
              setGamePaused(false);
              setScreen('TITLE_MENU');
            }}
            activeWarningStatus={authUser ? activeWarningStatus : undefined}
            activeBanStatus={authUser ? activeBanStatus : undefined}
            onOpenWarningDetails={() => setWarningModalDismissed(false)}
          />
        )}

        {screen === 'GAME_OVER' && (
          <GameOverView
            mode={mode}
            score={score}
            bestStreakInMatch={bestStreakInMatch}
            isNewRecord={isNewRecord}
            matchDurationMs={lastMatchDurationMs}
            timeBonusEarned={lastTimeBonus}
            previousMaxTimeMs={lastPreviousMaxTimeMs}
            currentTimeEntryId={lastTimeEntryId}
            topTimes={stats.topTimes}
            history={history}
            onPlayAgain={() => startNewGame()}
            onChangeMode={() => setScreen('TITLE_MENU')}
            onPlayRandom={() => {
              const allModes: GameMode[] = [
                'classic',
                'reverse',
                'mixer',
                'harmony',
                'memory',
                'contrast',
                'gradient',
                'temperature',
                'sequence',
                'inverse',
              ];
              const pickedMode =
                allModes[Math.floor(Math.random() * allModes.length)];
              startNewGame(pickedMode, difficulty, format, matchType);
            }}
          />
        )}

        {screen === 'SHOP' && (
          <ShopView
            stats={
              hasFreeAdminAccess ? { ...stats, adminUnlocked: true } : stats
            }
            shopPerks={shopPerks}
            lastCrateReward={lastCrateReward}
            onClaimDailyGift={handleClaimDailyGift}
            onBuyOrEquipTheme={handleBuyOrEquipTheme}
            onBuyItem={handleBuyShopItem}
            onRedeemCode={handleRedeemCode}
            onOpenAdmin={() => setScreen('ADMIN')}
            onStartGame={() => startNewGame()}
            friendCount={
              authUser
                ? friendRequests.filter(
                    (r) =>
                      r.status === 'accepted' &&
                      (r.fromUid === authUser.uid || r.toUid === authUser.uid)
                  ).length
                : 0
            }
            onOpenGiftModal={(itemId) => {
              setShopGiftInitialItemId(itemId ?? null);
              setShowShopGiftModal(true);
            }}
          />
        )}

        {screen === 'MINIGAMES' && (
          <MiniGamesView
            soundEnabled={stats.soundEnabled}
            onEarnPoints={(pts) => {
              const rawXp = Math.round(
                Math.max(10, Math.round(pts / 4)) *
                  (activeModifiers.infiniteXp ? 5 : 1) *
                  (activeModifiers.ultraXp10 ? 10 : 1) *
                  (shopPerks.xpMagnet ? 1.5 : 1)
              );
              updateAndPersistDailyQuests((prev) => ({
                ...prev,
                minigamePointsToday: prev.minigamePointsToday + pts,
              }));
              updateAndPersistStats((prev) =>
                addXpToStats(
                  {
                    ...prev,
                    pointsBalance: prev.pointsBalance + pts,
                  },
                  rawXp
                )
              );
            }}
            onOpenShop={() => setScreen('SHOP')}
          />
        )}

        {screen === 'STATS' && (
          <StatsArchiveView
            stats={stats}
            authUser={authUser}
            onResetStats={handleResetStats}
            onStartGame={() => startNewGame()}
          />
        )}

        {screen === 'TOP' && (
          <TopLeaderboardView
            customEntries={customTopEntries}
            registeredPlayers={registeredPlayers}
            playerStats={stats}
            currentPlayerName={
              authUser?.displayName || authUser?.email || 'Tú'
            }
            isOwner={isSupremeOwner}
            playersLoading={playersLoading}
            onRefreshPlayers={() => void handleRefreshRegisteredPlayers()}
            onRemoveCustomEntry={handleRemoveTopEntry}
            onAddManualEntry={handleAddTopEntry}
            onStartGame={() => startNewGame()}
            verifiedPlayers={verifiedPlayers}
          />
        )}

        {screen === 'SOCIAL' && (
          <SocialView
            authUser={authUser}
            authBusy={authBusy}
            isSupremeOwner={isSupremeOwner}
            activeTab={socialTab}
            onTabChange={setSocialTab}
            publicPlayers={publicPlayers}
            publicPlayersLoading={publicPlayersLoading}
            onRefreshPublicPlayers={handleRefreshPublicPlayers}
            friendRequests={friendRequests}
            activeChatRoomId={activeChatRoomId}
            onSelectChatRoom={setActiveChatRoomId}
            chatMessages={chatMessages}
            onSendChatMessage={handleSendChatMessage}
            onSendFriendRequest={handleSendFriendRequest}
            onAcceptFriendRequest={handleAcceptFriendRequest}
            onRejectFriendRequest={handleRejectFriendRequest}
            onDeleteFriendRequest={handleDeleteFriendRequest}
            onSignInGoogle={() => void handleSignInWithGoogle()}
            verifiedPlayers={verifiedPlayers}
          />
        )}

        {screen === 'RULES' && (
          <RulesView onStartGame={() => startNewGame()} />
        )}

        {screen === 'ADMIN' &&
          (hasFreeAdminAccess ? (
            <AdminView
              adminConfig={adminConfig}
              adminModifiers={adminModifiers}
              stats={stats}
              redeemCodes={redeemCodes}
              isSignedIn={Boolean(authUser)}
              authBusy={authBusy}
              isSupremeOwner={isSupremeOwner}
              bannedPlayers={bannedPlayers}
              warnedPlayers={warnedPlayers}
              giftedPlayers={giftedPlayers}
              registeredPlayers={registeredPlayers}
              verifiedPlayers={verifiedPlayers}
              onVerifyPlayer={handleVerifyPlayer}
              onRevokeVerification={handleRevokeVerification}
              friendRequests={friendRequests}
              onAddFriend={handleSendFriendRequest}
              playersLoading={playersLoading}
              currentOwnerUid={authUser?.uid}
              onRefreshRegisteredPlayers={handleRefreshRegisteredPlayers}
              onOpenPlayersModal={() => {
                setShowPlayersModal(true);
                if (isSupremeOwner) {
                  void handleRefreshRegisteredPlayers();
                }
              }}
              hasActiveMatch={hasActiveMatch}
              activeMode={mode}
              activeDifficulty={difficulty}
              activeFormat={format}
              activeMatchType={matchType}
              activeTheme={shopPerks.activeTheme}
              activeRound={roundConfig}
              activeScore={score}
              activeLives={lives}
              onUpdateConfig={handleUpdateAdminConfig}
              onUpdateModifiers={handleUpdateAdminModifiers}
              onResetConfig={handleResetAdminConfig}
              onGrantPoints={(delta) => {
                if (matchActive) {
                  setScore((prev) => safeAddAmount(prev, delta));
                }
                updateAndPersistStats((prev) => ({
                  ...prev,
                  pointsBalance: safeAddAmount(prev.pointsBalance, delta),
                }));
              }}
              onSetExactPoints={(exactAmount) => {
                const safeAmount = safeAddAmount(0, exactAmount);
                updateAndPersistStats((prev) => ({
                  ...prev,
                  pointsBalance: safeAmount,
                }));
              }}
              onGrantLevels={(delta) => {
                updateAndPersistStats((prev) =>
                  grantLevelsToStats(prev, delta)
                );
              }}
              onGrantXp={(xpDelta) => {
                updateAndPersistStats((prev) => addXpToStats(prev, xpDelta));
              }}
              onGrantItems={(patch: AdminItemGrantPatch) => {
                updateAndPersistStats((prev) => ({
                  ...prev,
                  ...patch,
                }));
              }}
              onGrantStreak={(delta) => {
                const nextMatchStreak = matchActive
                  ? safeAddAmount(streak, delta)
                  : 0;
                if (matchActive) {
                  setStreak(nextMatchStreak);
                  setBestStreakInMatch((prev) =>
                    Math.max(prev, nextMatchStreak)
                  );
                }
                updateAndPersistStats((prev) => ({
                  ...prev,
                  bestStreak: matchActive
                    ? Math.max(prev.bestStreak, nextMatchStreak)
                    : safeAddAmount(prev.bestStreak, delta),
                }));
              }}
              onGrantMatchScore={(delta) => {
                if (matchActive) {
                  setScore((prev) => prev + delta);
                }
                updateAndPersistStats((prev) => ({
                  ...prev,
                  pointsBalance: prev.pointsBalance + delta,
                  bestScore: matchActive
                    ? Math.max(prev.bestScore, score + delta)
                    : prev.bestScore,
                }));
              }}
              onGrantLife={() => setLives((prev) => prev + 1)}
              onGrantTimeBlitz={(msDelta) =>
                setBlitzRemainingMs((prev) => Math.min(180000, prev + msDelta))
              }
              onInstantWinRound={handleInstantWinRound}
              onInstantWinMatch={handleInstantWinMatch}
              onSkipRound={handleSkipRound}
              onLaunchMode={(
                targetMode,
                targetMatchType,
                overrideDifficulty,
                overrideFormat
              ) => {
                startNewGame(
                  targetMode,
                  overrideDifficulty ?? difficulty,
                  overrideFormat ?? format,
                  targetMatchType ?? matchType
                );
              }}
              onUnlockEverything={() => {
                updateAndPersistStats((prev) => ({
                  ...prev,
                  adminUnlocked: true,
                  liveDeltaUnlocked: true,
                  vipUnlocked: true,
                  pointsBalance: prev.pointsBalance + 25000,
                  freeHints: prev.freeHints + 25,
                  streakShields: prev.streakShields + 25,
                  eliminators: prev.eliminators + 25,
                  xpBoostCharges: prev.xpBoostCharges + 25,
                  pointBoostCharges: prev.pointBoostCharges + 25,
                }));
              }}
              onUnlockAllShopPerks={() => {
                updateAndPersistShopPerks((prev) => ({
                  ...prev,
                  goldenAmulet: true,
                  hueRadar: true,
                  blitzPlusOneSec: true,
                  xpMagnet: true,
                  secondChancePerk: true,
                  speedDemonPerk: true,
                  unlockedThemes: [
                    'christmas',
                    'studio',
                    'nocturne',
                    'gold',
                    'prism',
                    'emerald',
                    'sunset',
                    'cyber',
                    'crimson',
                    'aurora',
                    'gingerbread',
                  ],
                }));
              }}
              snowEnabled={snowEnabled}
              onToggleSnow={handleToggleSnow}
              onAdminEquipTheme={(themeId) => {
                updateAndPersistShopPerks((prev) => ({
                  ...prev,
                  unlockedThemes: Array.from(
                    new Set([...prev.unlockedThemes, themeId])
                  ),
                  activeTheme: themeId,
                }));
              }}
              onResetDailyGift={() => {
                updateAndPersistShopPerks((prev) => ({
                  ...prev,
                  lastDailyGiftDate: '',
                }));
              }}
              onResetWheelSpin={() => {
                updateAndPersistShopPerks((prev) => ({
                  ...prev,
                  lastWheelSpinDate: '',
                }));
              }}
              onResetScratchCard={() => {
                updateAndPersistShopPerks((prev) => ({
                  ...prev,
                  lastScratchDate: '',
                }));
              }}
              onResetDailyQuests={() => {
                updateAndPersistDailyQuests(() => ({
                  dateKey: getTodayDateKey(),
                  roundsWonToday: 0,
                  matchesCompletedToday: 0,
                  minigamePointsToday: 0,
                  claimedIds: [],
                }));
              }}
              onAdjustAccountMetrics={(patch) => {
                updateAndPersistStats((prev) => ({
                  ...prev,
                  bestScore: patch.bestScore ?? prev.bestScore,
                  bestStreak: patch.bestStreak ?? prev.bestStreak,
                  gamesPlayed: patch.gamesPlayed ?? prev.gamesPlayed,
                }));
              }}
              onGrantArchiveColors={(count) => {
                updateAndPersistStats((prev) => {
                  let nextColors = prev.discoveredColors;
                  for (let i = 0; i < count; i += 1) {
                    const h = (i * 43 + Math.floor(Math.random() * 25)) % 360;
                    const hsl = { h, s: 72, l: 52 };
                    const rgb = hslToRgb(hsl);
                    nextColors = addDiscoveredColor(nextColors, {
                      hex: rgbToHex(rgb),
                      name: getSpanishColorName(hsl),
                      rgbString: formatColorCode(rgb, hsl, 'rgb'),
                      hslString: formatColorCode(rgb, hsl, 'hsl'),
                      discoveredAt: new Date().toISOString(),
                      mode,
                    });
                  }
                  return {
                    ...prev,
                    discoveredColors: nextColors,
                  };
                });
              }}
              onInjectCustomTarget={(rgb, customName) => {
                setLastResult(null);
                setRoundConfig(
                  generateRound(difficulty, format, { rgb, name: customName }, mode)
                );
              }}
              onCreateRedeemCode={handleCreateRedeemCode}
              onToggleRedeemCodeActive={handleToggleRedeemCodeActive}
              onDeleteRedeemCode={handleDeleteRedeemCode}
              onWarnPlayer={handleWarnPlayer}
              onToggleWarningActive={handleToggleWarningActive}
              onDeleteWarning={handleDeleteWarning}
              onBanPlayer={handleBanPlayer}
              onToggleBanActive={handleToggleBanActive}
              onDeleteBan={handleDeleteBan}
              onGiftPlayer={handleGiftPlayer}
              onDeleteGift={handleDeleteGift}
              onSignInGoogle={() => void handleSignInWithGoogle()}
              onSaveAll={handleSaveAll}
              onBackToPlay={() =>
                hasActiveMatch ? setScreen('PLAYING') : startNewGame()
              }
            />
          ) : (
            <main className="max-w-[640px] mx-auto px-4 sm:px-6 py-12 sm:py-16">
              <div className="bg-white border border-[#E2E5EA] rounded-xl p-8 text-center space-y-5">
                <div className="w-11 h-11 rounded-xl bg-[#F5F6F8] text-[#121417] flex items-center justify-center mx-auto">
                  <Lock className="w-5 h-5" />
                </div>
                <div className="space-y-2">
                  <h1 className="text-2xl font-bold text-[#121417]">
                    Admin Panel bloqueado
                  </h1>
                  <p className="text-sm text-[#4B5563] leading-relaxed">
                    Desbloquea el <strong>Admin Panel</strong> en la{' '}
                    <strong>Tienda</strong> por{' '}
                    <span className="font-mono font-semibold text-[#121417] tabular-nums">
                      {ADMIN_PANEL_PRICE.toLocaleString('es-ES')} puntos
                    </span>{' '}
                    para acceder a todas las herramientas de control.
                  </p>
                  <p className="text-xs text-[#5A6270] tabular-nums">
                    Saldo actual: {stats.pointsBalance.toLocaleString('es-ES')}{' '}
                    puntos
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setScreen('SHOP')}
                    className="px-5 py-2.5 text-sm font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg transition-colors cursor-pointer"
                  >
                    Ir a la Tienda
                  </button>
                  {!authUser && (
                    <button
                      type="button"
                      onClick={() => void handleSignInWithGoogle()}
                      disabled={authBusy}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#121417] bg-white hover:bg-[#F5F6F8] border border-[#E2E5EA] rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <GoogleGLogo className="w-4 h-4 shrink-0" />
                      <span>Iniciar sesión con Google</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => startNewGame()}
                    className="px-4 py-2.5 text-sm font-medium text-[#121417] bg-[#F5F6F8] hover:bg-[#EAECEF] rounded-lg transition-colors cursor-pointer"
                  >
                    Jugar para ganar puntos
                  </button>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (
                      isAuthorizedAdminEmail(
                        adminEmailInput,
                        adminConfig.adminUsers
                      )
                    ) {
                      setAdminVerifyError(null);
                      setAdminEmailInput('');
                      updateAndPersistStats((prev) => ({
                        ...prev,
                        adminUnlocked: true,
                      }));
                    } else {
                      setAdminVerifyError(
                        'Ese correo no tiene acceso gratuito al Admin Panel.'
                      );
                    }
                  }}
                  className="pt-5 border-t border-[#ECEEF2] text-left space-y-2.5"
                >
                  <label
                    htmlFor="admin-email-verify"
                    className="block text-xs font-medium text-[#5A6270]"
                  >
                    ¿Eres el propietario o administrador autorizado? Actívalo
                    gratis con tu correo:
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      id="admin-email-verify"
                      type="email"
                      value={adminEmailInput}
                      onChange={(e) => {
                        setAdminEmailInput(e.target.value);
                        if (adminVerifyError) setAdminVerifyError(null);
                      }}
                      placeholder="Tu correo autorizado"
                      className="flex-1 px-3.5 py-2 text-sm bg-[#F5F6F8] border border-[#E2E5EA] rounded-lg text-[#121417] placeholder:text-[#6B7280] focus:outline-none focus:border-[#121417]"
                    />
                    <button
                      type="submit"
                      disabled={!adminEmailInput.trim()}
                      className="px-4 py-2 text-xs font-semibold text-[#121417] bg-[#F5F6F8] hover:bg-[#EAECEF] border border-[#E2E5EA] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                    >
                      Activar gratis
                    </button>
                  </div>
                  {adminVerifyError && (
                    <p className="text-xs text-[#DC2626]">{adminVerifyError}</p>
                  )}
                </form>
              </div>
            </main>
          ))}
      </div>
      <OfflineBanner />
      {authUser && showAccountModal && (
        <AccountStatsModal
          authUser={authUser}
          stats={stats}
          verificationBadge={
            findVerifiedPlayer(verifiedPlayers, {
              uid: authUser.uid,
              displayName: authUser.displayName ?? undefined,
            }) ?? null
          }
          onClose={() => setShowAccountModal(false)}
          onOpenArchive={() => setScreen('STATS')}
          onSignOut={() => void handleSignOut()}
        />
      )}
      {authUser &&
        !showVideoIntro &&
        activeWarningStatus.warned &&
        !activeBanStatus.banned &&
        !warningModalDismissed && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/55 p-4">
            <div className="w-full max-w-[440px] bg-white border-2 border-[#F59E0B] rounded-2xl p-6 space-y-4 shadow-xl">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-[#FEF3C7] text-[#B45309] flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-[#121417]">
                    Advertencia del propietario
                  </h2>
                  <p className="text-xs font-medium text-[#B45309]">
                    Aviso #{activeWarningStatus.warningCount} en tu cuenta
                  </p>
                </div>
              </div>
              <p className="text-sm text-[#374151] leading-relaxed bg-[#FFFBEB] border border-[#FDE68A] rounded-xl p-3.5">
                {activeWarningStatus.message}
              </p>
              <p className="text-xs text-[#5A6270]">
                Respeta las normas del juego para evitar un bloqueo permanente
                (AddBan) en tu cuenta de Google.
              </p>
              <button
                type="button"
                onClick={() => setWarningModalDismissed(true)}
                className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg transition-colors cursor-pointer"
              >
                Entendido
              </button>
            </div>
          </div>
        )}
      {showVideoIntro && (
        <VideoIntroSplash onComplete={() => setShowVideoIntro(false)} />
      )}
      </div>

      {authUser &&
        !isAccountBanned &&
        !showVideoIntro &&
        displayedGift && (
          <GiftRevealModal
            key={`${displayedGift.giftBoxId}-${displayedGift.giftSeq}`}
            gift={displayedGift}
            onClaimGift={handleClaimGift}
            onClose={() => setDisplayedGift(null)}
          />
        )}

      {authUser &&
        !isAccountBanned &&
        !showVideoIntro &&
        !displayedGift &&
        incomingFriendGifts.length > 0 && (
          <GiftRevealModal
            key={`friend-gift-${incomingFriendGifts[0].giftId}`}
            gift={{
              hasGift: true,
              giftBoxId: incomingFriendGifts[0].giftId,
              giftSeq: 1,
              points: incomingFriendGifts[0].points,
              freeHints: incomingFriendGifts[0].freeHints,
              streakShields: incomingFriendGifts[0].streakShields,
              eliminators: incomingFriendGifts[0].eliminators,
              xp: incomingFriendGifts[0].xp,
              xpBoostCharges: incomingFriendGifts[0].xpBoostCharges,
              pointBoostCharges: incomingFriendGifts[0].pointBoostCharges,
              unlockVip: incomingFriendGifts[0].unlockVip,
              unlockLiveDelta: incomingFriendGifts[0].unlockLiveDelta,
              unlockAdmin: incomingFriendGifts[0].unlockAdmin,
              message:
                incomingFriendGifts[0].message ||
                `¡Tu amigo te regaló «${incomingFriendGifts[0].itemTitle}»!`,
            }}
            senderLabel={incomingFriendGifts[0].fromName}
            headerLabel={`Regalo de ${incomingFriendGifts[0].fromName} · ${incomingFriendGifts[0].itemTitle}`}
            onClaimGift={() => handleClaimFriendGift(incomingFriendGifts[0])}
            onClose={() =>
              setIncomingFriendGifts((prev) =>
                prev.filter(
                  (g) => g.giftId !== incomingFriendGifts[0].giftId
                )
              )
            }
          />
        )}

      {showShopGiftModal && !isAccountBanned && (
        <ShopGiftModal
          isSignedIn={Boolean(authUser)}
          currentUserUid={authUser?.uid}
          pointsBalance={stats.pointsBalance}
          friendRequests={friendRequests}
          verifiedPlayers={verifiedPlayers}
          initialItemId={shopGiftInitialItemId}
          onSendGift={handleSendShopGift}
          onOpenSocial={() => {
            setSocialTab('friends');
            setScreen('SOCIAL');
          }}
          onSignInGoogle={() => void handleSignInWithGoogle()}
          onClose={() => setShowShopGiftModal(false)}
        />
      )}

      {activeCrateResult && !isAccountBanned && (
        <CrateOpenModal
          result={activeCrateResult}
          pointsBalance={stats.pointsBalance}
          soundEnabled={stats.soundEnabled}
          onOpenAnother={(crateId) => handleBuyShopItem(crateId)}
          onClose={() => setActiveCrateResult(null)}
        />
      )}

      {(hasFreeAdminAccess || isSupremeOwner || isSignedInAdmin) &&
        showPlayersModal &&
        !isAccountBanned && (
          <PlayerListModal
            registeredPlayers={registeredPlayers}
            playersLoading={playersLoading}
            currentOwnerUid={authUser?.uid}
            isSignedIn={Boolean(authUser)}
            isSupremeOwner={isSupremeOwner}
            authBusy={authBusy}
            onSignInGoogle={() => void handleSignInWithGoogle()}
            adminConfig={adminConfig}
            warnedPlayers={warnedPlayers}
            bannedPlayers={bannedPlayers}
            onRefreshRegisteredPlayers={handleRefreshRegisteredPlayers}
            onWarnPlayer={handleWarnPlayer}
            onToggleWarningActive={handleToggleWarningActive}
            onBanPlayer={handleBanPlayer}
            onToggleBanActive={handleToggleBanActive}
            onGiftPlayer={handleGiftPlayer}
            friendRequests={friendRequests}
            verifiedPlayers={verifiedPlayers}
            onVerifyPlayer={handleVerifyPlayer}
            onRevokeVerification={handleRevokeVerification}
            onAddFriend={handleSendFriendRequest}
            onUpdateConfig={handleUpdateAdminConfig}
            onOpenAdminPanel={() => setScreen('ADMIN')}
            onClose={() => setShowPlayersModal(false)}
          />
        )}

      {authUser &&
        !isAccountBanned &&
        !showVideoIntro &&
        popupFriendRequests.length > 0 && (
          <FriendRequestModal
            requests={popupFriendRequests}
            verifiedPlayers={verifiedPlayers}
            onAccept={handleAcceptFriendRequest}
            onReject={handleRejectFriendRequest}
            onDismiss={() =>
              setDismissedFriendRequestIds((prev) =>
                Array.from(
                  new Set([
                    ...prev,
                    ...popupFriendRequests.map((r) => r.requestId),
                  ])
                )
              )
            }
          />
        )}

      {isAccountBanned && authUser && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="banned-account-title"
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/65 backdrop-blur-[3px] p-6"
        >
          <div className="w-full max-w-[460px] bg-white border-2 border-[#DC2626] rounded-2xl p-8 text-center space-y-5 shadow-2xl">
            <div className="w-12 h-12 rounded-xl bg-[#FEF2F2] text-[#DC2626] flex items-center justify-center mx-auto">
              <Ban className="w-6 h-6" />
            </div>
            <div className="space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#DC2626]">
                Moderación activa · AddBan
              </p>
              <h1
                id="banned-account-title"
                className="text-2xl font-bold text-[#121417]"
              >
                Tu cuenta está moderada
              </h1>
              <p className="text-sm text-[#4B5563] leading-relaxed bg-[#FEF2F2] border border-[#FECACA] rounded-xl p-3.5">
                {activeBanStatus.reason}
              </p>
              {authUser.email && (
                <p className="text-xs font-mono text-[#5A6270]">
                  {authUser.email}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => void handleSignOut()}
              disabled={authBusy}
              className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg transition-colors cursor-pointer disabled:opacity-50"
            >
              Cerrar sesión
            </button>
          </div>
        </div>
      )}
      <CommandBar
        isAdmin={hasFreeAdminAccess}
        isOwner={isSupremeOwner}
        disabled={isAccountBanned || showVideoIntro}
        playerSuggestions={registeredPlayers.map((p) => ({
          value: p.email || p.uid,
          label: p.email || p.uid,
          hint: `${p.displayName} · Nv.${p.level}`,
        }))}
        banSuggestions={bannedPlayers.map((b) => ({
          value: b.targetLabel,
          label: b.targetLabel,
          hint: b.active ? 'AddBan activo' : 'Inactivo',
        }))}
        warningSuggestions={warnedPlayers.map((w) => ({
          value: w.targetLabel,
          label: w.targetLabel,
          hint: `Aviso #${w.warningCount} · ${w.active ? 'activa' : 'inactiva'}`,
        }))}
        giftSuggestions={giftedPlayers.map((g) => ({
          value: g.targetLabel,
          label: g.targetLabel,
          hint: `Regalo #${g.giftSeq} · ${g.points} pts`,
        }))}
        codeSuggestions={redeemCodes.map((c) => ({
          value: c.code,
          label: c.code,
          hint: `${c.active ? 'Activo' : 'Off'} · ${c.rewardPoints} pts`,
        }))}
        adminUserSuggestions={adminConfig.adminUsers.map((email) => ({
          value: email,
          label: email,
          hint: 'Administrador',
        }))}
        topSuggestions={customTopEntries.map((t) => ({
          value: t.name.replace(/\s+/g, '_'),
          label: t.name,
          hint: `${t.score.toLocaleString('es-ES')} pts`,
        }))}
        verifiedSuggestions={verifiedPlayers.map((v) => ({
          value: v.uid,
          label: v.displayName,
          hint: `${v.label} (${v.style})`,
        }))}
        playersLoading={playersLoading}
        onOpenBar={() => {
          if (isSupremeOwner && registeredPlayers.length === 0 && !playersLoading) {
            void handleRefreshRegisteredPlayers();
          }
        }}
        onExecuteCommand={handleExecuteCommand}
      />
    </div>
  );
}
