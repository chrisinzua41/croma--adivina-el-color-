import {
  Activity,
  AlertTriangle,
  ArrowLeftRight,
  Award,
  Ban,
  Bomb,
  Check,
  Clock,
  Coins,
  Copy,
  Crosshair,
  Crown,
  Download,
  Eye,
  FastForward,
  Flame,
  Gamepad2,
  Gift,
  Heart,
  Infinity as InfinityIcon,
  Lightbulb,
  Link2,
  Magnet,
  Megaphone,
  PackagePlus,
  Palette,
  Pause,
  Play,
  Plus,
  Radar,
  RotateCcw,
  Save,
  Shield,
  ShieldCheck,
  Shuffle,
  Sliders,
  Snowflake,
  Sparkles,
  Ticket,
  Trash2,
  TrendingUp,
  Trophy,
  Unlock,
  Upload,
  UserPlus,
  Users,
  Zap,
} from 'lucide-react';
import { useState } from 'react';
import { DownloadAppButton } from './DownloadAppButton';
import { GoogleGLogo } from './GoogleGLogo';
import { HolidayGarlandBar, getDaysUntilChristmas } from './HolidayOverlay';
import { PlayerDirectoryPanel } from './PlayerDirectoryPanel';
import { ARENA_THEMES } from './ShopView';
import { VerificationBadge } from './VerificationBadge';
import type {
  AdminConfig,
  AdminModifiers,
  AnnouncementTone,
  ArenaThemeId,
  BannedPlayerEntry,
  ColorFormat,
  Difficulty,
  FriendRequest,
  GameMode,
  GiftPayload,
  MatchType,
  PlayerGiftEntry,
  PlayerStats,
  RGB,
  RedeemCode,
  RegisteredPlayerEntry,
  RequiredCodeItem,
  RoundConfig,
  ScoreMultiplier,
  VerificationBadgeStyle,
  VerifiedPlayerEntry,
  WarnedPlayerEntry,
} from '../types/game';
import {
  formatColorCode,
  getContrastInk,
  getSpanishColorName,
  rgbToHsl,
} from '../utils/colorEngine';
import {
  QUICK_ADMIN_SCALE_PRESETS,
  formatShortAmount,
  parseFlexibleAmount,
} from '../utils/amount';
import { MAX_PLAYER_LEVEL, xpForNextLevel } from '../utils/level';
import { OWNER_ADMIN_EMAIL, normalizeRedeemCode } from '../utils/storage';
import {
  VERIFICATION_BADGE_STYLES,
  getVerificationStyleMeta,
  normalizeVerificationLabel,
} from '../utils/verification';

export type AdminItemGrantPatch = Partial<
  Pick<
    PlayerStats,
    | 'freeHints'
    | 'streakShields'
    | 'eliminators'
    | 'xpBoostCharges'
    | 'pointBoostCharges'
    | 'liveDeltaUnlocked'
    | 'vipUnlocked'
  >
>;

interface AdminViewProps {
  adminConfig: AdminConfig;
  adminModifiers: AdminModifiers;
  stats: PlayerStats;
  redeemCodes: RedeemCode[];
  isSignedIn: boolean;
  authBusy: boolean;
  isSupremeOwner: boolean;
  bannedPlayers: BannedPlayerEntry[];
  warnedPlayers: WarnedPlayerEntry[];
  giftedPlayers: PlayerGiftEntry[];
  registeredPlayers: RegisteredPlayerEntry[];
  verifiedPlayers?: VerifiedPlayerEntry[];
  onVerifyPlayer?: (target: {
    uid?: string;
    targetQuery?: string;
    displayName?: string;
    style: VerificationBadgeStyle;
    label?: string;
  }) => Promise<{ ok: boolean; message: string }>;
  onRevokeVerification?: (uid: string) => Promise<{ ok: boolean; message: string }>;
  friendRequests?: FriendRequest[];
  onAddFriend?: (target: {
    uid: string;
    displayName: string;
    photoURL?: string;
  }) => Promise<{ ok: boolean; message: string }>;
  playersLoading?: boolean;
  currentOwnerUid?: string;
  onRefreshRegisteredPlayers?: () => Promise<void>;
  onOpenPlayersModal?: () => void;
  hasActiveMatch: boolean;
  activeMode: GameMode;
  activeDifficulty?: Difficulty;
  activeFormat?: ColorFormat;
  activeMatchType: MatchType;
  activeTheme?: ArenaThemeId;
  activeRound: RoundConfig;
  activeScore: number;
  activeLives: number;
  onUpdateConfig: (next: AdminConfig) => void;
  onUpdateModifiers: (next: AdminModifiers) => void;
  onResetConfig: () => void;
  onGrantPoints: (delta: number) => void;
  onSetExactPoints?: (exactAmount: number) => void;
  onGrantLevels: (delta: number) => void;
  onGrantXp?: (xpDelta: number) => void;
  onGrantItems: (patch: AdminItemGrantPatch) => void;
  onGrantStreak: (delta: number) => void;
  onGrantMatchScore: (delta: number) => void;
  onGrantLife: () => void;
  onGrantTimeBlitz?: (msDelta: number) => void;
  onInstantWinRound: () => void;
  onInstantWinMatch: () => void;
  onSkipRound: () => void;
  onLaunchMode: (
    mode: GameMode,
    matchType?: MatchType,
    overrideDifficulty?: Difficulty,
    overrideFormat?: ColorFormat
  ) => void;
  onUnlockEverything: () => void;
  onUnlockAllShopPerks?: () => void;
  snowEnabled?: boolean;
  onToggleSnow?: () => void;
  onAdminEquipTheme?: (themeId: ArenaThemeId) => void;
  onResetDailyGift?: () => void;
  onResetWheelSpin?: () => void;
  onResetScratchCard?: () => void;
  onResetDailyQuests?: () => void;
  onAdjustAccountMetrics: (patch: {
    bestScore?: number;
    bestStreak?: number;
    gamesPlayed?: number;
  }) => void;
  onGrantArchiveColors: (count: number) => void;
  onInjectCustomTarget: (rgb: RGB, customName?: string) => void;
  onCreateRedeemCode: (
    item: RedeemCode
  ) => Promise<{ ok: boolean; message: string }>;
  onToggleRedeemCodeActive: (code: string) => Promise<void>;
  onDeleteRedeemCode: (code: string) => Promise<void>;
  onWarnPlayer: (
    target: string,
    message: string
  ) => Promise<{ ok: boolean; message: string }>;
  onToggleWarningActive: (warnId: string, active: boolean) => Promise<void>;
  onDeleteWarning: (warnId: string) => Promise<void>;
  onBanPlayer: (
    target: string,
    reason: string
  ) => Promise<{ ok: boolean; message: string }>;
  onToggleBanActive: (banId: string, active: boolean) => Promise<void>;
  onDeleteBan: (banId: string) => Promise<void>;
  onGiftPlayer: (
    target: string,
    gift: GiftPayload
  ) => Promise<{ ok: boolean; message: string }>;
  onDeleteGift: (giftBoxId: string) => Promise<void>;
  onSignInGoogle: () => void;
  onSaveAll: () => void;
  onBackToPlay: () => void;
}

function hexToRgb(hex: string): RGB {
  const clean = hex.replace('#', '');
  return {
    r: Number.parseInt(clean.slice(0, 2), 16) || 0,
    g: Number.parseInt(clean.slice(2, 4), 16) || 0,
    b: Number.parseInt(clean.slice(4, 6), 16) || 0,
  };
}

const REQUIRED_ITEM_LABELS: Record<RequiredCodeItem, string> = {
  none: 'Ninguno',
  free_hint: 'Pista sin penalización (×1+)',
  streak_shield: 'Escudo de racha (×1+)',
  live_delta: 'Medidor ΔE en vivo',
};

function formatCodeRewardsSummary(item: RedeemCode): string {
  const parts: string[] = [];
  if (item.rewardPoints > 0) {
    parts.push(`+${item.rewardPoints.toLocaleString('es-ES')} pts`);
  }
  if (item.rewardFreeHints > 0) {
    parts.push(`×${item.rewardFreeHints} pistas`);
  }
  if (item.rewardStreakShields > 0) {
    parts.push(`×${item.rewardStreakShields} escudos`);
  }
  if (item.rewardUnlockLiveDelta) {
    parts.push('Medidor ΔE');
  }
  if (item.rewardUnlockAdmin) {
    parts.push('Admin Panel');
  }
  return parts.join(' · ') || 'Sin objetos';
}

export function AdminView({
  adminConfig,
  adminModifiers,
  stats,
  redeemCodes,
  isSignedIn,
  authBusy,
  isSupremeOwner,
  bannedPlayers,
  warnedPlayers,
  giftedPlayers,
  registeredPlayers,
  verifiedPlayers = [],
  onVerifyPlayer,
  onRevokeVerification,
  friendRequests = [],
  onAddFriend,
  playersLoading = false,
  currentOwnerUid,
  onRefreshRegisteredPlayers,
  onOpenPlayersModal,
  hasActiveMatch,
  activeMode,
  activeDifficulty = 'normal',
  activeFormat = 'hex',
  activeMatchType,
  activeTheme = 'studio',
  activeRound,
  activeScore,
  activeLives,
  onUpdateConfig,
  onUpdateModifiers,
  onResetConfig,
  onGrantPoints,
  onSetExactPoints,
  onGrantLevels,
  onGrantXp,
  onGrantItems,
  onGrantStreak,
  onGrantMatchScore,
  onGrantLife,
  onGrantTimeBlitz,
  onInstantWinRound,
  onInstantWinMatch,
  onSkipRound,
  onLaunchMode,
  onUnlockEverything,
  onUnlockAllShopPerks,
  snowEnabled = true,
  onToggleSnow,
  onAdminEquipTheme,
  onResetDailyGift,
  onResetWheelSpin,
  onResetScratchCard,
  onResetDailyQuests,
  onAdjustAccountMetrics,
  onGrantArchiveColors,
  onInjectCustomTarget,
  onCreateRedeemCode,
  onToggleRedeemCodeActive,
  onDeleteRedeemCode,
  onWarnPlayer,
  onToggleWarningActive,
  onDeleteWarning,
  onBanPlayer,
  onToggleBanActive,
  onDeleteBan,
  onGiftPlayer,
  onDeleteGift,
  onSignInGoogle,
  onSaveAll,
  onBackToPlay,
}: AdminViewProps) {
  const [customHex, setCustomHex] = useState('#2563EB');
  const [customName, setCustomName] = useState('');
  const [pointsInput, setPointsInput] = useState('500');
  const [streakInput, setStreakInput] = useState('10');
  const [exactPointsInput, setExactPointsInput] = useState(
    String(stats.pointsBalance)
  );
  const [quickDiff, setQuickDiff] = useState<Difficulty>(activeDifficulty);
  const [quickFormat, setQuickFormat] = useState<ColorFormat>(activeFormat);
  const [levelInput, setLevelInput] = useState('1');
  const [customXpInput, setCustomXpInput] = useState('1000');
  const [copiedTargetHex, setCopiedTargetHex] = useState(false);
  const [newAdminInput, setNewAdminInput] = useState('');
  const [warnTargetInput, setWarnTargetInput] = useState('');
  const [warnMessageInput, setWarnMessageInput] = useState('');
  const [warnBusy, setWarnBusy] = useState(false);
  const [warnFeedback, setWarnFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const [banTargetInput, setBanTargetInput] = useState('');
  const [banReasonInput, setBanReasonInput] = useState('');
  const [banBusy, setBanBusy] = useState(false);
  const [banFeedback, setBanFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const [verifyTargetInput, setVerifyTargetInput] = useState('');
  const [verifyDisplayNameInput, setVerifyDisplayNameInput] = useState('');
  const [verifyStyle, setVerifyStyle] =
    useState<VerificationBadgeStyle>('christmas');
  const [verifyLabelInput, setVerifyLabelInput] = useState('Navidad Oficial');
  const [verifyBusy, setVerifyBusy] = useState(false);
  const [verifyFeedback, setVerifyFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const [giftTargetInput, setGiftTargetInput] = useState('');
  const [giftPointsInput, setGiftPointsInput] = useState('1000');
  const [giftXpInput, setGiftXpInput] = useState('150');
  const [giftHintsInput, setGiftHintsInput] = useState('2');
  const [giftShieldsInput, setGiftShieldsInput] = useState('1');
  const [giftEliminatorsInput, setGiftEliminatorsInput] = useState('1');
  const [giftUnlockVip, setGiftUnlockVip] = useState(false);
  const [giftUnlockDelta, setGiftUnlockDelta] = useState(false);
  const [giftUnlockAdmin, setGiftUnlockAdmin] = useState(false);
  const [giftMessageInput, setGiftMessageInput] = useState('');
  const [giftBusy, setGiftBusy] = useState(false);
  const [giftFeedback, setGiftFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const [openPickerFor, setOpenPickerFor] = useState<
    'warn' | 'ban' | 'gift' | 'admin' | null
  >(null);
  const [copiedAdminLink, setCopiedAdminLink] = useState(false);
  const [announceDraft, setAnnounceDraft] = useState(
    adminConfig.announcementText
  );
  const [announceTone, setAnnounceTone] = useState<AnnouncementTone>(
    adminConfig.announcementTone
  );
  const [savedBanner, setSavedBanner] = useState<string | null>(null);
  const [recordScoreInput, setRecordScoreInput] = useState(
    String(stats.bestScore)
  );
  const [recordStreakInput, setRecordStreakInput] = useState(
    String(stats.bestStreak)
  );
  const [recordGamesInput, setRecordGamesInput] = useState(
    String(stats.gamesPlayed)
  );

  // Redeem code builder state
  const [codeDraft, setCodeDraft] = useState('');
  const [maxUsesDraft, setMaxUsesDraft] = useState('0');
  const [rewardPointsDraft, setRewardPointsDraft] = useState('500');
  const [rewardHintsDraft, setRewardHintsDraft] = useState('0');
  const [rewardShieldsDraft, setRewardShieldsDraft] = useState('0');
  const [rewardLiveDeltaDraft, setRewardLiveDeltaDraft] = useState(false);
  const [rewardAdminDraft, setRewardAdminDraft] = useState(false);
  const [requiredPointsDraft, setRequiredPointsDraft] = useState('0');
  const [requiredGamesDraft, setRequiredGamesDraft] = useState('0');
  const [requiredItemDraft, setRequiredItemDraft] =
    useState<RequiredCodeItem>('none');
  const [codeFormFeedback, setCodeFormFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const [codeBusy, setCodeBusy] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [jsonImportDraft, setJsonImportDraft] = useState('');
  const [copiedDiagnostics, setCopiedDiagnostics] = useState(false);

  const notify = (msg: string) => {
    setSavedBanner(msg);
    window.setTimeout(() => {
      setSavedBanner((prev) => (prev === msg ? null : prev));
    }, 2200);
  };

  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      adminConfig,
      stats,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'croma-datos-admin.json';
    a.click();
    URL.revokeObjectURL(url);
    notify('Archivo JSON exportado');
  };

  const handleAddPuntos = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseFlexibleAmount(pointsInput);
    if (parsed === null || parsed <= 0) {
      notify('Ingresa una cantidad válida (ej: 100, 1k, 10M, 100M, 1B, inf)');
      return;
    }
    onGrantPoints(parsed);
    notify(
      `+${parsed.toLocaleString('es-ES')} (${formatShortAmount(parsed)}) puntos añadidos y guardados`
    );
  };

  const handleAddRacha = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseFlexibleAmount(streakInput);
    if (parsed === null || parsed <= 0) {
      notify('Ingresa una racha válida (ej: 1, 10, 100, 1k, 10M, 100M, inf)');
      return;
    }
    onGrantStreak(parsed);
    notify(
      `+${parsed.toLocaleString('es-ES')} (${formatShortAmount(parsed)}) de racha añadidos y guardados`
    );
  };

  const handleAddNivel = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Math.round(Number(levelInput));
    if (!Number.isFinite(parsed) || parsed <= 0) {
      notify('Ingresa una cantidad válida de niveles');
      return;
    }
    const clamped = Math.min(MAX_PLAYER_LEVEL, parsed);
    onGrantLevels(clamped);
    notify(`+${clamped} ${clamped === 1 ? 'nivel añadido' : 'niveles añadidos'}`);
  };

  const handleInjectColor = () => {
    const rgb = hexToRgb(customHex);
    onInjectCustomTarget(rgb, customName.trim() || undefined);
    notify(`Color ${customHex.toUpperCase()} cargado en la ronda activa`);
  };

  const handleGrantAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newAdminInput.trim();
    if (!cleaned) return;
    if (adminConfig.adminUsers.includes(cleaned)) {
      notify('Este usuario ya tiene acceso Admin');
      return;
    }
    onUpdateConfig({
      ...adminConfig,
      adminUsers: [...adminConfig.adminUsers, cleaned],
    });
    setNewAdminInput('');
    notify(`Admin Panel concedido a ${cleaned}`);
  };

  const handleRevokeAdmin = (targetUser: string) => {
    onUpdateConfig({
      ...adminConfig,
      adminUsers: adminConfig.adminUsers.filter((u) => u !== targetUser),
    });
    notify(`Acceso retirado a ${targetUser}`);
  };

  const handleCopyAdminLink = async () => {
    const url = `${window.location.origin}/?admin=1`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedAdminLink(true);
      notify('Enlace directo al Panel Admin copiado');
      window.setTimeout(() => setCopiedAdminLink(false), 2000);
    } catch {
      notify('Usa la URL con ?admin=1 al final');
    }
  };

  const handlePublishAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    const text = announceDraft.trim();
    if (!text) return;
    onUpdateConfig({
      ...adminConfig,
      announcementText: text,
      announcementTone: announceTone,
      announcementEnabled: true,
    });
    notify('Anuncio publicado en la app');
  };

  const handleClearAnnouncement = () => {
    setAnnounceDraft('');
    onUpdateConfig({
      ...adminConfig,
      announcementText: '',
      announcementEnabled: false,
    });
    notify('Anuncio retirado');
  };

  const handleGenerateRandomCode = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let suffix = '';
    for (let i = 0; i < 6; i += 1) {
      suffix += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setCodeDraft(`CROMA-${suffix}`);
    setCodeFormFeedback(null);
  };

  const handleSubmitRedeemCode = async (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = normalizeRedeemCode(codeDraft);
    if (normalized.length < 3) {
      setCodeFormFeedback({
        ok: false,
        message: 'El código debe tener al menos 3 letras o números.',
      });
      return;
    }

    const rewardPoints = Math.min(
      1000000,
      Math.max(0, Math.round(Number(rewardPointsDraft) || 0))
    );
    const rewardFreeHints = Math.min(
      1000,
      Math.max(0, Math.round(Number(rewardHintsDraft) || 0))
    );
    const rewardStreakShields = Math.min(
      1000,
      Math.max(0, Math.round(Number(rewardShieldsDraft) || 0))
    );

    if (
      rewardPoints === 0 &&
      rewardFreeHints === 0 &&
      rewardStreakShields === 0 &&
      !rewardLiveDeltaDraft &&
      !rewardAdminDraft
    ) {
      setCodeFormFeedback({
        ok: false,
        message:
          'Selecciona al menos un objeto dentro del código para poder canjearlo.',
      });
      return;
    }

    const newCode: RedeemCode = {
      code: normalized,
      active: true,
      maxUses: Math.min(
        1000000,
        Math.max(0, Math.round(Number(maxUsesDraft) || 0))
      ),
      usesCount: 0,
      rewardPoints,
      rewardFreeHints,
      rewardStreakShields,
      rewardUnlockLiveDelta: rewardLiveDeltaDraft,
      rewardUnlockAdmin: rewardAdminDraft,
      requiredPoints: Math.min(
        1000000,
        Math.max(0, Math.round(Number(requiredPointsDraft) || 0))
      ),
      requiredGames: Math.min(
        100000,
        Math.max(0, Math.round(Number(requiredGamesDraft) || 0))
      ),
      requiredItem: requiredItemDraft,
    };

    setCodeBusy(true);
    setCodeFormFeedback(null);
    try {
      const result = await onCreateRedeemCode(newCode);
      setCodeFormFeedback(result);
      if (result.ok) {
        setCodeDraft('');
        notify(`Código ${normalized} creado`);
      }
    } finally {
      setCodeBusy(false);
    }
  };

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      notify(`Código ${code} copiado`);
      window.setTimeout(() => {
        setCopiedCode((prev) => (prev === code ? null : prev));
      }, 1800);
    } catch {
      notify(`Código: ${code}`);
    }
  };

  const target = activeRound.target;
  const customRgb = hexToRgb(customHex);
  const customAutoName = getSpanishColorName(rgbToHsl(customRgb));

  const activeRivalsCount = [
    adminModifiers.infiniteAmmo,
    adminModifiers.godMode,
    adminModifiers.espTargetHighlight,
    adminModifiers.infiniteXp,
    adminModifiers.freezeTimer,
    adminModifiers.alwaysShowMemory,
    adminModifiers.goldenFever,
    adminModifiers.doubleStreakBonus,
    adminModifiers.twoChoicesOnly,
    adminModifiers.autoMagnetBonus,
    adminModifiers.autoHintFree,
    adminModifiers.tripleStreakStep,
    adminModifiers.feverAlwaysOn,
    adminModifiers.autoDoubleBet,
    adminModifiers.xrayDeltaMeter,
    adminModifiers.instantSpeedBonus,
    adminModifiers.autoEliminateHalf,
    adminModifiers.jackpotRounds,
    adminModifiers.autoShieldFree,
    adminModifiers.unlimitedSkips,
    adminModifiers.mixerEasyTolerance,
    adminModifiers.megaJackpot,
    adminModifiers.zeroPenalty,
    adminModifiers.ultraXp10,
  ].filter(Boolean).length;

  const scrollToSection = (sectionId: string) => {
    document
      .getElementById(sectionId)
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const resetAllRivalsModifiers: AdminModifiers = {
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

  const renderQuickPlayerPicker = (
    pickerId: 'warn' | 'ban' | 'gift' | 'admin',
    onSelectTarget: (targetValue: string, displayName: string) => void,
    excludeOwner = false
  ) => {
    if (openPickerFor !== pickerId) return null;
    const list = registeredPlayers.filter((player) => {
      if (!excludeOwner) return true;
      const emailLower = player.email.trim().toLowerCase();
      return (
        emailLower !== OWNER_ADMIN_EMAIL &&
        !(currentOwnerUid && player.uid === currentOwnerUid)
      );
    });

    return (
      <div className="p-3 rounded-xl bg-white border border-[#BFDBFE] shadow-sm space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8]">
            <Users className="w-3.5 h-3.5" />
            <span>Elige un jugador (sin escribir correos)</span>
          </div>
          <div className="flex items-center gap-2">
            {isSupremeOwner && onRefreshRegisteredPlayers && (
              <button
                type="button"
                disabled={playersLoading}
                onClick={() => void onRefreshRegisteredPlayers()}
                className="text-[11px] font-semibold text-[#2563EB] hover:underline cursor-pointer disabled:opacity-50"
              >
                {playersLoading ? 'Actualizando...' : 'Actualizar'}
              </button>
            )}
            <button
              type="button"
              onClick={() => setOpenPickerFor(null)}
              className="text-[11px] font-medium text-[#5A6270] hover:text-[#121417] cursor-pointer"
            >
              Cerrar
            </button>
          </div>
        </div>

        {!isSupremeOwner ? (
          <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-lg bg-[#F5F6F8] text-xs text-[#5A6270]">
            <span>
              Inicia sesión con Google ({OWNER_ADMIN_EMAIL}) para cargar la
              lista automática de jugadores.
            </span>
            {!isSignedIn && (
              <button
                type="button"
                onClick={onSignInGoogle}
                disabled={authBusy}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#121417] bg-white border border-[#E2E5EA] hover:bg-[#EAECEF] rounded-lg cursor-pointer"
              >
                <GoogleGLogo className="w-3.5 h-3.5" />
                <span>{authBusy ? 'Conectando...' : 'Conectar Google'}</span>
              </button>
            )}
          </div>
        ) : list.length === 0 ? (
          <p className="text-xs text-[#5A6270]">
            {playersLoading
              ? 'Cargando jugadores...'
              : 'No hay jugadores disponibles todavía.'}
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-52 overflow-y-auto pr-0.5">
            {list.map((player) => {
              const targetVal = player.email.trim() || player.uid;
              return (
                <button
                  key={`${pickerId}-${player.uid}`}
                  type="button"
                  onClick={() => {
                    onSelectTarget(targetVal, player.displayName);
                    setOpenPickerFor(null);
                  }}
                  className="flex items-center justify-between gap-2 p-2 rounded-lg border border-[#E2E5EA] hover:border-[#2563EB] hover:bg-[#EFF6FF]/60 text-left transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {player.photoURL ? (
                      <img
                        src={player.photoURL}
                        alt={player.displayName}
                        referrerPolicy="no-referrer"
                        className="w-7 h-7 rounded-full object-cover border border-[#E2E5EA] shrink-0"
                      />
                    ) : (
                      <span className="w-7 h-7 rounded-full bg-[#2563EB] text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                        {(player.displayName.trim()[0] || 'J').toUpperCase()}
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#121417] truncate">
                        {player.displayName}
                      </p>
                      <p className="text-[11px] font-mono text-[#5A6270] truncate">
                        {player.email || `UID: ${player.uid.slice(0, 10)}...`}
                      </p>
                    </div>
                  </div>
                  <span className="text-[11px] font-semibold text-[#1D4ED8] shrink-0">
                    Elegir
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  const christmasInfo = getDaysUntilChristmas();

  return (
    <main className="max-w-[1040px] mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
      <div className="bg-white border-2 border-[#0F5132]/25 rounded-2xl overflow-hidden shadow-xs">
        <HolidayGarlandBar count={22} />
        <div className="p-5 sm:p-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B91C1C] mb-1">
            <Snowflake className="w-3.5 h-3.5" />
            <span>Edición Navidad · {christmasInfo.label}</span>
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-[#0B3B2E]">
            Panel de control
          </h1>
          <p className="text-xs text-[#3F594E] mt-1">
            Administración festiva de croma.uy · Reglas, regalos, códigos y jugadores
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {savedBanner && (
            <span className="text-xs font-medium text-[#059669]">
              {savedBanner}
            </span>
          )}
          {onToggleSnow && (
            <button
              type="button"
              onClick={onToggleSnow}
              aria-pressed={snowEnabled}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                snowEnabled
                  ? 'bg-[#0F5132] text-white border-[#0F5132]'
                  : 'bg-[#F4F8F6] text-[#3F594E] border-[#C6DDD3] hover:bg-[#E6F1EC]'
              }`}
            >
              <Snowflake className="w-3.5 h-3.5" />
              <span>{snowEnabled ? 'Nieve ON' : 'Nieve OFF'}</span>
            </button>
          )}
          {onAdminEquipTheme && (
            <button
              type="button"
              onClick={() => {
                onAdminEquipTheme('christmas');
                notify('Tema Edición Navidad activado');
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTheme === 'christmas'
                  ? 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]'
                  : 'bg-white text-[#B91C1C] border-[#FECACA] hover:bg-[#FEF2F2]'
              }`}
            >
              <Gift className="w-3.5 h-3.5" />
              <span>
                {activeTheme === 'christmas'
                  ? 'Tema Navidad activo'
                  : 'Activar tema Navidad'}
              </span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              if (onOpenPlayersModal) {
                onOpenPlayersModal();
              } else {
                document
                  .getElementById('admin-player-list')
                  ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                void onRefreshRegisteredPlayers?.();
              }
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0F5132] bg-[#ECFDF5] border border-[#A7F3D0] hover:bg-[#D1FAE5] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Users className="w-3.5 h-3.5" />
            <span>
              Jugadores
              {registeredPlayers.length > 0
                ? ` (${registeredPlayers.length})`
                : ''}
            </span>
          </button>
          <button
            type="button"
            onClick={() => {
              onSaveAll();
              notify('Todos los datos guardados en el navegador');
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#059669] bg-[#ECFDF5] border border-[#A7F3D0] hover:bg-[#D1FAE5] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Guardar datos</span>
          </button>
          <DownloadAppButton compact />
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#121417] bg-white border border-[#C6DDD3] hover:bg-[#F4F8F6] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Exportar JSON</span>
          </button>
          <button
            type="button"
            onClick={onBackToPlay}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#B91C1C] hover:bg-[#991B1B] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {hasActiveMatch ? 'Volver a la partida' : 'Ir a jugar'}
          </button>
        </div>
        </div>
      </div>

      {/* KPI Overview Strip + Quick Jump Bar */}
      <section className="space-y-3">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 tabular-nums">
          <div className="bg-white border border-[#C6DDD3] rounded-xl px-4 py-3">
            <span className="block text-[11px] font-medium text-[#3F594E]">
              Saldo disponible
            </span>
            <p className="text-lg font-bold font-mono text-[#0B3B2E] mt-0.5">
              {stats.pointsBalance.toLocaleString('es-ES')} pts
            </p>
          </div>
          <div className="bg-white border border-[#C6DDD3] rounded-xl px-4 py-3">
            <span className="block text-[11px] font-medium text-[#3F594E]">
              Nivel y experiencia
            </span>
            <p className="text-lg font-bold font-mono text-[#0B3B2E] mt-0.5">
              Nv. {stats.level} · {stats.xp.toLocaleString('es-ES')} XP
            </p>
          </div>
          <div className="bg-white border border-[#FECACA] rounded-xl px-4 py-3">
            <span className="block text-[11px] font-medium text-[#991B1B]">
              Récord y mejor racha
            </span>
            <p className="text-lg font-bold font-mono text-[#B91C1C] mt-0.5">
              {stats.bestScore.toLocaleString('es-ES')} · {stats.bestStreak}🔥
            </p>
          </div>
          <div className="bg-[#0B3B2E] text-white border border-[#0F5132] rounded-xl px-4 py-3">
            <span className="block text-[11px] font-medium text-[#A7F3D0]">
              Modo Rivals activo
            </span>
            <p className="text-lg font-bold font-mono text-[#FBBF24] mt-0.5">
              {activeRivalsCount}/24 · ×{adminModifiers.scoreMultiplier}
            </p>
          </div>
        </div>

        <nav
          aria-label="Accesos rápidos del Admin Panel"
          className="flex flex-wrap items-center gap-1.5 bg-white border border-[#C6DDD3] rounded-xl p-2"
        >
          <span className="px-2 text-[11px] font-semibold text-[#0F5132]">
            Ir a:
          </span>
          {(
            [
              isSupremeOwner
                ? { id: 'admin-player-list', label: 'Jugadores' }
                : null,
              { id: 'admin-rivals', label: 'Modo Rivals' },
              { id: 'admin-rules', label: 'Reglas' },
              { id: 'admin-points', label: 'Puntos y Nivel' },
              { id: 'admin-items', label: 'Objetos' },
              { id: 'admin-codes', label: 'Códigos' },
              { id: 'admin-json', label: 'JSON' },
            ].filter(Boolean) as Array<{ id: string; label: string }>
          ).map((navItem) => (
            <button
              key={navItem.id}
              type="button"
              onClick={() => scrollToSection(navItem.id)}
              className="px-3 py-1.5 text-xs font-semibold text-[#0B3B2E] bg-[#F4F8F6] hover:bg-[#E6F1EC] rounded-lg transition-colors cursor-pointer"
            >
              {navItem.label}
            </button>
          ))}
        </nav>
      </section>

      {!isSignedIn && (
        <section className="bg-white border border-[#E2E5EA] rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-sm font-bold text-[#121417]">
              Conecta tu cuenta de Google
            </h2>
            <p className="text-xs text-[#5A6270]">
              Inicia sesión con tu cuenta de Google para sincronizar códigos en
              la nube y desbloquear las herramientas exclusivas de propietario.
            </p>
          </div>
          <button
            type="button"
            onClick={onSignInGoogle}
            disabled={authBusy}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#121417] bg-[#F5F6F8] hover:bg-[#EAECEF] border border-[#E2E5EA] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
          >
            <GoogleGLogo className="w-4 h-4 shrink-0" />
            <span>
              {authBusy ? 'Conectando...' : 'Iniciar sesión con Google'}
            </span>
          </button>
        </section>
      )}

      {/* Supreme-Owner Exclusive: Advertencia & AddBan */}
      {isSupremeOwner && (
        <section className="bg-white border-2 border-[#D97706]/35 rounded-xl p-6 space-y-6">
          {/* Header + Seguridad exclusiva */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-[#FEF3C7] text-[#B45309] flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-bold text-[#121417]">
                      Advertencia, AddBan &amp; AddGift
                    </h2>
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-[#121417] text-white">
                      Solo para mí · Propietario
                    </span>
                  </div>
                  <p className="text-xs text-[#5A6270]">
                    Herramientas exclusivas para {OWNER_ADMIN_EMAIL}. Otros
                    administradores y jugadores no pueden ver ni usar esta
                    sección.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-[#5A6270] tabular-nums">
                <span>
                  {warnedPlayers.filter((w) => w.active).length} advertencias
                </span>
                <span>·</span>
                <span>
                  {bannedPlayers.filter((b) => b.active).length} AddBan activos
                </span>
                <span>·</span>
                <span className="text-[#DB2777]">
                  {giftedPlayers.filter((g) => g.active).length} AddGift
                  pendientes
                </span>
              </div>
            </div>

            {/* Advertencia de uso exclusivo */}
            <div className="p-4 rounded-xl bg-[#FFFBEB] border border-[#FCD34D] flex items-start gap-3">
              <AlertTriangle className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" />
              <div className="space-y-1 text-xs text-[#78350F] leading-relaxed">
                <p className="font-semibold text-[#92400E]">
                  Advertencia de control exclusivo del propietario
                </p>
                <p>
                  Las advertencias, bloqueos con <strong>AddBan</strong> y
                  regalos con <strong>AddGift</strong> se aplican en tiempo real
                  sobre cuentas de Google o UIDs y quedan protegidos por reglas
                  de seguridad para que solo{' '}
                  <span className="font-mono font-semibold">
                    {OWNER_ADMIN_EMAIL}
                  </span>{' '}
                  pueda emitirlos o revertirlos.
                </p>
              </div>
            </div>
          </div>

          {/* Sub-panel 0: Lista de jugadores (sin escribir correos) */}
          <PlayerDirectoryPanel
            registeredPlayers={registeredPlayers}
            playersLoading={playersLoading}
            currentOwnerUid={currentOwnerUid}
            adminConfig={adminConfig}
            warnedPlayers={warnedPlayers}
            bannedPlayers={bannedPlayers}
            onRefreshRegisteredPlayers={onRefreshRegisteredPlayers}
            onWarnPlayer={onWarnPlayer}
            onToggleWarningActive={onToggleWarningActive}
            onBanPlayer={onBanPlayer}
            onToggleBanActive={onToggleBanActive}
            onGiftPlayer={onGiftPlayer}
            verifiedPlayers={verifiedPlayers}
            onVerifyPlayer={
              onVerifyPlayer
                ? (target) => onVerifyPlayer(target)
                : undefined
            }
            onRevokeVerification={onRevokeVerification}
            friendRequests={friendRequests}
            onAddFriend={onAddFriend}
            onUpdateConfig={onUpdateConfig}
            onNotify={notify}
            onActionFeedback={(kind, res) => {
              if (kind === 'warn') setWarnFeedback(res);
              else if (kind === 'ban') setBanFeedback(res);
              else setGiftFeedback(res);
            }}
          />

          {/* Sub-panel 1: Enviar Advertencia */}
          <div className="p-4 rounded-xl bg-[#F5F6F8] border border-[#E2E5EA] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-[#D97706]" />
                <h3 className="text-sm font-bold text-[#121417]">
                  Enviar Advertencia a un jugador
                </h3>
              </div>
              <span className="text-[11px] font-medium text-[#5A6270]">
                El jugador verá un aviso destacado al instante en su sesión
              </span>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!warnTargetInput.trim()) return;
                setWarnBusy(true);
                setWarnFeedback(null);
                try {
                  const res = await onWarnPlayer(
                    warnTargetInput,
                    warnMessageInput
                  );
                  setWarnFeedback(res);
                  if (res.ok) {
                    setWarnTargetInput('');
                    setWarnMessageInput('');
                    notify('Advertencia enviada al jugador');
                  }
                } finally {
                  setWarnBusy(false);
                }
              }}
              className="grid grid-cols-1 sm:grid-cols-12 gap-3"
            >
              <div className="sm:col-span-5 flex items-center gap-2">
                <input
                  type="text"
                  value={warnTargetInput}
                  onChange={(e) => {
                    setWarnTargetInput(e.target.value);
                    if (warnFeedback) setWarnFeedback(null);
                  }}
                  placeholder="Elige un jugador o escribe correo/UID"
                  aria-label="Correo o UID del jugador a advertir"
                  className="min-w-0 flex-1 px-3.5 py-2.5 text-sm bg-white border border-[#E2E5EA] rounded-lg text-[#121417] placeholder:text-[#6B7280] focus:outline-none focus:border-[#D97706]"
                />
                <button
                  type="button"
                  onClick={() => {
                    setOpenPickerFor((prev) =>
                      prev === 'warn' ? null : 'warn'
                    );
                    if (isSupremeOwner && registeredPlayers.length === 0) {
                      void onRefreshRegisteredPlayers?.();
                    }
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-2.5 text-xs font-semibold text-[#1D4ED8] bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#BFDBFE] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  title="Elegir de la lista de jugadores"
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>Jugadores</span>
                </button>
              </div>
              <input
                type="text"
                maxLength={250}
                value={warnMessageInput}
                onChange={(e) => setWarnMessageInput(e.target.value)}
                placeholder="Mensaje de advertencia (opcional)"
                aria-label="Mensaje de advertencia"
                className="sm:col-span-5 px-3.5 py-2.5 text-sm bg-white border border-[#E2E5EA] rounded-lg text-[#121417] placeholder:text-[#6B7280] focus:outline-none focus:border-[#121417]"
              />
              <button
                type="submit"
                disabled={warnBusy || warnTargetInput.trim().length < 2}
                className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-[#D97706] hover:bg-[#B45309] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>{warnBusy ? 'Enviando...' : 'Advertencia'}</span>
              </button>
            </form>

            {renderQuickPlayerPicker(
              'warn',
              (targetValue, displayName) => {
                setWarnTargetInput(targetValue);
                setWarnFeedback(null);
                notify(`Jugador ${displayName} seleccionado para advertencia`);
              },
              true
            )}

            {warnFeedback && (
              <p
                className={`text-xs font-medium ${
                  warnFeedback.ok ? 'text-[#059669]' : 'text-[#DC2626]'
                }`}
              >
                {warnFeedback.message}
              </p>
            )}

            {warnedPlayers.length === 0 ? (
              <p className="text-xs text-[#5A6270]">
                Aún no has enviado advertencias a ningún jugador.
              </p>
            ) : (
              <div className="divide-y divide-[#ECEEF2] bg-white border border-[#E2E5EA] rounded-lg">
                {warnedPlayers.map((entry) => (
                  <div
                    key={entry.warnId}
                    className="flex flex-wrap items-center justify-between gap-4 px-4 py-3 text-sm"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-[#121417] truncate">
                          {entry.targetLabel}
                        </span>
                        <span className="text-[11px] font-mono text-[#5A6270] bg-[#F5F6F8] px-1.5 py-0.5 rounded uppercase">
                          {entry.targetType}
                        </span>
                        <span className="text-[11px] font-mono font-semibold text-[#B45309] bg-[#FEF3C7] px-2 py-0.5 rounded">
                          {entry.warningCount}×
                        </span>
                        <span
                          className={`text-[11px] font-semibold px-2 py-0.5 rounded ${
                            entry.active
                              ? 'bg-[#FFFBEB] text-[#B45309]'
                              : 'bg-[#ECFDF5] text-[#059669]'
                          }`}
                        >
                          {entry.active ? 'Activa' : 'Retirada'}
                        </span>
                      </div>
                      <p className="text-xs text-[#5A6270]">
                        Mensaje: {entry.message || 'Sin mensaje'}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={async () => {
                          const res = await onWarnPlayer(
                            entry.targetLabel,
                            entry.message
                          );
                          setWarnFeedback(res);
                          if (res.ok) {
                            notify(`+1 advertencia para ${entry.targetLabel}`);
                          }
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#B45309] bg-[#FFFBEB] hover:bg-[#FEF3C7] rounded-md transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>+1 Advertencia</span>
                      </button>

                      <button
                        type="button"
                        onClick={async () => {
                          const res = await onBanPlayer(
                            entry.targetLabel,
                            `AddBan tras advertencia: ${entry.message}`
                          );
                          setBanFeedback(res);
                          if (res.ok) {
                            notify(`AddBan aplicado a ${entry.targetLabel}`);
                          }
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-white bg-[#DC2626] hover:bg-[#B91C1C] rounded-md transition-colors cursor-pointer"
                      >
                        <Ban className="w-3.5 h-3.5" />
                        <span>AddBan</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          void onToggleWarningActive(
                            entry.warnId,
                            !entry.active
                          ).then(() => {
                            notify(
                              entry.active
                                ? `Advertencia retirada para ${entry.targetLabel}`
                                : `Advertencia reactivada para ${entry.targetLabel}`
                            );
                          });
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#121417] bg-[#F5F6F8] hover:bg-[#EAECEF] rounded-md transition-colors cursor-pointer"
                      >
                        <span>{entry.active ? 'Retirar' : 'Reactivar'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          void onDeleteWarning(entry.warnId).then(() => {
                            notify(
                              `Advertencia de ${entry.targetLabel} eliminada`
                            );
                          });
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#5A6270] hover:text-[#DC2626] rounded-md hover:bg-[#FEF2F2] transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Eliminar</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Sub-panel 2: AddBan */}
          <div className="p-4 rounded-xl bg-[#FEF2F2]/40 border border-[#DC2626]/25 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Ban className="w-4 h-4 text-[#DC2626]" />
                <h3 className="text-sm font-bold text-[#121417]">AddBan</h3>
              </div>
              <span className="text-[11px] font-medium text-[#5A6270]">
                Suspende al instante la cuenta de Google o UID indicada
              </span>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!banTargetInput.trim()) return;
                setBanBusy(true);
                setBanFeedback(null);
                try {
                  const res = await onBanPlayer(banTargetInput, banReasonInput);
                  setBanFeedback(res);
                  if (res.ok) {
                    setBanTargetInput('');
                    setBanReasonInput('');
                    notify('AddBan aplicado');
                  }
                } finally {
                  setBanBusy(false);
                }
              }}
              className="grid grid-cols-1 sm:grid-cols-12 gap-3"
            >
              <div className="sm:col-span-5 flex items-center gap-2">
                <input
                  type="text"
                  value={banTargetInput}
                  onChange={(e) => {
                    setBanTargetInput(e.target.value);
                    if (banFeedback) setBanFeedback(null);
                  }}
                  placeholder="Elige un jugador o escribe correo/UID"
                  aria-label="Correo o UID del jugador para AddBan"
                  className="min-w-0 flex-1 px-3.5 py-2.5 text-sm bg-white border border-[#E2E5EA] rounded-lg text-[#121417] placeholder:text-[#6B7280] focus:outline-none focus:border-[#DC2626]"
                />
                <button
                  type="button"
                  onClick={() => {
                    setOpenPickerFor((prev) => (prev === 'ban' ? null : 'ban'));
                    if (isSupremeOwner && registeredPlayers.length === 0) {
                      void onRefreshRegisteredPlayers?.();
                    }
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-2.5 text-xs font-semibold text-[#1D4ED8] bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#BFDBFE] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  title="Elegir de la lista de jugadores"
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>Jugadores</span>
                </button>
              </div>
              <input
                type="text"
                maxLength={200}
                value={banReasonInput}
                onChange={(e) => setBanReasonInput(e.target.value)}
                placeholder="Motivo del AddBan (opcional)"
                aria-label="Motivo del AddBan"
                className="sm:col-span-5 px-3.5 py-2.5 text-sm bg-white border border-[#E2E5EA] rounded-lg text-[#121417] placeholder:text-[#6B7280] focus:outline-none focus:border-[#121417]"
              />
              <button
                type="submit"
                disabled={banBusy || banTargetInput.trim().length < 2}
                className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-[#DC2626] hover:bg-[#B91C1C] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <Ban className="w-3.5 h-3.5" />
                <span>{banBusy ? 'Aplicando...' : 'AddBan'}</span>
              </button>
            </form>

            {renderQuickPlayerPicker(
              'ban',
              (targetValue, displayName) => {
                setBanTargetInput(targetValue);
                setBanFeedback(null);
                notify(`Jugador ${displayName} seleccionado para AddBan`);
              },
              true
            )}

            {banFeedback && (
              <p
                className={`text-xs font-medium ${
                  banFeedback.ok ? 'text-[#059669]' : 'text-[#DC2626]'
                }`}
              >
                {banFeedback.message}
              </p>
            )}

            {bannedPlayers.length === 0 ? (
              <p className="text-xs text-[#5A6270]">
                No hay jugadores con AddBan activo actualmente.
              </p>
            ) : (
              <div className="divide-y divide-[#ECEEF2] bg-white border border-[#E2E5EA] rounded-lg">
                {bannedPlayers.map((entry) => (
                  <div
                    key={entry.banId}
                    className="flex flex-wrap items-center justify-between gap-4 px-4 py-3 text-sm"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-[#121417] truncate">
                          {entry.targetLabel}
                        </span>
                        <span className="text-[11px] font-mono text-[#5A6270] bg-[#F5F6F8] px-1.5 py-0.5 rounded uppercase">
                          {entry.targetType}
                        </span>
                        <span
                          className={`text-[11px] font-semibold px-2 py-0.5 rounded ${
                            entry.active
                              ? 'bg-[#FEF2F2] text-[#DC2626]'
                              : 'bg-[#ECFDF5] text-[#059669]'
                          }`}
                        >
                          {entry.active ? 'Baneado' : 'Desbaneado'}
                        </span>
                      </div>
                      <p className="text-xs text-[#5A6270]">
                        Motivo: {entry.reason || 'Sin motivo especificado'}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          void onToggleBanActive(
                            entry.banId,
                            !entry.active
                          ).then(() => {
                            notify(
                              entry.active
                                ? `Jugador ${entry.targetLabel} desbaneado`
                                : `AddBan reactivado para ${entry.targetLabel}`
                            );
                          });
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#121417] bg-[#F5F6F8] hover:bg-[#EAECEF] rounded-md transition-colors cursor-pointer"
                      >
                        {entry.active ? (
                          <ShieldCheck className="w-3.5 h-3.5 text-[#059669]" />
                        ) : (
                          <Ban className="w-3.5 h-3.5 text-[#DC2626]" />
                        )}
                        <span>{entry.active ? 'Desbanear' : 'Reactivar'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          void onDeleteBan(entry.banId).then(() => {
                            notify(`Registro de ${entry.targetLabel} eliminado`);
                          });
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#5A6270] hover:text-[#DC2626] rounded-md hover:bg-[#FEF2F2] transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Eliminar</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Sub-panel 3: AddGift */}
          <div className="p-4 rounded-xl bg-[#FDF2F8]/60 border border-[#EC4899]/30 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Gift className="w-4 h-4 text-[#DB2777]" />
                <h3 className="text-sm font-bold text-[#121417]">AddGift</h3>
              </div>
              <span className="text-[11px] font-medium text-[#5A6270]">
                Envía un regalo instantáneo con UI de caja sorpresa al jugador
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-medium text-[#5A6270]">
                Presets:
              </span>
              <button
                type="button"
                onClick={() => {
                  setGiftPointsInput('1000');
                  setGiftXpInput('150');
                  setGiftHintsInput('2');
                  setGiftShieldsInput('1');
                  setGiftEliminatorsInput('1');
                  setGiftUnlockVip(false);
                  setGiftUnlockDelta(false);
                  setGiftUnlockAdmin(false);
                  setGiftMessageInput('¡Un regalo sorpresa para impulsar tus partidas!');
                }}
                className="px-2.5 py-1 text-[11px] font-semibold bg-white border border-[#FBCFE8] text-[#9D174D] hover:bg-[#FCE7F3] rounded-md transition-colors cursor-pointer"
              >
                Pack Apoyo
              </button>
              <button
                type="button"
                onClick={() => {
                  setGiftPointsInput('5000');
                  setGiftXpInput('600');
                  setGiftHintsInput('5');
                  setGiftShieldsInput('3');
                  setGiftEliminatorsInput('3');
                  setGiftUnlockVip(true);
                  setGiftUnlockDelta(true);
                  setGiftUnlockAdmin(false);
                  setGiftMessageInput('¡Felicidades! Disfruta tu pase VIP + pack Pro.');
                }}
                className="px-2.5 py-1 text-[11px] font-semibold bg-white border border-[#FBCFE8] text-[#9D174D] hover:bg-[#FCE7F3] rounded-md transition-colors cursor-pointer"
              >
                Pack Pro + VIP
              </button>
              <button
                type="button"
                onClick={() => {
                  setGiftPointsInput('25000');
                  setGiftXpInput('2500');
                  setGiftHintsInput('10');
                  setGiftShieldsInput('10');
                  setGiftEliminatorsInput('10');
                  setGiftUnlockVip(true);
                  setGiftUnlockDelta(true);
                  setGiftUnlockAdmin(true);
                  setGiftMessageInput('¡Regalo Supremo con acceso al Admin Panel incluido!');
                }}
                className="px-2.5 py-1 text-[11px] font-semibold bg-white border border-[#FBCFE8] text-[#9D174D] hover:bg-[#FCE7F3] rounded-md transition-colors cursor-pointer"
              >
                Todo + Admin Panel
              </button>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!giftTargetInput.trim()) return;
                setGiftBusy(true);
                setGiftFeedback(null);
                try {
                  const res = await onGiftPlayer(giftTargetInput, {
                    points: Math.max(0, Math.round(Number(giftPointsInput) || 0)),
                    xp: Math.max(0, Math.round(Number(giftXpInput) || 0)),
                    freeHints: Math.max(
                      0,
                      Math.round(Number(giftHintsInput) || 0)
                    ),
                    streakShields: Math.max(
                      0,
                      Math.round(Number(giftShieldsInput) || 0)
                    ),
                    eliminators: Math.max(
                      0,
                      Math.round(Number(giftEliminatorsInput) || 0)
                    ),
                    unlockVip: giftUnlockVip,
                    unlockLiveDelta: giftUnlockDelta,
                    unlockAdmin: giftUnlockAdmin,
                    message: giftMessageInput,
                  });
                  setGiftFeedback(res);
                  if (res.ok) {
                    setGiftTargetInput('');
                    setGiftMessageInput('');
                    notify('AddGift enviado con éxito');
                  }
                } finally {
                  setGiftBusy(false);
                }
              }}
              className="space-y-3"
            >
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-6 flex items-center gap-2">
                  <input
                    type="text"
                    value={giftTargetInput}
                    onChange={(e) => {
                      setGiftTargetInput(e.target.value);
                      if (giftFeedback) setGiftFeedback(null);
                    }}
                    placeholder="Elige un jugador o escribe correo/UID"
                    aria-label="Correo o UID del jugador para AddGift"
                    className="min-w-0 flex-1 px-3.5 py-2.5 text-sm bg-white border border-[#E2E5EA] rounded-lg text-[#121417] placeholder:text-[#6B7280] focus:outline-none focus:border-[#DB2777]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setOpenPickerFor((prev) =>
                        prev === 'gift' ? null : 'gift'
                      );
                      if (isSupremeOwner && registeredPlayers.length === 0) {
                        void onRefreshRegisteredPlayers?.();
                      }
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-2.5 text-xs font-semibold text-[#1D4ED8] bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#BFDBFE] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    title="Elegir de la lista de jugadores"
                  >
                    <Users className="w-3.5 h-3.5" />
                    <span>Jugadores</span>
                  </button>
                </div>
                <input
                  type="text"
                  maxLength={250}
                  value={giftMessageInput}
                  onChange={(e) => setGiftMessageInput(e.target.value)}
                  placeholder="Dedicatoria del regalo (opcional)"
                  aria-label="Mensaje del regalo"
                  className="sm:col-span-4 px-3.5 py-2.5 text-sm bg-white border border-[#E2E5EA] rounded-lg text-[#121417] placeholder:text-[#6B7280] focus:outline-none focus:border-[#121417]"
                />
                <button
                  type="submit"
                  disabled={giftBusy || giftTargetInput.trim().length < 2}
                  className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-[#DB2777] hover:bg-[#BE185D] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  <Gift className="w-3.5 h-3.5" />
                  <span>{giftBusy ? 'Enviando...' : 'AddGift'}</span>
                </button>
              </div>

              {renderQuickPlayerPicker(
                'gift',
                (targetValue, displayName) => {
                  setGiftTargetInput(targetValue);
                  setGiftFeedback(null);
                  notify(`Jugador ${displayName} seleccionado para AddGift`);
                },
                false
              )}

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                <label className="bg-white border border-[#E2E5EA] rounded-lg px-3 py-2 space-y-1">
                  <span className="block text-[11px] font-medium text-[#5A6270]">
                    Puntos
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={1000000}
                    value={giftPointsInput}
                    onChange={(e) => setGiftPointsInput(e.target.value)}
                    className="w-full text-sm font-mono font-semibold text-[#121417] focus:outline-none"
                  />
                </label>
                <label className="bg-white border border-[#E2E5EA] rounded-lg px-3 py-2 space-y-1">
                  <span className="block text-[11px] font-medium text-[#5A6270]">
                    XP
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={100000}
                    value={giftXpInput}
                    onChange={(e) => setGiftXpInput(e.target.value)}
                    className="w-full text-sm font-mono font-semibold text-[#121417] focus:outline-none"
                  />
                </label>
                <label className="bg-white border border-[#E2E5EA] rounded-lg px-3 py-2 space-y-1">
                  <span className="block text-[11px] font-medium text-[#5A6270]">
                    Pistas gratis
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={1000}
                    value={giftHintsInput}
                    onChange={(e) => setGiftHintsInput(e.target.value)}
                    className="w-full text-sm font-mono font-semibold text-[#121417] focus:outline-none"
                  />
                </label>
                <label className="bg-white border border-[#E2E5EA] rounded-lg px-3 py-2 space-y-1">
                  <span className="block text-[11px] font-medium text-[#5A6270]">
                    Escudos
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={1000}
                    value={giftShieldsInput}
                    onChange={(e) => setGiftShieldsInput(e.target.value)}
                    className="w-full text-sm font-mono font-semibold text-[#121417] focus:outline-none"
                  />
                </label>
                <label className="bg-white border border-[#E2E5EA] rounded-lg px-3 py-2 space-y-1 col-span-2 sm:col-span-1">
                  <span className="block text-[11px] font-medium text-[#5A6270]">
                    Eliminadores
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={1000}
                    value={giftEliminatorsInput}
                    onChange={(e) => setGiftEliminatorsInput(e.target.value)}
                    className="w-full text-sm font-mono font-semibold text-[#121417] focus:outline-none"
                  />
                </label>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs text-[#121417]">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={giftUnlockVip}
                    onChange={(e) => setGiftUnlockVip(e.target.checked)}
                    className="accent-[#DB2777] rounded cursor-pointer"
                  />
                  <span>Incluir VIP</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={giftUnlockDelta}
                    onChange={(e) => setGiftUnlockDelta(e.target.checked)}
                    className="accent-[#DB2777] rounded cursor-pointer"
                  />
                  <span>Desbloquear Medidor ΔE</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={giftUnlockAdmin}
                    onChange={(e) => setGiftUnlockAdmin(e.target.checked)}
                    className="accent-[#DB2777] rounded cursor-pointer"
                  />
                  <span>Desbloquear Admin Panel</span>
                </label>
              </div>
            </form>

            {giftFeedback && (
              <p
                className={`text-xs font-medium ${
                  giftFeedback.ok ? 'text-[#059669]' : 'text-[#DC2626]'
                }`}
              >
                {giftFeedback.message}
              </p>
            )}

            {giftedPlayers.length === 0 ? (
              <p className="text-xs text-[#5A6270]">
                Todavía no enviaste regalos con AddGift.
              </p>
            ) : (
              <div className="divide-y divide-[#E2E5EA] border border-[#E2E5EA] rounded-xl bg-white overflow-hidden">
                {giftedPlayers.map((entry) => {
                  const summaryParts: string[] = [];
                  if (entry.points > 0) {
                    summaryParts.push(
                      `+${entry.points.toLocaleString('es-ES')} pts`
                    );
                  }
                  if (entry.xp > 0) {
                    summaryParts.push(`+${entry.xp.toLocaleString('es-ES')} XP`);
                  }
                  if (entry.freeHints > 0) {
                    summaryParts.push(`${entry.freeHints} pistas`);
                  }
                  if (entry.streakShields > 0) {
                    summaryParts.push(`${entry.streakShields} escudos`);
                  }
                  if (entry.eliminators > 0) {
                    summaryParts.push(`${entry.eliminators} elim.`);
                  }
                  if (entry.unlockVip) summaryParts.push('VIP');
                  if (entry.unlockLiveDelta) summaryParts.push('Medidor ΔE');
                  if (entry.unlockAdmin) summaryParts.push('Admin Panel');

                  return (
                    <div
                      key={entry.giftBoxId}
                      className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-sm font-semibold text-[#121417] truncate">
                            {entry.targetLabel}
                          </span>
                          <span
                            className={`text-[11px] font-semibold px-2 py-0.5 rounded ${
                              entry.active
                                ? 'bg-[#FCE7F3] text-[#BE185D]'
                                : 'bg-[#ECFDF5] text-[#059669]'
                            }`}
                          >
                            {entry.active
                              ? `Por abrir (#${entry.giftSeq})`
                              : `Abierto (#${entry.giftSeq})`}
                          </span>
                        </div>
                        <p className="text-xs text-[#5A6270] truncate">
                          {summaryParts.join(' · ') || 'Regalo personalizado'} —
                          &ldquo;{entry.message}&rdquo;
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            void onGiftPlayer(entry.targetLabel, {
                              points: entry.points,
                              freeHints: entry.freeHints,
                              streakShields: entry.streakShields,
                              eliminators: entry.eliminators,
                              xp: entry.xp,
                              unlockVip: entry.unlockVip,
                              unlockLiveDelta: entry.unlockLiveDelta,
                              unlockAdmin: entry.unlockAdmin,
                              message: entry.message,
                            }).then((res) => {
                              setGiftFeedback(res);
                              if (res.ok) {
                                notify(
                                  `Nuevo regalo enviado a ${entry.targetLabel}`
                                );
                              }
                            });
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#9D174D] bg-[#FCE7F3] hover:bg-[#FBCFE8] rounded-md transition-colors cursor-pointer"
                        >
                          <Gift className="w-3.5 h-3.5" />
                          <span>Reenviar</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            void onDeleteGift(entry.giftBoxId).then(() => {
                              notify(
                                `Historial de regalo de ${entry.targetLabel} eliminado`
                              );
                            });
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#5A6270] hover:text-[#DC2626] rounded-md hover:bg-[#FEF2F2] transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Eliminar</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      )}

      {/* GiveVerification · Custom Verification Badge Manager */}
      {onVerifyPlayer && (
        <section
          id="admin-give-verification"
          className="bg-white border-2 border-[#0284C7]/35 rounded-2xl p-5 sm:p-6 space-y-5 shadow-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#F0F9FF] border border-[#BAE6FD] flex items-center justify-center shrink-0">
                <VerificationBadge styleVariant={verifyStyle} size="lg" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-bold text-[#121417]">
                    GiveVerification · Insignia personalizada
                  </h2>
                  <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded bg-[#F0F9FF] text-[#0369A1] border border-[#BAE6FD]">
                    /giveverification
                  </span>
                </div>
                <p className="text-xs text-[#5A6270]">
                  Otorga una insignia de verificación personalizada visible en el
                  chat, lista de amigos, solicitudes y tabla de Top.
                </p>
              </div>
            </div>
            <span className="font-mono text-xs font-semibold text-[#0369A1] bg-[#F0F9FF] px-2.5 py-1 rounded-lg border border-[#BAE6FD] tabular-nums">
              {verifiedPlayers.filter((v) => v.active).length} verificados
            </span>
          </div>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const cleanTarget = verifyTargetInput.trim();
              if (!cleanTarget) {
                setVerifyFeedback({
                  ok: false,
                  message:
                    'Selecciona un jugador o escribe su UID, correo o "yo".',
                });
                return;
              }
              setVerifyBusy(true);
              setVerifyFeedback(null);
              try {
                const res = await onVerifyPlayer({
                  targetQuery: cleanTarget,
                  displayName: verifyDisplayNameInput.trim() || undefined,
                  style: verifyStyle,
                  label: normalizeVerificationLabel(
                    verifyLabelInput,
                    verifyStyle
                  ),
                });
                setVerifyFeedback(res);
                if (res.ok) {
                  notify(res.message);
                }
              } finally {
                setVerifyBusy(false);
              }
            }}
            className="space-y-4"
          >
            {/* Target player + custom label */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div className="sm:col-span-5 space-y-1">
                <label className="block text-[11px] font-semibold text-[#374151]">
                  Jugador (correo, UID, nombre o &quot;yo&quot;)
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={verifyTargetInput}
                    onChange={(e) => {
                      setVerifyTargetInput(e.target.value);
                      if (verifyFeedback) setVerifyFeedback(null);
                    }}
                    placeholder="Ej: yo, correo@gmail.com o UID"
                    aria-label="Jugador para GiveVerification"
                    className="flex-1 min-w-0 px-3 py-2 text-sm bg-[#F5F6F8] border border-[#E2E5EA] rounded-lg text-[#121417] placeholder:text-[#6B7280] focus:outline-none focus:border-[#0284C7]"
                  />
                  {currentOwnerUid && (
                    <button
                      type="button"
                      onClick={() => {
                        setVerifyTargetInput(currentOwnerUid);
                        const selfRow = registeredPlayers.find(
                          (p) => p.uid === currentOwnerUid
                        );
                        setVerifyDisplayNameInput(selfRow?.displayName || '');
                      }}
                      className="px-2.5 py-2 text-xs font-semibold text-[#0369A1] bg-[#F0F9FF] hover:bg-[#E0F2FE] border border-[#BAE6FD] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Yo
                    </button>
                  )}
                </div>
              </div>

              <div className="sm:col-span-4 space-y-1">
                <label className="block text-[11px] font-semibold text-[#374151]">
                  Etiqueta personalizada (máx. 32)
                </label>
                <input
                  type="text"
                  maxLength={32}
                  value={verifyLabelInput}
                  onChange={(e) => setVerifyLabelInput(e.target.value)}
                  placeholder="Ej: Creador, Campeón Navidad"
                  aria-label="Etiqueta de verificación personalizada"
                  className="w-full px-3 py-2 text-sm bg-[#F5F6F8] border border-[#E2E5EA] rounded-lg text-[#121417] placeholder:text-[#6B7280] focus:outline-none focus:border-[#0284C7]"
                />
              </div>

              <div className="sm:col-span-3 space-y-1">
                <label className="block text-[11px] font-semibold text-[#374151]">
                  Nombre visible (opcional)
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={verifyDisplayNameInput}
                  onChange={(e) => setVerifyDisplayNameInput(e.target.value)}
                  placeholder="Auto desde perfil"
                  aria-label="Nombre visible para verificación"
                  className="w-full px-3 py-2 text-sm bg-[#F5F6F8] border border-[#E2E5EA] rounded-lg text-[#121417] placeholder:text-[#6B7280] focus:outline-none focus:border-[#0284C7]"
                />
              </div>
            </div>

            {/* Quick player picker pills */}
            {registeredPlayers.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-semibold text-[#5A6270] mr-1">
                  Elegir rápido:
                </span>
                {registeredPlayers.slice(0, 8).map((p) => {
                  const selected =
                    verifyTargetInput.trim() === p.uid ||
                    (Boolean(p.email) &&
                      verifyTargetInput.trim().toLowerCase() ===
                        p.email.toLowerCase());
                  return (
                    <button
                      key={p.uid}
                      type="button"
                      onClick={() => {
                        setVerifyTargetInput(p.uid);
                        setVerifyDisplayNameInput(p.displayName);
                      }}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-lg border transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#0B3B2E] text-[#FBBF24] border-[#0B3B2E]'
                          : 'bg-[#F5F6F8] text-[#121417] border-[#E2E5EA] hover:border-[#0284C7]'
                      }`}
                    >
                      <span>{p.displayName}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Style selector grid */}
            <div className="space-y-1.5">
              <span className="block text-[11px] font-semibold text-[#374151]">
                Elige el estilo de la insignia personalizada:
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                {VERIFICATION_BADGE_STYLES.map((style) => {
                  const isActive = verifyStyle === style.id;
                  return (
                    <button
                      key={style.id}
                      type="button"
                      onClick={() => {
                        setVerifyStyle(style.id);
                        setVerifyLabelInput(style.label);
                      }}
                      className={`flex flex-col items-center gap-1.5 p-2.5 rounded-xl border-2 text-center transition-all cursor-pointer ${
                        isActive
                          ? 'bg-[#F0F9FF] border-[#0284C7] shadow-sm'
                          : 'bg-white border-[#E2E5EA] hover:border-[#94A3B8]'
                      }`}
                    >
                      <VerificationBadge styleVariant={style.id} size="lg" />
                      <span className="text-[11px] font-bold text-[#121417] leading-tight">
                        {style.shortLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Live Preview + Submit */}
            <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-[#0B1F1A] border border-[#0F5132]">
              <div className="flex flex-wrap items-center gap-2.5 min-w-0">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#9AC2B3]">
                  Vista previa:
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#102C24] border border-[#1E5942] text-sm font-bold text-white">
                  <span className="truncate max-w-[160px]">
                    {verifyDisplayNameInput.trim() || 'Jugador'}
                  </span>
                  <VerificationBadge
                    styleVariant={verifyStyle}
                    label={normalizeVerificationLabel(
                      verifyLabelInput,
                      verifyStyle
                    )}
                    size="sm"
                    showLabel
                    onDark
                  />
                </span>
              </div>

              <button
                type="submit"
                disabled={verifyBusy}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-lg transition-colors cursor-pointer disabled:opacity-50 shrink-0"
              >
                <VerificationBadge styleVariant={verifyStyle} size="xs" />
                <span>
                  {verifyBusy ? 'Guardando...' : 'GiveVerification'}
                </span>
              </button>
            </div>
          </form>

          {verifyFeedback && (
            <p
              className={`text-xs font-medium ${
                verifyFeedback.ok ? 'text-[#059669]' : 'text-[#DC2626]'
              }`}
            >
              {verifyFeedback.message}
            </p>
          )}

          {/* Active verified players list */}
          {verifiedPlayers.length > 0 ? (
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#374151]">
                Jugadores con insignia verificada ({verifiedPlayers.length})
              </p>
              <div className="divide-y divide-[#ECEEF2] border border-[#E2E5EA] rounded-xl overflow-hidden bg-[#F8FAFC]">
                {verifiedPlayers.map((entry) => {
                  const meta = getVerificationStyleMeta(entry.style);
                  return (
                    <div
                      key={entry.uid}
                      className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-white"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <VerificationBadge badge={entry} size="md" />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-sm font-bold text-[#121417] truncate">
                              {entry.displayName}
                            </span>
                            <VerificationBadge
                              badge={entry}
                              size="xs"
                              showLabel
                            />
                          </div>
                          <p className="text-[10px] font-mono text-[#6B7280] truncate">
                            {meta.label} · UID: {entry.uid}
                          </p>
                        </div>
                      </div>

                      {onRevokeVerification && (
                        <button
                          type="button"
                          onClick={async () => {
                            const res = await onRevokeVerification(entry.uid);
                            setVerifyFeedback(res);
                            if (res.ok) notify(res.message);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#DC2626] bg-[#FEF2F2] hover:bg-[#FEE2E2] rounded-md transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Quitar</span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <p className="text-xs text-[#5A6270]">
              Todavía no hay jugadores con insignia de verificación. Usa el
              formulario de arriba o escribe{' '}
              <code className="font-mono font-semibold text-[#0369A1]">
                /giveverification
              </code>{' '}
              en la barra de comandos (F2).
            </p>
          )}
        </section>
      )}

      {/* Rivals-style Admin Modifiers Panel */}
      <section
        id="admin-rivals"
        className="bg-[#121417] text-white rounded-2xl p-6 space-y-5 border border-[#232730]"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
              <Zap className="w-4 h-4 text-[#FBBC05]" />
            </div>
            <div>
              <h2 className="text-base font-bold tracking-tight text-white">
                Admin Panel · Modo Rivals
              </h2>
              <p className="text-xs text-[#A1A7B3]">
                24 modificadores instantáneos de partida, perfiles rápidos y
                multiplicadores.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onUpdateModifiers({
                  ...resetAllRivalsModifiers,
                  godMode: true,
                  infiniteAmmo: true,
                  goldenFever: true,
                  autoShieldFree: true,
                  unlimitedSkips: true,
                  zeroPenalty: true,
                  scoreMultiplier: 25,
                });
                notify('Perfil «Modo Dios Pro» activado (×25)');
              }}
              className="px-3 py-1.5 text-xs font-semibold bg-[#10B981]/20 text-[#6EE7B7] hover:bg-[#10B981]/30 border border-[#10B981]/40 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Modo Dios Pro
            </button>
            <button
              type="button"
              onClick={() => {
                onUpdateModifiers({
                  ...resetAllRivalsModifiers,
                  espTargetHighlight: true,
                  xrayDeltaMeter: true,
                  autoHintFree: true,
                  alwaysShowMemory: true,
                  freezeTimer: true,
                  mixerEasyTolerance: true,
                  zeroPenalty: true,
                  scoreMultiplier: 1,
                });
                notify('Perfil «Estudio Rayos X» activado');
              }}
              className="px-3 py-1.5 text-xs font-semibold bg-[#3B82F6]/20 text-[#93C5FD] hover:bg-[#3B82F6]/30 border border-[#3B82F6]/40 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Estudio X-Ray
            </button>
            <button
              type="button"
              onClick={() => {
                onUpdateModifiers({
                  ...resetAllRivalsModifiers,
                  infiniteXp: true,
                  ultraXp10: true,
                  jackpotRounds: true,
                  megaJackpot: true,
                  instantSpeedBonus: true,
                  feverAlwaysOn: true,
                  autoDoubleBet: true,
                  tripleStreakStep: true,
                  scoreMultiplier: 100,
                });
                notify('Perfil «Turbo Granja ×100» activado');
              }}
              className="px-3 py-1.5 text-xs font-semibold bg-[#A855F7]/25 text-[#E9D5FF] hover:bg-[#A855F7]/35 border border-[#A855F7]/40 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Turbo ×100
            </button>
            <button
              type="button"
              onClick={() => {
                onUpdateModifiers({
                  infiniteAmmo: true,
                  godMode: true,
                  espTargetHighlight: true,
                  infiniteXp: true,
                  freezeTimer: true,
                  alwaysShowMemory: true,
                  goldenFever: true,
                  doubleStreakBonus: true,
                  twoChoicesOnly: true,
                  autoMagnetBonus: true,
                  autoHintFree: true,
                  tripleStreakStep: true,
                  feverAlwaysOn: true,
                  autoDoubleBet: true,
                  xrayDeltaMeter: true,
                  instantSpeedBonus: true,
                  autoEliminateHalf: true,
                  jackpotRounds: true,
                  autoShieldFree: true,
                  unlimitedSkips: true,
                  mixerEasyTolerance: true,
                  megaJackpot: true,
                  zeroPenalty: true,
                  ultraXp10: true,
                  scoreMultiplier: 100,
                });
                notify('Todos los 24 comandos Rivals activados (×100)');
              }}
              className="px-3 py-1.5 text-xs font-semibold bg-[#FBBC05] text-[#121417] hover:bg-[#F59E0B] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Activar todo
            </button>
            <button
              type="button"
              onClick={() => {
                onUpdateModifiers(resetAllRivalsModifiers);
                notify('Comandos Rivals desactivados');
              }}
              className="px-3 py-1.5 text-xs font-medium bg-white/10 text-white hover:bg-white/15 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Desactivar
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {/* Infinite Ammo */}
          <button
            type="button"
            role="switch"
            aria-checked={adminModifiers.infiniteAmmo}
            onClick={() => {
              const next = !adminModifiers.infiniteAmmo;
              onUpdateModifiers({ ...adminModifiers, infiniteAmmo: next });
              notify(
                next
                  ? 'Infinite Ammo activado (Pistas y Escudos ∞)'
                  : 'Infinite Ammo desactivado'
              );
            }}
            className={`text-left p-4 rounded-xl border transition-all cursor-pointer space-y-2 ${
              adminModifiers.infiniteAmmo
                ? 'bg-[#1E293B] border-[#4285F4]'
                : 'bg-white/5 border-white/10 hover:border-white/25'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-white">
                <InfinityIcon className="w-4 h-4 text-[#60A5FA]" />
                <span>Infinite Ammo</span>
              </span>
              <span
                className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded ${
                  adminModifiers.infiniteAmmo
                    ? 'bg-[#4285F4] text-white'
                    : 'bg-white/10 text-[#A1A7B3]'
                }`}
              >
                {adminModifiers.infiniteAmmo ? 'ON' : 'OFF'}
              </span>
            </div>
            <p className="text-xs text-[#A1A7B3] leading-relaxed">
              Pistas ∞ gratis sin límite y escudos ∞ que protegen tu racha al
              fallar.
            </p>
          </button>

          {/* God Mode */}
          <button
            type="button"
            role="switch"
            aria-checked={adminModifiers.godMode}
            onClick={() => {
              const next = !adminModifiers.godMode;
              onUpdateModifiers({ ...adminModifiers, godMode: next });
              notify(
                next
                  ? 'God Mode activado (Vidas infinitas)'
                  : 'God Mode desactivado'
              );
            }}
            className={`text-left p-4 rounded-xl border transition-all cursor-pointer space-y-2 ${
              adminModifiers.godMode
                ? 'bg-[#132A22] border-[#34A853]'
                : 'bg-white/5 border-white/10 hover:border-white/25'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-white">
                <Shield className="w-4 h-4 text-[#34D399]" />
                <span>God Mode</span>
              </span>
              <span
                className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded ${
                  adminModifiers.godMode
                    ? 'bg-[#34A853] text-white'
                    : 'bg-white/10 text-[#A1A7B3]'
                }`}
              >
                {adminModifiers.godMode ? 'ON' : 'OFF'}
              </span>
            </div>
            <p className="text-xs text-[#A1A7B3] leading-relaxed">
              Inmunidad total en modo Supervivencia: tus vidas nunca bajan a 0.
            </p>
          </button>

          {/* ESP / Target Highlight */}
          <button
            type="button"
            role="switch"
            aria-checked={adminModifiers.espTargetHighlight}
            onClick={() => {
              const next = !adminModifiers.espTargetHighlight;
              onUpdateModifiers({
                ...adminModifiers,
                espTargetHighlight: next,
              });
              notify(
                next
                  ? 'ESP Objetivo activado en partida'
                  : 'ESP Objetivo desactivado'
              );
            }}
            className={`text-left p-4 rounded-xl border transition-all cursor-pointer space-y-2 ${
              adminModifiers.espTargetHighlight
                ? 'bg-[#2C1F12] border-[#FBBC05]'
                : 'bg-white/5 border-white/10 hover:border-white/25'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-white">
                <Crosshair className="w-4 h-4 text-[#FBBC05]" />
                <span>ESP Objetivo</span>
              </span>
              <span
                className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded ${
                  adminModifiers.espTargetHighlight
                    ? 'bg-[#FBBC05] text-[#121417]'
                    : 'bg-white/10 text-[#A1A7B3]'
                }`}
              >
                {adminModifiers.espTargetHighlight ? 'ON' : 'OFF'}
              </span>
            </div>
              <p className="text-xs text-[#A1A7B3] leading-relaxed">
              Marca la respuesta exacta en pantalla y muestra coincidencia en
              vivo.
            </p>
          </button>

          {/* Infinite XP */}
          <button
            type="button"
            role="switch"
            aria-checked={adminModifiers.infiniteXp}
            onClick={() => {
              const next = !adminModifiers.infiniteXp;
              onUpdateModifiers({
                ...adminModifiers,
                infiniteXp: next,
              });
              notify(
                next
                  ? 'XP Infinita (×5 XP) activada'
                  : 'XP Infinita desactivada'
              );
            }}
            className={`text-left p-4 rounded-xl border transition-all cursor-pointer space-y-2 ${
              adminModifiers.infiniteXp
                ? 'bg-[#2B1D38] border-[#A855F7]'
                : 'bg-white/5 border-white/10 hover:border-white/25'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-white">
                <Sparkles className="w-4 h-4 text-[#C084FC]" />
                <span>XP Infinita</span>
              </span>
              <span
                className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded ${
                  adminModifiers.infiniteXp
                    ? 'bg-[#A855F7] text-white'
                    : 'bg-white/10 text-[#A1A7B3]'
                }`}
              >
                {adminModifiers.infiniteXp ? '×5 XP' : 'OFF'}
              </span>
            </div>
            <p className="text-xs text-[#A1A7B3] leading-relaxed">
              Multiplica ×5 toda la XP que ganas en partidas y minijuegos para
              subir de nivel más rápido.
            </p>
          </button>

          {/* Freeze Timer */}
          <button
            type="button"
            role="switch"
            aria-checked={adminModifiers.freezeTimer}
            onClick={() => {
              const next = !adminModifiers.freezeTimer;
              onUpdateModifiers({
                ...adminModifiers,
                freezeTimer: next,
              });
              notify(
                next
                  ? 'Congelar Tiempo activado en Contrareloj'
                  : 'Congelar Tiempo desactivado'
              );
            }}
            className={`text-left p-4 rounded-xl border transition-all cursor-pointer space-y-2 ${
              adminModifiers.freezeTimer
                ? 'bg-[#0F2A36] border-[#06B6D4]'
                : 'bg-white/5 border-white/10 hover:border-white/25'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-white">
                <Snowflake className="w-4 h-4 text-[#22D3EE]" />
                <span>Freeze Timer</span>
              </span>
              <span
                className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded ${
                  adminModifiers.freezeTimer
                    ? 'bg-[#06B6D4] text-[#121417]'
                    : 'bg-white/10 text-[#A1A7B3]'
                }`}
              >
                {adminModifiers.freezeTimer ? 'ON' : 'OFF'}
              </span>
            </div>
            <p className="text-xs text-[#A1A7B3] leading-relaxed">
              Detiene por completo la cuenta atrás en el modo Contrareloj 60s.
            </p>
          </button>

          {/* Always Show Memory */}
          <button
            type="button"
            role="switch"
            aria-checked={adminModifiers.alwaysShowMemory}
            onClick={() => {
              const next = !adminModifiers.alwaysShowMemory;
              onUpdateModifiers({
                ...adminModifiers,
                alwaysShowMemory: next,
              });
              notify(
                next
                  ? 'Visión Permanente activada en Memoria Visual'
                  : 'Visión Permanente desactivada'
              );
            }}
            className={`text-left p-4 rounded-xl border transition-all cursor-pointer space-y-2 ${
              adminModifiers.alwaysShowMemory
                ? 'bg-[#311A22] border-[#F43F5E]'
                : 'bg-white/5 border-white/10 hover:border-white/25'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-white">
                <Eye className="w-4 h-4 text-[#FB7185]" />
                <span>Visión ∞</span>
              </span>
              <span
                className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded ${
                  adminModifiers.alwaysShowMemory
                    ? 'bg-[#F43F5E] text-white'
                    : 'bg-white/10 text-[#A1A7B3]'
                }`}
              >
                {adminModifiers.alwaysShowMemory ? 'ON' : 'OFF'}
              </span>
            </div>
            <p className="text-xs text-[#A1A7B3] leading-relaxed">
              Mantiene visible el color objetivo en Memoria Visual sin
              ocultarse.
            </p>
          </button>

          {/* Ronda Dorada Permanente */}
          <button
            type="button"
            role="switch"
            aria-checked={adminModifiers.goldenFever}
            onClick={() => {
              const next = !adminModifiers.goldenFever;
              onUpdateModifiers({
                ...adminModifiers,
                goldenFever: next,
              });
              notify(
                next
                  ? 'Ronda Dorada Permanente (×2) activada'
                  : 'Ronda Dorada Permanente desactivada'
              );
            }}
            className={`text-left p-4 rounded-xl border transition-all cursor-pointer space-y-2 ${
              adminModifiers.goldenFever
                ? 'bg-[#2C220B] border-[#F59E0B]'
                : 'bg-white/5 border-white/10 hover:border-white/25'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-white">
                <Crown className="w-4 h-4 text-[#FCD34D]" />
                <span>Ronda Dorada ∞</span>
              </span>
              <span
                className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded ${
                  adminModifiers.goldenFever
                    ? 'bg-[#F59E0B] text-[#121417]'
                    : 'bg-white/10 text-[#A1A7B3]'
                }`}
              >
                {adminModifiers.goldenFever ? '×2 PTS' : 'OFF'}
              </span>
            </div>
            <p className="text-xs text-[#A1A7B3] leading-relaxed">
              Convierte todas las rondas en Rondas Doradas con doble puntuación
              (×2).
            </p>
          </button>

          {/* Turbo Racha x2 */}
          <button
            type="button"
            role="switch"
            aria-checked={adminModifiers.doubleStreakBonus}
            onClick={() => {
              const next = !adminModifiers.doubleStreakBonus;
              onUpdateModifiers({
                ...adminModifiers,
                doubleStreakBonus: next,
              });
              notify(
                next
                  ? 'Turbo Racha ×2 activado'
                  : 'Turbo Racha ×2 desactivado'
              );
            }}
            className={`text-left p-4 rounded-xl border transition-all cursor-pointer space-y-2 ${
              adminModifiers.doubleStreakBonus
                ? 'bg-[#331A10] border-[#F97316]'
                : 'bg-white/5 border-white/10 hover:border-white/25'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-white">
                <Flame className="w-4 h-4 text-[#FB923C]" />
                <span>Turbo Racha ×2</span>
              </span>
              <span
                className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded ${
                  adminModifiers.doubleStreakBonus
                    ? 'bg-[#F97316] text-white'
                    : 'bg-white/10 text-[#A1A7B3]'
                }`}
              >
                {adminModifiers.doubleStreakBonus ? '×2' : 'OFF'}
              </span>
            </div>
            <p className="text-xs text-[#A1A7B3] leading-relaxed">
              Duplica el bono por racha de aciertos en todas las rondas.
            </p>
          </button>

          {/* Solo 2 Opciones */}
          <button
            type="button"
            role="switch"
            aria-checked={adminModifiers.twoChoicesOnly}
            onClick={() => {
              const next = !adminModifiers.twoChoicesOnly;
              onUpdateModifiers({
                ...adminModifiers,
                twoChoicesOnly: next,
              });
              notify(
                next
                  ? 'Solo 2 Opciones activado (50/50 permanente)'
                  : 'Solo 2 Opciones desactivado'
              );
            }}
            className={`text-left p-4 rounded-xl border transition-all cursor-pointer space-y-2 ${
              adminModifiers.twoChoicesOnly
                ? 'bg-[#1E1B4B] border-[#6366F1]'
                : 'bg-white/5 border-white/10 hover:border-white/25'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-white">
                <ArrowLeftRight className="w-4 h-4 text-[#818CF8]" />
                <span>Solo 2 Opciones</span>
              </span>
              <span
                className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded ${
                  adminModifiers.twoChoicesOnly
                    ? 'bg-[#6366F1] text-white'
                    : 'bg-white/10 text-[#A1A7B3]'
                }`}
              >
                {adminModifiers.twoChoicesOnly ? 'ON' : 'OFF'}
              </span>
            </div>
            <p className="text-xs text-[#A1A7B3] leading-relaxed">
              Descarta automáticamente todas las opciones incorrectas salvo una.
            </p>
          </button>

          {/* Imán de Puntos */}
          <button
            type="button"
            role="switch"
            aria-checked={adminModifiers.autoMagnetBonus}
            onClick={() => {
              const next = !adminModifiers.autoMagnetBonus;
              onUpdateModifiers({
                ...adminModifiers,
                autoMagnetBonus: next,
              });
              notify(
                next
                  ? 'Imán de Puntos (+50% infinito) activado'
                  : 'Imán de Puntos desactivado'
              );
            }}
            className={`text-left p-4 rounded-xl border transition-all cursor-pointer space-y-2 ${
              adminModifiers.autoMagnetBonus
                ? 'bg-[#064E3B] border-[#10B981]'
                : 'bg-white/5 border-white/10 hover:border-white/25'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-white">
                <Magnet className="w-4 h-4 text-[#34D399]" />
                <span>Imán de Puntos</span>
              </span>
              <span
                className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded ${
                  adminModifiers.autoMagnetBonus
                    ? 'bg-[#10B981] text-[#121417]'
                    : 'bg-white/10 text-[#A1A7B3]'
                }`}
              >
                {adminModifiers.autoMagnetBonus ? '+50% ∞' : 'OFF'}
              </span>
            </div>
            <p className="text-xs text-[#A1A7B3] leading-relaxed">
              Aplica un bono permanente de ×1.5 en puntos por acierto sin gastar cargas.
            </p>
          </button>

          {/* Auto-Pista Gratis */}
          <button
            type="button"
            role="switch"
            aria-checked={adminModifiers.autoHintFree}
            onClick={() => {
              const next = !adminModifiers.autoHintFree;
              onUpdateModifiers({
                ...adminModifiers,
                autoHintFree: next,
              });
              notify(
                next
                  ? 'Auto-Pista Gratis activada en cada ronda'
                  : 'Auto-Pista Gratis desactivada'
              );
            }}
            className={`text-left p-4 rounded-xl border transition-all cursor-pointer space-y-2 ${
              adminModifiers.autoHintFree
                ? 'bg-[#292009] border-[#FBBF24]'
                : 'bg-white/5 border-white/10 hover:border-white/25'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-white">
                <Lightbulb className="w-4 h-4 text-[#FBBF24]" />
                <span>Auto-Pista Gratis</span>
              </span>
              <span
                className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded ${
                  adminModifiers.autoHintFree
                    ? 'bg-[#FBBF24] text-[#121417]'
                    : 'bg-white/10 text-[#A1A7B3]'
                }`}
              >
                {adminModifiers.autoHintFree ? 'AUTO' : 'OFF'}
              </span>
            </div>
            <p className="text-xs text-[#A1A7B3] leading-relaxed">
              Revela automáticamente la pista cromática al iniciar cada ronda sin penalización.
            </p>
          </button>

          {/* Súper Racha +3 */}
          <button
            type="button"
            role="switch"
            aria-checked={adminModifiers.tripleStreakStep}
            onClick={() => {
              const next = !adminModifiers.tripleStreakStep;
              onUpdateModifiers({
                ...adminModifiers,
                tripleStreakStep: next,
              });
              notify(
                next
                  ? 'Súper Racha +3 activada (+3 racha por acierto)'
                  : 'Súper Racha +3 desactivada'
              );
            }}
            className={`text-left p-4 rounded-xl border transition-all cursor-pointer space-y-2 ${
              adminModifiers.tripleStreakStep
                ? 'bg-[#361522] border-[#EC4899]'
                : 'bg-white/5 border-white/10 hover:border-white/25'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-white">
                <Flame className="w-4 h-4 text-[#F472B6]" />
                <span>Súper Racha +3</span>
              </span>
              <span
                className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded ${
                  adminModifiers.tripleStreakStep
                    ? 'bg-[#EC4899] text-white'
                    : 'bg-white/10 text-[#A1A7B3]'
                }`}
              >
                {adminModifiers.tripleStreakStep ? '+3/HIT' : 'OFF'}
              </span>
            </div>
            <p className="text-xs text-[#A1A7B3] leading-relaxed">
              Cada ronda acertada suma +3 puntos de racha de golpe para escalar bonos rápido.
            </p>
          </button>

          {/* Modo Fiebre ∞ */}
          <button
            type="button"
            role="switch"
            aria-checked={adminModifiers.feverAlwaysOn}
            onClick={() => {
              const next = !adminModifiers.feverAlwaysOn;
              onUpdateModifiers({
                ...adminModifiers,
                feverAlwaysOn: next,
              });
              notify(
                next
                  ? 'Modo Fiebre ×1.5 permanente activado'
                  : 'Modo Fiebre permanente desactivado'
              );
            }}
            className={`text-left p-4 rounded-xl border transition-all cursor-pointer space-y-2 ${
              adminModifiers.feverAlwaysOn
                ? 'bg-[#361B12] border-[#EA580C]'
                : 'bg-white/5 border-white/10 hover:border-white/25'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-white">
                <Flame className="w-4 h-4 text-[#FB923C]" />
                <span>Modo Fiebre ∞</span>
              </span>
              <span
                className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded ${
                  adminModifiers.feverAlwaysOn
                    ? 'bg-[#EA580C] text-white'
                    : 'bg-white/10 text-[#A1A7B3]'
                }`}
              >
                {adminModifiers.feverAlwaysOn ? '×1.5 ON' : 'OFF'}
              </span>
            </div>
            <p className="text-xs text-[#A1A7B3] leading-relaxed">
              Activa el multiplicador ×1.5 de Combo Fiebre desde la ronda 1 sin esperar a racha 5.
            </p>
          </button>

          {/* Apuesta x2 Sin Riesgo */}
          <button
            type="button"
            role="switch"
            aria-checked={adminModifiers.autoDoubleBet}
            onClick={() => {
              const next = !adminModifiers.autoDoubleBet;
              onUpdateModifiers({
                ...adminModifiers,
                autoDoubleBet: next,
              });
              notify(
                next
                  ? 'Apuesta ×2 Sin Riesgo activada en todas las rondas'
                  : 'Apuesta ×2 Sin Riesgo desactivada'
              );
            }}
            className={`text-left p-4 rounded-xl border transition-all cursor-pointer space-y-2 ${
              adminModifiers.autoDoubleBet
                ? 'bg-[#172836] border-[#38BDF8]'
                : 'bg-white/5 border-white/10 hover:border-white/25'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-white">
                <Zap className="w-4 h-4 text-[#38BDF8]" />
                <span>Apuesta ×2 Sin Riesgo</span>
              </span>
              <span
                className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded ${
                  adminModifiers.autoDoubleBet
                    ? 'bg-[#38BDF8] text-[#0F172A]'
                    : 'bg-white/10 text-[#A1A7B3]'
                }`}
              >
                {adminModifiers.autoDoubleBet ? '×2 SAFE' : 'OFF'}
              </span>
            </div>
              <p className="text-xs text-[#A1A7B3] leading-relaxed">
              Dobla automáticamente todas las recompensas sin anular tus Escudos de racha.
            </p>
          </button>

          {/* Rayos X ΔE */}
          <button
            type="button"
            role="switch"
            aria-checked={adminModifiers.xrayDeltaMeter}
            onClick={() => {
              const next = !adminModifiers.xrayDeltaMeter;
              onUpdateModifiers({
                ...adminModifiers,
                xrayDeltaMeter: next,
              });
              notify(
                next
                  ? 'Rayos X ΔE activado sobre todas las fichas'
                  : 'Rayos X ΔE desactivado'
              );
            }}
            className={`text-left p-4 rounded-xl border transition-all cursor-pointer space-y-2 ${
              adminModifiers.xrayDeltaMeter
                ? 'bg-[#172554] border-[#60A5FA]'
                : 'bg-white/5 border-white/10 hover:border-white/25'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-white">
                <Radar className="w-4 h-4 text-[#60A5FA]" />
                <span>Rayos X ΔE</span>
              </span>
              <span
                className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded ${
                  adminModifiers.xrayDeltaMeter
                    ? 'bg-[#60A5FA] text-[#0F172A]'
                    : 'bg-white/10 text-[#A1A7B3]'
                }`}
              >
                {adminModifiers.xrayDeltaMeter ? 'X-RAY' : 'OFF'}
              </span>
            </div>
            <p className="text-xs text-[#A1A7B3] leading-relaxed">
              Muestra en vivo el % de similitud y distancia ΔE sobre cada muestra de color.
            </p>
          </button>

          {/* Reflejo Instantáneo +150 */}
          <button
            type="button"
            role="switch"
            aria-checked={adminModifiers.instantSpeedBonus}
            onClick={() => {
              const next = !adminModifiers.instantSpeedBonus;
              onUpdateModifiers({
                ...adminModifiers,
                instantSpeedBonus: next,
              });
              notify(
                next
                  ? 'Reflejo Instantáneo (+150 pts) activado'
                  : 'Reflejo Instantáneo desactivado'
              );
            }}
            className={`text-left p-4 rounded-xl border transition-all cursor-pointer space-y-2 ${
              adminModifiers.instantSpeedBonus
                ? 'bg-[#064E3B] border-[#34D399]'
                : 'bg-white/5 border-white/10 hover:border-white/25'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-white">
                <Zap className="w-4 h-4 text-[#34D399]" />
                <span>Reflejo +150 ∞</span>
              </span>
              <span
                className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded ${
                  adminModifiers.instantSpeedBonus
                    ? 'bg-[#34D399] text-[#064E3B]'
                    : 'bg-white/10 text-[#A1A7B3]'
                }`}
              >
                {adminModifiers.instantSpeedBonus ? '+150' : 'OFF'}
              </span>
            </div>
            <p className="text-xs text-[#A1A7B3] leading-relaxed">
              Otorga siempre el máximo bono Reflejo (+150 pts) sin importar el tiempo.
            </p>
          </button>

          {/* Auto 50/50 */}
          <button
            type="button"
            role="switch"
            aria-checked={adminModifiers.autoEliminateHalf}
            onClick={() => {
              const next = !adminModifiers.autoEliminateHalf;
              onUpdateModifiers({
                ...adminModifiers,
                autoEliminateHalf: next,
              });
              notify(
                next
                  ? 'Auto 50/50 activado al iniciar cada ronda'
                  : 'Auto 50/50 desactivado'
              );
            }}
            className={`text-left p-4 rounded-xl border transition-all cursor-pointer space-y-2 ${
              adminModifiers.autoEliminateHalf
                ? 'bg-[#3B1721] border-[#FB7185]'
                : 'bg-white/5 border-white/10 hover:border-white/25'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-white">
                <Bomb className="w-4 h-4 text-[#FB7185]" />
                <span>Auto 50/50</span>
              </span>
              <span
                className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded ${
                  adminModifiers.autoEliminateHalf
                    ? 'bg-[#FB7185] text-[#121417]'
                    : 'bg-white/10 text-[#A1A7B3]'
                }`}
              >
                {adminModifiers.autoEliminateHalf ? 'AUTO' : 'OFF'}
              </span>
            </div>
            <p className="text-xs text-[#A1A7B3] leading-relaxed">
              Elimina gratis la mitad de las fichas incorrectas al comenzar cada ronda.
            </p>
          </button>

          {/* Jackpot +500 */}
          <button
            type="button"
            role="switch"
            aria-checked={adminModifiers.jackpotRounds}
            onClick={() => {
              const next = !adminModifiers.jackpotRounds;
              onUpdateModifiers({
                ...adminModifiers,
                jackpotRounds: next,
              });
              notify(
                next
                  ? 'Jackpot +500 activado en cada acierto'
                  : 'Jackpot +500 desactivado'
              );
            }}
            className={`text-left p-4 rounded-xl border transition-all cursor-pointer space-y-2 ${
              adminModifiers.jackpotRounds
                ? 'bg-[#3A280A] border-[#FBBF24]'
                : 'bg-white/5 border-white/10 hover:border-white/25'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-white">
                <Crown className="w-4 h-4 text-[#FBBF24]" />
                <span>Jackpot +500</span>
              </span>
              <span
                className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded ${
                  adminModifiers.jackpotRounds
                    ? 'bg-[#FBBF24] text-[#121417]'
                    : 'bg-white/10 text-[#A1A7B3]'
                }`}
              >
                {adminModifiers.jackpotRounds ? '+500' : 'OFF'}
              </span>
            </div>
            <p className="text-xs text-[#A1A7B3] leading-relaxed">
              Suma un premio plano adicional de +500 pts por cada respuesta correcta.
            </p>
          </button>

          {/* Escudo Eterno */}
          <button
            type="button"
            role="switch"
            aria-checked={adminModifiers.autoShieldFree}
            onClick={() => {
              const next = !adminModifiers.autoShieldFree;
              onUpdateModifiers({
                ...adminModifiers,
                autoShieldFree: next,
              });
              notify(
                next
                  ? 'Escudo Eterno activado (racha invulnerable gratis)'
                  : 'Escudo Eterno desactivado'
              );
            }}
            className={`text-left p-4 rounded-xl border transition-all cursor-pointer space-y-2 ${
              adminModifiers.autoShieldFree
                ? 'bg-[#064E3B] border-[#10B981]'
                : 'bg-white/5 border-white/10 hover:border-white/25'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-white">
                <ShieldCheck className="w-4 h-4 text-[#34D399]" />
                <span>Escudo Eterno</span>
              </span>
              <span
                className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded ${
                  adminModifiers.autoShieldFree
                    ? 'bg-[#10B981] text-[#052E16]'
                    : 'bg-white/10 text-[#A1A7B3]'
                }`}
              >
                {adminModifiers.autoShieldFree ? 'SHIELD ∞' : 'OFF'}
              </span>
            </div>
            <p className="text-xs text-[#A1A7B3] leading-relaxed">
              Protege tu racha sin gastar Escudos incluso si fallas una Apuesta ×2.
            </p>
          </button>

          {/* Cambios de Color ∞ */}
          <button
            type="button"
            role="switch"
            aria-checked={adminModifiers.unlimitedSkips}
            onClick={() => {
              const next = !adminModifiers.unlimitedSkips;
              onUpdateModifiers({
                ...adminModifiers,
                unlimitedSkips: next,
              });
              notify(
                next
                  ? 'Cambios de color ∞ activados (tecla R)'
                  : 'Cambios de color ∞ desactivados'
              );
            }}
            className={`text-left p-4 rounded-xl border transition-all cursor-pointer space-y-2 ${
              adminModifiers.unlimitedSkips
                ? 'bg-[#1E293B] border-[#38BDF8]'
                : 'bg-white/5 border-white/10 hover:border-white/25'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-white">
                <Shuffle className="w-4 h-4 text-[#38BDF8]" />
                <span>Cambios ∞</span>
              </span>
              <span
                className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded ${
                  adminModifiers.unlimitedSkips
                    ? 'bg-[#38BDF8] text-[#0F172A]'
                    : 'bg-white/10 text-[#A1A7B3]'
                }`}
              >
                {adminModifiers.unlimitedSkips ? 'REROLL ∞' : 'OFF'}
              </span>
            </div>
            <p className="text-xs text-[#A1A7B3] leading-relaxed">
              Salta y regenera cualquier color difícil ilimitadas veces sin perder racha.
            </p>
          </button>

          {/* Auto-Calibrado Mezcla Lab */}
          <button
            type="button"
            role="switch"
            aria-checked={adminModifiers.mixerEasyTolerance}
            onClick={() => {
              const next = !adminModifiers.mixerEasyTolerance;
              onUpdateModifiers({
                ...adminModifiers,
                mixerEasyTolerance: next,
              });
              notify(
                next
                  ? 'Auto-Calibrado Mezcla (-15% meta + botón Calibrar) activado'
                  : 'Auto-Calibrado Mezcla desactivado'
              );
            }}
            className={`text-left p-4 rounded-xl border transition-all cursor-pointer space-y-2 ${
              adminModifiers.mixerEasyTolerance
                ? 'bg-[#2E1065] border-[#A855F7]'
                : 'bg-white/5 border-white/10 hover:border-white/25'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-white">
                <Sliders className="w-4 h-4 text-[#C084FC]" />
                <span>Mezcla Asistida</span>
              </span>
              <span
                className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded ${
                  adminModifiers.mixerEasyTolerance
                    ? 'bg-[#A855F7] text-white'
                    : 'bg-white/10 text-[#A1A7B3]'
                }`}
              >
                {adminModifiers.mixerEasyTolerance ? '-15% META' : 'OFF'}
              </span>
            </div>
            <p className="text-xs text-[#A1A7B3] leading-relaxed">
              Reduce la meta de Mezcla Lab un 15% y habilita el botón de calibrado rápido.
            </p>
          </button>

          {/* Bote Mega +2500 */}
          <button
            type="button"
            role="switch"
            aria-checked={adminModifiers.megaJackpot}
            onClick={() => {
              const next = !adminModifiers.megaJackpot;
              onUpdateModifiers({
                ...adminModifiers,
                megaJackpot: next,
              });
              notify(
                next
                  ? 'Bote Mega (+2 500 pts por ronda) activado'
                  : 'Bote Mega desactivado'
              );
            }}
            className={`text-left p-4 rounded-xl border transition-all cursor-pointer space-y-2 ${
              adminModifiers.megaJackpot
                ? 'bg-[#422006] border-[#FACC15]'
                : 'bg-white/5 border-white/10 hover:border-white/25'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-white">
                <Crown className="w-4 h-4 text-[#FDE047]" />
                <span>Bote Mega</span>
              </span>
              <span
                className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded ${
                  adminModifiers.megaJackpot
                    ? 'bg-[#FACC15] text-[#121417]'
                    : 'bg-white/10 text-[#A1A7B3]'
                }`}
              >
                {adminModifiers.megaJackpot ? '+2 500' : 'OFF'}
              </span>
            </div>
            <p className="text-xs text-[#A1A7B3] leading-relaxed">
              Premio plano masivo de +2 500 pts extra por cada acierto en la arena.
            </p>
          </button>

          {/* Cero Penalización */}
          <button
            type="button"
            role="switch"
            aria-checked={adminModifiers.zeroPenalty}
            onClick={() => {
              const next = !adminModifiers.zeroPenalty;
              onUpdateModifiers({
                ...adminModifiers,
                zeroPenalty: next,
              });
              notify(
                next
                  ? 'Cero Penalización activado (pistas gratis + racha intacta)'
                  : 'Cero Penalización desactivado'
              );
            }}
            className={`text-left p-4 rounded-xl border transition-all cursor-pointer space-y-2 ${
              adminModifiers.zeroPenalty
                ? 'bg-[#064E3B] border-[#34D399]'
                : 'bg-white/5 border-white/10 hover:border-white/25'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-white">
                <Shield className="w-4 h-4 text-[#6EE7B7]" />
                <span>Cero Penalización</span>
              </span>
              <span
                className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded ${
                  adminModifiers.zeroPenalty
                    ? 'bg-[#34D399] text-[#052E16]'
                    : 'bg-white/10 text-[#A1A7B3]'
                }`}
              >
                {adminModifiers.zeroPenalty ? '0 PENALIZ.' : 'OFF'}
              </span>
            </div>
            <p className="text-xs text-[#A1A7B3] leading-relaxed">
              Las pistas no restan puntos y conserva tu racha automáticamente si fallas.
            </p>
          </button>

          {/* Ultra XP x10 */}
          <button
            type="button"
            role="switch"
            aria-checked={adminModifiers.ultraXp10}
            onClick={() => {
              const next = !adminModifiers.ultraXp10;
              onUpdateModifiers({
                ...adminModifiers,
                ultraXp10: next,
              });
              notify(
                next
                  ? 'Ultra XP ×10 activado en partidas y minijuegos'
                  : 'Ultra XP ×10 desactivado'
              );
            }}
            className={`text-left p-4 rounded-xl border transition-all cursor-pointer space-y-2 ${
              adminModifiers.ultraXp10
                ? 'bg-[#500724] border-[#F472B6]'
                : 'bg-white/5 border-white/10 hover:border-white/25'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-white">
                <Sparkles className="w-4 h-4 text-[#F472B6]" />
                <span>Ultra XP ×10</span>
              </span>
              <span
                className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded ${
                  adminModifiers.ultraXp10
                    ? 'bg-[#F472B6] text-[#121417]'
                    : 'bg-white/10 text-[#A1A7B3]'
                }`}
              >
                {adminModifiers.ultraXp10 ? 'XP ×10' : 'OFF'}
              </span>
            </div>
            <p className="text-xs text-[#A1A7B3] leading-relaxed">
              Multiplica por ×10 la experiencia ganada para subir de nivel al instante.
            </p>
          </button>
        </div>

        {/* Multiplier + Quick Match Actions */}
        <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-[#A1A7B3]">
              Multiplicador:
            </span>
            <div className="flex flex-wrap items-center p-1 bg-white/5 rounded-lg">
              {([1, 2, 5, 10, 25, 50, 100] as ScoreMultiplier[]).map((mult) => (
                <button
                  key={mult}
                  type="button"
                  onClick={() => {
                    onUpdateModifiers({
                      ...adminModifiers,
                      scoreMultiplier: mult,
                    });
                    notify(`Multiplicador ×${mult} aplicado`);
                  }}
                  className={`px-3 py-1 text-xs font-mono font-bold rounded-md transition-colors cursor-pointer tabular-nums ${
                    adminModifiers.scoreMultiplier === mult
                      ? 'bg-white text-[#121417]'
                      : 'text-[#A1A7B3] hover:text-white'
                  }`}
                >
                  ×{mult}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onInstantWinRound();
                notify('Ronda actual ganada automáticamente');
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#34A853] hover:bg-[#2B8A44] text-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Ganar ronda actual</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onInstantWinMatch();
                notify('Partida completada al instante');
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#4285F4] hover:bg-[#3367D6] text-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Trophy className="w-3.5 h-3.5" />
              <span>Auto-Ganar partida</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onSkipRound();
                notify('Nueva ronda generada');
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-white/10 hover:bg-white/15 text-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FastForward className="w-3.5 h-3.5" />
              <span>Saltar ronda</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onGrantStreak(5);
                notify('+5 de racha añadidos');
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-white/10 hover:bg-white/15 text-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Flame className="w-3.5 h-3.5 text-[#FBBC05]" />
              <span>+5 Racha</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onGrantStreak(10);
                notify('+10 de racha añadidos');
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#F97316]/25 hover:bg-[#F97316]/35 text-[#FDBA74] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Flame className="w-3.5 h-3.5 text-[#FB923C]" />
              <span>+10 Racha</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onGrantMatchScore(5000);
                notify('+5 000 pts sumados a la partida');
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-white/10 hover:bg-white/15 text-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Coins className="w-3.5 h-3.5 text-[#34D399]" />
              <span>+5 000 pts partida</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onGrantMatchScore(25000);
                notify('+25 000 pts sumados a la partida');
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#10B981]/20 hover:bg-[#10B981]/30 text-[#6EE7B7] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Coins className="w-3.5 h-3.5 text-[#34D399]" />
              <span>+25 000 pts partida</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onGrantMatchScore(100000);
                notify('+100 000 pts sumados al instante');
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#10B981]/30 hover:bg-[#10B981]/40 text-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Coins className="w-3.5 h-3.5 text-[#A7F3D0]" />
              <span>+100k pts</span>
            </button>
            {onGrantXp && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    onGrantXp(5000);
                    notify('+5 000 XP añadidos a tu cuenta');
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-white/10 hover:bg-white/15 text-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#C084FC]" />
                  <span>+5 000 XP</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onGrantXp(25000);
                    notify('+25 000 XP añadidos a tu cuenta');
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#A855F7]/20 hover:bg-[#A855F7]/30 text-[#E9D5FF] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#C084FC]" />
                  <span>+25 000 XP</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onGrantXp(100000);
                    notify('+100 000 XP añadidos a tu cuenta');
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#A855F7]/35 hover:bg-[#A855F7]/45 text-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#E9D5FF]" />
                  <span>+100k XP</span>
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => {
                onGrantItems({
                  freeHints: stats.freeHints + 10,
                  eliminators: stats.eliminators + 10,
                  streakShields: stats.streakShields + 10,
                });
                notify('+10 Bombas, +10 Pistas y +10 Escudos añadidos');
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#FBBC05]/20 hover:bg-[#FBBC05]/30 text-[#FDE68A] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <PackagePlus className="w-3.5 h-3.5 text-[#FBBC05]" />
              <span>+10 Kits tácticos</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onGrantLife();
                notify('+1 Vida añadida en partida');
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-white/10 hover:bg-white/15 text-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Heart className="w-3.5 h-3.5 text-[#F87171]" />
              <span>+1 Vida</span>
            </button>
            {onGrantTimeBlitz && (
              <button
                type="button"
                onClick={() => {
                  onGrantTimeBlitz(15000);
                  notify('+15s añadidos al reloj Contrareloj');
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-white/10 hover:bg-white/15 text-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Clock className="w-3.5 h-3.5 text-[#67E8F9]" />
                <span>+15s Blitz</span>
              </button>
            )}
          </div>
        </div>

        {/* Instant Mode & Match Type Launcher */}
        <div className="pt-4 border-t border-white/10 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-[#A1A7B3]">
              <Gamepad2 className="w-3.5 h-3.5 text-[#FBBC05]" />
              <span>Iniciar modo rápido:</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center p-0.5 bg-white/5 rounded-lg text-[11px]">
                {(
                  [
                    { id: 'easy', label: 'Fácil' },
                    { id: 'normal', label: 'Normal' },
                    { id: 'expert', label: 'Experto' },
                  ] as const
                ).map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setQuickDiff(d.id)}
                    className={`px-2 py-1 rounded-md font-semibold transition-colors cursor-pointer ${
                      quickDiff === d.id
                        ? 'bg-white text-[#121417]'
                        : 'text-[#A1A7B3] hover:text-white'
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
              <div className="flex items-center p-0.5 bg-white/5 rounded-lg text-[11px] font-mono">
                {(
                  [
                    { id: 'hex', label: 'HEX' },
                    { id: 'rgb', label: 'RGB' },
                    { id: 'hsl', label: 'HSL' },
                    { id: 'mixed', label: 'MIXTO' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setQuickFormat(f.id)}
                    className={`px-2 py-1 rounded-md font-semibold transition-colors cursor-pointer ${
                      quickFormat === f.id
                        ? 'bg-[#FBBC05] text-[#121417]'
                        : 'text-[#A1A7B3] hover:text-white'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'classic', label: 'Código → Color' },
                { id: 'reverse', label: 'Color → Código' },
                { id: 'mixer', label: 'Mezcla Lab' },
                { id: 'harmony', label: 'Armonía' },
                { id: 'memory', label: 'Memoria' },
                { id: 'contrast', label: 'Contraste WCAG' },
                { id: 'gradient', label: 'Gradiente' },
                { id: 'temperature', label: 'Temperatura' },
                { id: 'sequence', label: 'Secuencia' },
                { id: 'inverse', label: 'Negativo RGB' },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() =>
                  onLaunchMode(m.id, activeMatchType, quickDiff, quickFormat)
                }
                className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  activeMode === m.id
                    ? 'bg-white text-[#121417] font-semibold'
                    : 'bg-white/10 text-white hover:bg-white/20'
                }`}
              >
                {m.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() =>
                onLaunchMode(activeMode, 'endless', quickDiff, quickFormat)
              }
              className={`px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                activeMatchType === 'endless'
                  ? 'bg-[#8B5CF6] text-white'
                  : 'bg-[#8B5CF6]/20 text-[#DDD6FE] hover:bg-[#8B5CF6]/35'
              }`}
            >
              Infinito Libre
            </button>
            <button
              type="button"
              onClick={() =>
                onLaunchMode(activeMode, 'marathon', quickDiff, quickFormat)
              }
              className={`px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                activeMatchType === 'marathon'
                  ? 'bg-[#34A853] text-white'
                  : 'bg-[#34A853]/20 text-[#86EFAC] hover:bg-[#34A853]/35'
              }`}
            >
              Maratón 20
            </button>
            <button
              type="button"
              onClick={() =>
                onLaunchMode(activeMode, 'blitz', quickDiff, quickFormat)
              }
              className={`px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                activeMatchType === 'blitz'
                  ? 'bg-[#FBBC05] text-[#121417]'
                  : 'bg-[#FBBC05]/20 text-[#FDE68A] hover:bg-[#FBBC05]/30'
              }`}
            >
              Contrareloj 60s
            </button>
            <button
              type="button"
              onClick={() =>
                onLaunchMode(activeMode, 'lightning', quickDiff, quickFormat)
              }
              className={`px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                activeMatchType === 'lightning'
                  ? 'bg-[#06B6D4] text-[#121417]'
                  : 'bg-[#06B6D4]/20 text-[#A5F3FC] hover:bg-[#06B6D4]/30'
              }`}
            >
              Relámpago 15s
            </button>
            <button
              type="button"
              onClick={() =>
                onLaunchMode(activeMode, 'sudden', quickDiff, quickFormat)
              }
              className={`px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                activeMatchType === 'sudden'
                  ? 'bg-[#EA4335] text-white'
                  : 'bg-[#EA4335]/20 text-[#FCA5A5] hover:bg-[#EA4335]/35'
              }`}
            >
              Muerte Súbita
            </button>
            <button
              type="button"
              onClick={() => {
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
                const pickedFormat =
                  allFormats[Math.floor(Math.random() * allFormats.length)];
                onLaunchMode(pickedMode, pickedFormat, quickDiff, quickFormat);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-md bg-white/15 text-[#FBBC05] hover:bg-white/25 transition-colors cursor-pointer"
            >
              <Shuffle className="w-3 h-3" />
              <span>Sorpresa</span>
            </button>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Game Parameters */}
        <section
          id="admin-rules"
          className="lg:col-span-7 bg-white border border-[#E2E5EA] rounded-xl p-6 space-y-6"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-[#5A6270]" />
              <h2 className="text-base font-semibold text-[#121417]">
                Reglas y puntuación
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                onResetConfig();
                notify('Valores predeterminados restaurados');
              }}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#5A6270] hover:text-[#121417] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restablecer</span>
            </button>
          </div>

          {/* Rounds per match */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[#121417]">
                Rondas por partida estándar
              </span>
              <span className="font-mono text-[#5A6270] tabular-nums">
                {adminConfig.roundsPerMatch} rondas
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {[5, 10, 15, 20].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() =>
                    onUpdateConfig({ ...adminConfig, roundsPerMatch: val })
                  }
                  className={`py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer tabular-nums ${
                    adminConfig.roundsPerMatch === val
                      ? 'bg-[#121417] text-white border-[#121417]'
                      : 'bg-[#F5F6F8] text-[#121417] border-transparent hover:border-[#CBD2DC]'
                  }`}
                >
                  {val}
                </button>
              ))}
            </div>
          </div>

          {/* Survival lives */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[#121417]">
                Vidas en modo Supervivencia
              </span>
              <span className="font-mono text-[#5A6270] tabular-nums">
                {adminConfig.survivalLives} vidas
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {[1, 3, 5, 10].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() =>
                    onUpdateConfig({ ...adminConfig, survivalLives: val })
                  }
                  className={`py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer tabular-nums ${
                    adminConfig.survivalLives === val
                      ? 'bg-[#121417] text-white border-[#121417]'
                      : 'bg-[#F5F6F8] text-[#121417] border-transparent hover:border-[#CBD2DC]'
                  }`}
                >
                  {val}
                </button>
              ))}
            </div>
          </div>

          {/* Base Points & Hint Penalty */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <span className="block text-xs font-medium text-[#121417]">
                Puntos base por acierto
              </span>
              <div className="grid grid-cols-4 gap-1.5">
                {[50, 100, 150, 200].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() =>
                      onUpdateConfig({ ...adminConfig, basePoints: val })
                    }
                    className={`py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer tabular-nums ${
                      adminConfig.basePoints === val
                        ? 'bg-[#121417] text-white border-[#121417]'
                        : 'bg-[#F5F6F8] text-[#121417] border-transparent hover:border-[#CBD2DC]'
                    }`}
                  >
                    {val}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <span className="block text-xs font-medium text-[#121417]">
                Penalización por pista
              </span>
              <div className="grid grid-cols-4 gap-1.5">
                {[0, 15, 30, 50].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() =>
                      onUpdateConfig({ ...adminConfig, hintPenalty: val })
                    }
                    className={`py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer tabular-nums ${
                      adminConfig.hintPenalty === val
                        ? 'bg-[#121417] text-white border-[#121417]'
                        : 'bg-[#F5F6F8] text-[#121417] border-transparent hover:border-[#CBD2DC]'
                    }`}
                  >
                    -{val}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Calibration / Practice Debug Toggle */}
          <div className="pt-4 border-t border-[#ECEEF2] flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-[#121417]">
                Modo práctica / mostrar nombre cromático en juego
              </p>
              <p className="text-xs text-[#5A6270] mt-0.5">
                Muestra el nombre descriptivo del color objetivo durante la ronda
                para entrenar.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={adminConfig.revealTargetCodeInPlay}
              onClick={() =>
                onUpdateConfig({
                  ...adminConfig,
                  revealTargetCodeInPlay: !adminConfig.revealTargetCodeInPlay,
                })
              }
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                adminConfig.revealTargetCodeInPlay
                  ? 'bg-[#121417] text-white'
                  : 'bg-[#F5F6F8] text-[#5A6270] hover:text-[#121417]'
              }`}
            >
              {adminConfig.revealTargetCodeInPlay ? 'Activado' : 'Desactivado'}
            </button>
          </div>
        </section>

        {/* Right: Active Round Inspector & Custom Swatch Injector */}
        <section className="lg:col-span-5 space-y-6">
          {/* Inspector */}
          <div className="bg-white border border-[#E2E5EA] rounded-xl p-5 space-y-4">
            <h2 className="text-base font-semibold text-[#121417]">
              Inspector de ronda actual
            </h2>
            <div
              className="h-24 rounded-lg border border-black/10 p-3.5 flex flex-col justify-end"
              style={{
                backgroundColor: target.hex,
                color: getContrastInk(target.rgb),
              }}
            >
              <p className="text-sm font-semibold">{target.name}</p>
              <p className="font-mono text-xs tabular-nums opacity-90">
                {target.hex} · {formatColorCode(target.rgb, target.hsl, 'rgb')}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5A6270] tabular-nums">
              <span>Partida actual: {activeScore.toLocaleString('es-ES')} pts</span>
              <span aria-hidden="true">·</span>
              <span>Vidas: {activeLives}</span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  onGrantLife();
                  notify('+1 vida añadida');
                }}
                className="inline-flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-medium bg-[#F5F6F8] hover:bg-[#EAECEF] text-[#121417] rounded-lg transition-colors cursor-pointer"
              >
                <Heart className="w-3.5 h-3.5 text-[#DC2626]" />
                <span>+1 vida</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const text = `${target.hex} · ${formatColorCode(
                    target.rgb,
                    target.hsl,
                    'rgb'
                  )} (${target.name})`;
                  navigator.clipboard?.writeText(text).catch(() => {});
                  setCopiedTargetHex(true);
                  window.setTimeout(() => setCopiedTargetHex(false), 1800);
                  notify(`Color ${target.hex} copiado`);
                }}
                className="inline-flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-medium bg-[#F5F6F8] hover:bg-[#EAECEF] text-[#121417] rounded-lg transition-colors cursor-pointer"
              >
                {copiedTargetHex ? (
                  <Check className="w-3.5 h-3.5 text-[#059669]" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>{copiedTargetHex ? 'Copiado' : 'Copiar color'}</span>
              </button>
            </div>
          </div>

          {/* AddPuntos */}
          <div
            id="admin-points"
            className="bg-white border border-[#E2E5EA] rounded-xl p-5 space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Coins className="w-4 h-4 text-[#5A6270]" />
                <h2 className="text-base font-semibold text-[#121417]">
                  AddPuntos
                </h2>
              </div>
              <span className="font-mono text-xs font-semibold text-[#121417] tabular-nums">
                Saldo: {stats.pointsBalance.toLocaleString('es-ES')} pts
              </span>
            </div>

            <p className="text-xs text-[#5A6270] leading-relaxed">
              Escribe cualquier cantidad (ej: <code className="font-mono">1</code>,{' '}
              <code className="font-mono">100</code>,{' '}
              <code className="font-mono">10k</code>,{' '}
              <code className="font-mono">100M</code>,{' '}
              <code className="font-mono">1B</code>,{' '}
              <code className="font-mono">1T</code> o{' '}
              <code className="font-mono">inf</code>) o pulsa un atajo.
            </p>

            <form onSubmit={handleAddPuntos} className="space-y-3">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={pointsInput}
                  onChange={(e) => setPointsInput(e.target.value)}
                  aria-label="Cantidad de puntos a dar al jugador"
                  placeholder="Ej: 100, 1k, 10M, 100M, inf"
                  className="flex-1 min-w-0 px-3 py-2 text-sm font-mono tabular-nums bg-[#F5F6F8] border border-[#E2E5EA] rounded-lg text-[#121417] focus:outline-none focus:border-[#121417]"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>AddPuntos</span>
                </button>
              </div>

              <div className="grid grid-cols-4 sm:grid-cols-6 gap-1.5">
                {QUICK_ADMIN_SCALE_PRESETS.map((preset) => (
                  <button
                    key={preset.token}
                    type="button"
                    onClick={() => {
                      setPointsInput(preset.token);
                      onGrantPoints(preset.value);
                      notify(
                        `+${preset.value.toLocaleString('es-ES')} (${preset.label}) puntos añadidos`
                      );
                    }}
                    title={`+${preset.hint} puntos`}
                    className="py-1.5 text-xs font-mono font-semibold text-[#121417] bg-[#F5F6F8] hover:bg-[#EAECEF] rounded-md transition-colors tabular-nums cursor-pointer"
                  >
                    +{preset.label}
                  </button>
                ))}
              </div>
            </form>

            {onSetExactPoints && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const parsed = parseFlexibleAmount(exactPointsInput);
                  if (parsed === null || parsed < 0) {
                    notify('Ingresa un saldo exacto válido (ej: 0, 10k, 100M, inf)');
                    return;
                  }
                  onSetExactPoints(parsed);
                  notify(
                    `Saldo fijado en ${parsed.toLocaleString('es-ES')} (${formatShortAmount(parsed)}) pts`
                  );
                }}
                className="pt-3 border-t border-[#ECEEF2] flex items-center gap-2"
              >
                <input
                  type="text"
                  value={exactPointsInput}
                  onChange={(e) => setExactPointsInput(e.target.value)}
                  aria-label="Fijar saldo exacto de puntos"
                  placeholder="Saldo exacto (ej: 50M, inf)"
                  className="flex-1 min-w-0 px-3 py-1.5 text-xs font-mono tabular-nums bg-[#F5F6F8] border border-[#E2E5EA] rounded-lg text-[#121417] focus:outline-none focus:border-[#121417]"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 text-xs font-semibold text-[#121417] bg-[#EAECEF] hover:bg-[#D5D9E0] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Fijar saldo
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setExactPointsInput('0');
                    onSetExactPoints(0);
                    notify('Saldo reiniciado a 0 pts');
                  }}
                  className="px-2.5 py-1.5 text-xs font-semibold text-[#DC2626] bg-[#FEF2F2] hover:bg-[#FEE2E2] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  0 pts
                </button>
              </form>
            )}
          </div>

          {/* AddRacha */}
          <div className="bg-white border border-[#E2E5EA] rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Flame className="w-4 h-4 text-[#F97316]" />
                <h2 className="text-base font-semibold text-[#121417]">
                  AddRacha
                </h2>
              </div>
              <span className="font-mono text-xs font-semibold text-[#121417] tabular-nums">
                Mejor racha: {stats.bestStreak.toLocaleString('es-ES')}
              </span>
            </div>

            <p className="text-xs text-[#5A6270] leading-relaxed">
              Suma la cantidad de racha que quieras desde <code className="font-mono">1</code> hasta{' '}
              <code className="font-mono">∞</code> (ej: <code className="font-mono">1k</code>,{' '}
              <code className="font-mono">100M</code>, <code className="font-mono">1B</code>,{' '}
              <code className="font-mono">inf</code>).
            </p>

            <form onSubmit={handleAddRacha} className="space-y-3">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={streakInput}
                  onChange={(e) => setStreakInput(e.target.value)}
                  aria-label="Cantidad de racha a añadir"
                  placeholder="Ej: 1, 10, 100, 1k, 10M, 100M, inf"
                  className="flex-1 min-w-0 px-3 py-2 text-sm font-mono tabular-nums bg-[#F5F6F8] border border-[#E2E5EA] rounded-lg text-[#121417] focus:outline-none focus:border-[#F97316]"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#F97316] hover:bg-[#EA580C] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Flame className="w-3.5 h-3.5" />
                  <span>AddRacha</span>
                </button>
              </div>

              <div className="grid grid-cols-4 sm:grid-cols-6 gap-1.5">
                {QUICK_ADMIN_SCALE_PRESETS.map((preset) => (
                  <button
                    key={preset.token}
                    type="button"
                    onClick={() => {
                      setStreakInput(preset.token);
                      onGrantStreak(preset.value);
                      notify(
                        `+${preset.value.toLocaleString('es-ES')} (${preset.label}) de racha añadidos`
                      );
                    }}
                    title={`+${preset.hint} de racha`}
                    className="py-1.5 text-xs font-mono font-semibold text-[#9A3412] bg-[#FFF7ED] hover:bg-[#FFEDD5] border border-[#FED7AA] rounded-md transition-colors tabular-nums cursor-pointer"
                  >
                    +{preset.label}
                  </button>
                ))}
              </div>
            </form>
          </div>

          {/* AddNivel */}
          <div className="bg-white border border-[#E2E5EA] rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-[#4285F4]" />
                <h2 className="text-base font-semibold text-[#121417]">
                  AddNivel
                </h2>
              </div>
              <span className="font-mono text-xs font-semibold text-[#121417] tabular-nums">
                Nivel {stats.level} · {stats.xp.toLocaleString('es-ES')} /{' '}
                {xpForNextLevel(stats.level).toLocaleString('es-ES')} XP
              </span>
            </div>

            <p className="text-xs text-[#5A6270] leading-relaxed">
              Sube de nivel tu cuenta al instante (por ejemplo +90 niveles) para
              probar rangos y estadísticas.
            </p>

            <form onSubmit={handleAddNivel} className="space-y-3">
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={1}
                  max={MAX_PLAYER_LEVEL}
                  step={1}
                  value={levelInput}
                  onChange={(e) => setLevelInput(e.target.value)}
                  aria-label="Cantidad de niveles a añadir"
                  placeholder="Niveles a añadir"
                  className="flex-1 min-w-0 px-3 py-2 text-sm font-mono tabular-nums bg-[#F5F6F8] border border-[#E2E5EA] rounded-lg text-[#121417] focus:outline-none focus:border-[#121417]"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>AddNivel</span>
                </button>
              </div>

              <div className="grid grid-cols-4 gap-1.5">
                {[1, 5, 10, 90].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      setLevelInput(String(preset));
                      onGrantLevels(preset);
                      notify(
                        `+${preset} ${preset === 1 ? 'nivel añadido' : 'niveles añadidos'}`
                      );
                    }}
                    className="py-1.5 text-xs font-mono font-semibold text-[#121417] bg-[#F5F6F8] hover:bg-[#EAECEF] rounded-md transition-colors tabular-nums cursor-pointer"
                  >
                    +{preset}
                  </button>
                ))}
              </div>
            </form>

            {onGrantXp && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const parsedXp = Math.round(Number(customXpInput));
                  if (!Number.isFinite(parsedXp) || parsedXp <= 0) {
                    notify('Ingresa una cantidad de XP mayor a 0');
                    return;
                  }
                  const clamped = Math.min(1000000, parsedXp);
                  onGrantXp(clamped);
                  notify(`+${clamped.toLocaleString('es-ES')} XP añadidos`);
                }}
                className="pt-3 border-t border-[#ECEEF2] flex items-center gap-2"
              >
                <input
                  type="number"
                  min={1}
                  max={1000000}
                  step={10}
                  value={customXpInput}
                  onChange={(e) => setCustomXpInput(e.target.value)}
                  aria-label="Cantidad exacta de XP a añadir"
                  placeholder="XP exactos"
                  className="flex-1 min-w-0 px-3 py-2 text-xs font-mono tabular-nums bg-[#F5F6F8] border border-[#E2E5EA] rounded-lg text-[#121417] focus:outline-none focus:border-[#121417]"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#4F46E5] hover:bg-[#4338CA] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>+XP</span>
                </button>
              </form>
            )}
          </div>

          {/* Custom Color Injector */}
          <div className="bg-white border border-[#E2E5EA] rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-[#121417]">
                Cargar color personalizado
              </h2>
              <button
                type="button"
                onClick={() => {
                  const randomHex = `#${Math.floor(Math.random() * 0xffffff)
                    .toString(16)
                    .padStart(6, '0')
                    .toUpperCase()}`;
                  setCustomHex(randomHex);
                  setCustomName('');
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-[#121417] bg-[#F5F6F8] hover:bg-[#EAECEF] border border-[#E2E5EA] rounded-md transition-colors cursor-pointer"
              >
                <Shuffle className="w-3 h-3" />
                <span>Aleatorio</span>
              </button>
            </div>
            <div className="flex items-center gap-3">
              <input
                type="color"
                value={customHex}
                onChange={(e) => setCustomHex(e.target.value)}
                aria-label="Selector de color personalizado"
                className="w-12 h-11 rounded-lg border border-[#E2E5EA] bg-white p-1 cursor-pointer shrink-0"
              />
              <div className="flex-1 min-w-0">
                <input
                  type="text"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder={`Nombre (ej. ${customAutoName})`}
                  className="w-full px-3 py-2 text-sm bg-[#F5F6F8] border border-[#E2E5EA] rounded-lg text-[#121417] placeholder:text-[#6B7280] focus:outline-none focus:border-[#121417]"
                />
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-medium text-[#5A6270]">
                Presets:
              </span>
              {[
                { hex: '#4285F4', name: 'Azul Google' },
                { hex: '#EA4335', name: 'Rojo Carmín' },
                { hex: '#FBBC05', name: 'Ámbar Solar' },
                { hex: '#34A853', name: 'Verde Esmeralda' },
                { hex: '#7C3AED', name: 'Violeta Cósmico' },
                { hex: '#06B6D4', name: 'Cian Neón' },
              ].map((preset) => (
                <button
                  key={preset.hex}
                  type="button"
                  onClick={() => {
                    setCustomHex(preset.hex);
                    setCustomName(preset.name);
                  }}
                  title={preset.name}
                  aria-label={`Preset ${preset.name}`}
                  className={`w-7 h-7 rounded-md border cursor-pointer transition-transform hover:scale-105 ${
                    customHex.toUpperCase() === preset.hex
                      ? 'ring-2 ring-[#121417] border-white'
                      : 'border-black/15'
                  }`}
                  style={{ backgroundColor: preset.hex }}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={handleInjectColor}
              className="w-full py-2.5 px-4 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg transition-colors cursor-pointer"
            >
              Usar {customHex.toUpperCase()} en la partida
            </button>
          </div>
        </section>
      </div>

      {/* Dar Objetos e Inventario */}
      <section
        id="admin-items"
        className="bg-white border border-[#E2E5EA] rounded-xl p-6 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <PackagePlus className="w-4 h-4 text-[#5A6270]" />
            <div>
              <h2 className="text-base font-semibold text-[#121417]">
                Dar Objetos e Inventario
              </h2>
              <p className="text-xs text-[#5A6270]">
                Entrega consumibles de la Tienda o desbloquea mejoras
                permanentes de forma inmediata.
              </p>
            </div>
          </div>
          <span className="text-xs font-mono text-[#5A6270] tabular-nums">
            Mejor racha: {stats.bestStreak}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={() => {
              onGrantItems({ freeHints: stats.freeHints + 5 });
              notify('+5 Pistas gratis añadidas');
            }}
            className="p-3.5 rounded-xl bg-[#F5F6F8] hover:bg-[#EAECEF] border border-[#E2E5EA] text-left transition-colors cursor-pointer space-y-1"
          >
            <div className="flex items-center justify-between text-xs text-[#5A6270]">
              <Lightbulb className="w-4 h-4 text-[#121417]" />
              <span className="font-mono tabular-nums">
                Tienes: {stats.freeHints}
              </span>
            </div>
            <p className="text-sm font-semibold text-[#121417]">
              +5 Pistas gratis
            </p>
          </button>

          <button
            type="button"
            onClick={() => {
              onGrantItems({ streakShields: stats.streakShields + 3 });
              notify('+3 Escudos de racha añadidos');
            }}
            className="p-3.5 rounded-xl bg-[#F5F6F8] hover:bg-[#EAECEF] border border-[#E2E5EA] text-left transition-colors cursor-pointer space-y-1"
          >
            <div className="flex items-center justify-between text-xs text-[#5A6270]">
              <Shield className="w-4 h-4 text-[#121417]" />
              <span className="font-mono tabular-nums">
                Tienes: {stats.streakShields}
              </span>
            </div>
            <p className="text-sm font-semibold text-[#121417]">
              +3 Escudos de racha
            </p>
          </button>

          <button
            type="button"
            onClick={() => {
              onGrantItems({ eliminators: stats.eliminators + 5 });
              notify('+5 Bombas 50/50 añadidas');
            }}
            className="p-3.5 rounded-xl bg-[#F5F6F8] hover:bg-[#EAECEF] border border-[#E2E5EA] text-left transition-colors cursor-pointer space-y-1"
          >
            <div className="flex items-center justify-between text-xs text-[#5A6270]">
              <Bomb className="w-4 h-4 text-[#121417]" />
              <span className="font-mono tabular-nums">
                Tienes: {stats.eliminators}
              </span>
            </div>
            <p className="text-sm font-semibold text-[#121417]">
              +5 Bombas 50/50
            </p>
          </button>

          <button
            type="button"
            onClick={() => {
              onGrantItems({ xpBoostCharges: stats.xpBoostCharges + 5 });
              notify('+5 Cargas Doble XP (×2) añadidas');
            }}
            className="p-3.5 rounded-xl bg-[#F5F6F8] hover:bg-[#EAECEF] border border-[#E2E5EA] text-left transition-colors cursor-pointer space-y-1"
          >
            <div className="flex items-center justify-between text-xs text-[#5A6270]">
              <Sparkles className="w-4 h-4 text-[#4285F4]" />
              <span className="font-mono tabular-nums">
                Tienes: {stats.xpBoostCharges}
              </span>
            </div>
            <p className="text-sm font-semibold text-[#121417]">
              +5 Doble XP (×2)
            </p>
          </button>

          <button
            type="button"
            onClick={() => {
              onGrantItems({ pointBoostCharges: stats.pointBoostCharges + 5 });
              notify('+5 Bonos +50% pts añadidos');
            }}
            className="p-3.5 rounded-xl bg-[#F5F6F8] hover:bg-[#EAECEF] border border-[#E2E5EA] text-left transition-colors cursor-pointer space-y-1"
          >
            <div className="flex items-center justify-between text-xs text-[#5A6270]">
              <TrendingUp className="w-4 h-4 text-[#059669]" />
              <span className="font-mono tabular-nums">
                Tienes: {stats.pointBoostCharges}
              </span>
            </div>
            <p className="text-sm font-semibold text-[#121417]">
              +5 Bono +50% pts
            </p>
          </button>

          <button
            type="button"
            onClick={() => {
              const next = !stats.liveDeltaUnlocked;
              onGrantItems({ liveDeltaUnlocked: next });
              notify(
                next ? 'Medidor ΔE desbloqueado' : 'Medidor ΔE bloqueado'
              );
            }}
            className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer space-y-1 ${
              stats.liveDeltaUnlocked
                ? 'bg-[#ECFDF5] border-[#A7F3D0]'
                : 'bg-[#F5F6F8] hover:bg-[#EAECEF] border-[#E2E5EA]'
            }`}
          >
            <div className="flex items-center justify-between text-xs text-[#5A6270]">
              <Sliders className="w-4 h-4 text-[#121417]" />
              <span className="font-semibold">
                {stats.liveDeltaUnlocked ? 'Activo' : 'Bloqueado'}
              </span>
            </div>
            <p className="text-sm font-semibold text-[#121417]">
              Medidor ΔE en vivo
            </p>
          </button>

          <button
            type="button"
            onClick={() => {
              const next = !stats.vipUnlocked;
              onGrantItems({ vipUnlocked: next });
              notify(next ? 'Estado VIP Dorado activado' : 'VIP desactivado');
            }}
            className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer space-y-1 ${
              stats.vipUnlocked
                ? 'bg-[#FFFBEB] border-[#FCD34D]'
                : 'bg-[#F5F6F8] hover:bg-[#EAECEF] border-[#E2E5EA]'
            }`}
          >
            <div className="flex items-center justify-between text-xs text-[#5A6270]">
              <Crown className="w-4 h-4 text-[#D97706]" />
              <span className="font-semibold">
                {stats.vipUnlocked ? 'VIP Activo' : 'Inactivo'}
              </span>
            </div>
            <p className="text-sm font-semibold text-[#121417]">
              Marco VIP Dorado
            </p>
          </button>
        </div>

        {/* Arena Theme Quick Switcher */}
        {onAdminEquipTheme && (
          <div className="pt-4 border-t border-[#ECEEF2] space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#121417] inline-flex items-center gap-1.5">
                <Palette className="w-3.5 h-3.5 text-[#5A6270]" />
                <span>Cambiador rápido de tema de Arena</span>
              </span>
              <span className="text-[11px] text-[#5A6270]">
                Desbloquea y equipa al instante
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {ARENA_THEMES.map((theme) => {
                const isCurrent = activeTheme === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => {
                      onAdminEquipTheme(theme.id);
                      notify(`Tema «${theme.name}» equipado`);
                    }}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                      isCurrent
                        ? 'bg-[#121417] text-white border-[#121417]'
                        : 'bg-[#F5F6F8] text-[#121417] border-[#E2E5EA] hover:bg-[#EAECEF]'
                    }`}
                  >
                    <span
                      className="w-3 h-3 rounded-full border border-black/15 shrink-0"
                      style={{ backgroundColor: theme.previewAccent }}
                    />
                    <span>{theme.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Account Shortcuts & Stat Editor */}
        <div className="pt-5 border-t border-[#ECEEF2] grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
          <div className="lg:col-span-5 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                onUnlockEverything();
                notify(
                  'Todo desbloqueado: VIP, ΔE, +25 000 pts y +25 de cada objeto'
                );
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg transition-colors cursor-pointer"
            >
              <Unlock className="w-3.5 h-3.5 text-[#FBBC05]" />
              <span>Desbloquear Todo + Paquete VIP</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onGrantItems({
                  freeHints: stats.freeHints + 50,
                  streakShields: stats.streakShields + 50,
                  eliminators: stats.eliminators + 50,
                  xpBoostCharges: stats.xpBoostCharges + 50,
                  pointBoostCharges: stats.pointBoostCharges + 50,
                });
                notify('+50 de cada objeto táctico y carga añadidos');
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold text-[#1D4ED8] bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#BFDBFE] rounded-lg transition-colors cursor-pointer"
            >
              <PackagePlus className="w-3.5 h-3.5" />
              <span>+50 Arsenal Completo</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onGrantArchiveColors(8);
                notify('+8 colores archivados añadidos para logros');
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-medium text-[#121417] bg-[#F5F6F8] hover:bg-[#EAECEF] border border-[#E2E5EA] rounded-lg transition-colors cursor-pointer"
            >
              <Palette className="w-3.5 h-3.5" />
              <span>+8 Colores al archivo</span>
            </button>
            {onUnlockAllShopPerks && (
              <button
                type="button"
                onClick={() => {
                  onUnlockAllShopPerks();
                  notify('Todos los temas y mejoras permanentes de la Tienda desbloqueados');
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold text-[#047857] bg-[#ECFDF5] hover:bg-[#D1FAE5] border border-[#A7F3D0] rounded-lg transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Regalar Temas y Mejoras</span>
              </button>
            )}
            {onResetDailyGift && (
              <button
                type="button"
                onClick={() => {
                  onResetDailyGift();
                  notify('Regalo diario de la Tienda reiniciado');
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-medium text-[#121417] bg-[#FFFBEB] hover:bg-[#FEF3C7] border border-[#FCD34D] rounded-lg transition-colors cursor-pointer"
              >
                <Gift className="w-3.5 h-3.5 text-[#D97706]" />
                <span>Reiniciar Regalo Diario</span>
              </button>
            )}
            {onResetWheelSpin && (
              <button
                type="button"
                onClick={() => {
                  onResetWheelSpin();
                  notify('Ruleta Cromática diaria reiniciada');
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-medium text-[#4338CA] bg-[#EEF2FF] hover:bg-[#E0E7FF] border border-[#C7D2FE] rounded-lg transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reiniciar Ruleta</span>
              </button>
            )}
            {onResetScratchCard && (
              <button
                type="button"
                onClick={() => {
                  onResetScratchCard();
                  notify('Rasca y Gana diario reiniciado');
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-medium text-[#B45309] bg-[#FFFBEB] hover:bg-[#FEF3C7] border border-[#FDE68A] rounded-lg transition-colors cursor-pointer"
              >
                <Ticket className="w-3.5 h-3.5" />
                <span>Reiniciar Rasca y Gana</span>
              </button>
            )}
            {onResetDailyQuests && (
              <button
                type="button"
                onClick={() => {
                  onResetDailyQuests();
                  notify('Misiones diarias reiniciadas');
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-medium text-[#065F46] bg-[#ECFDF5] hover:bg-[#D1FAE5] border border-[#A7F3D0] rounded-lg transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reiniciar Misiones</span>
              </button>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              onAdjustAccountMetrics({
                bestScore: Math.max(0, Math.round(Number(recordScoreInput) || 0)),
                bestStreak: Math.max(
                  0,
                  Math.round(Number(recordStreakInput) || 0)
                ),
                gamesPlayed: Math.max(
                  0,
                  Math.round(Number(recordGamesInput) || 0)
                ),
              });
              notify('Estadísticas de cuenta actualizadas');
            }}
            className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-2"
          >
            <div>
              <label
                htmlFor="admin-edit-score"
                className="block text-[11px] font-medium text-[#5A6270] mb-1"
              >
                Récord puntos
              </label>
              <input
                id="admin-edit-score"
                type="number"
                min={0}
                value={recordScoreInput}
                onChange={(e) => setRecordScoreInput(e.target.value)}
                className="w-full px-2.5 py-2 text-xs font-mono bg-[#F5F6F8] border border-[#E2E5EA] rounded-lg text-[#121417]"
              />
            </div>
            <div>
              <label
                htmlFor="admin-edit-streak"
                className="block text-[11px] font-medium text-[#5A6270] mb-1"
              >
                Mejor racha
              </label>
              <input
                id="admin-edit-streak"
                type="number"
                min={0}
                value={recordStreakInput}
                onChange={(e) => setRecordStreakInput(e.target.value)}
                className="w-full px-2.5 py-2 text-xs font-mono bg-[#F5F6F8] border border-[#E2E5EA] rounded-lg text-[#121417]"
              />
            </div>
            <div>
              <label
                htmlFor="admin-edit-games"
                className="block text-[11px] font-medium text-[#5A6270] mb-1"
              >
                Partidas
              </label>
              <input
                id="admin-edit-games"
                type="number"
                min={0}
                value={recordGamesInput}
                onChange={(e) => setRecordGamesInput(e.target.value)}
                className="w-full px-2.5 py-2 text-xs font-mono bg-[#F5F6F8] border border-[#E2E5EA] rounded-lg text-[#121417]"
              />
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                className="w-full py-2 px-3 text-xs font-semibold text-[#121417] bg-[#F5F6F8] hover:bg-[#EAECEF] border border-[#E2E5EA] rounded-lg transition-colors cursor-pointer"
              >
                Aplicar récord
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Dar acceso al Admin Panel */}
      <section className="bg-white border border-[#E2E5EA] rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <UserPlus className="w-4 h-4 text-[#5A6270]" />
            <div>
              <h2 className="text-base font-semibold text-[#121417]">
                Dar Admin Panel
              </h2>
              <p className="text-xs text-[#5A6270]">
                Autoriza usuarios o comparte el enlace directo para abrir el
                Panel de Administración.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCopyAdminLink}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#121417] bg-[#F5F6F8] hover:bg-[#EAECEF] border border-[#E2E5EA] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copiedAdminLink ? (
              <Check className="w-3.5 h-3.5 text-[#059669]" />
            ) : (
              <Link2 className="w-3.5 h-3.5" />
            )}
            <span>
              {copiedAdminLink ? 'Enlace copiado' : 'Copiar enlace Admin'}
            </span>
          </button>
        </div>

        <form
          onSubmit={handleGrantAdmin}
          className="flex flex-col sm:flex-row gap-3"
        >
          <div className="flex-1 flex items-center gap-2">
            <input
              type="text"
              value={newAdminInput}
              onChange={(e) => setNewAdminInput(e.target.value)}
              placeholder="Elige un jugador o escribe correo/nombre"
              className="min-w-0 flex-1 px-3.5 py-2.5 text-sm bg-[#F5F6F8] border border-[#E2E5EA] rounded-lg text-[#121417] placeholder:text-[#6B7280] focus:outline-none focus:border-[#121417]"
            />
            <button
              type="button"
              onClick={() => {
                setOpenPickerFor((prev) => (prev === 'admin' ? null : 'admin'));
                if (isSupremeOwner && registeredPlayers.length === 0) {
                  void onRefreshRegisteredPlayers?.();
                }
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2.5 text-xs font-semibold text-[#1D4ED8] bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#BFDBFE] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Users className="w-3.5 h-3.5" />
              <span>Jugadores</span>
            </button>
          </div>
          <button
            type="submit"
            disabled={!newAdminInput.trim()}
            className="px-5 py-2.5 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
          >
            Dar Admin Panel
          </button>
        </form>

        {renderQuickPlayerPicker(
          'admin',
          (targetValue, displayName) => {
            setNewAdminInput(targetValue);
            notify(`Jugador ${displayName} seleccionado para Admin Panel`);
          },
          false
        )}

        {adminConfig.adminUsers.length === 0 ? (
          <p className="text-xs text-[#5A6270]">
            No hay usuarios añadidos todavía. Escribe un correo o nombre arriba
            para darle acceso al panel.
          </p>
        ) : (
          <div className="divide-y divide-[#ECEEF2] border border-[#E2E5EA] rounded-lg">
            {adminConfig.adminUsers.map((user) => {
              const isOwner =
                user.trim().toLowerCase() === OWNER_ADMIN_EMAIL;
              return (
                <div
                  key={user}
                  className="flex items-center justify-between gap-4 px-4 py-3 text-sm"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-[#121417] truncate">
                      {user}
                    </p>
                    <p className="text-xs text-[#5A6270]">
                      {isOwner
                        ? 'Propietario · Admin Panel gratis permanente'
                        : 'Rol: Administrador · Acceso activo'}
                    </p>
                  </div>
                  {!isOwner && (
                    <button
                      type="button"
                      onClick={() => handleRevokeAdmin(user)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#5A6270] hover:text-[#DC2626] rounded-md hover:bg-[#FEF2F2] transition-colors shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Quitar</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Anuncio global (Announce) */}
      <section className="bg-white border border-[#E2E5EA] rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Megaphone className="w-4 h-4 text-[#5A6270]" />
            <div>
              <h2 className="text-base font-semibold text-[#121417]">
                Anuncio global (Announce)
              </h2>
              <p className="text-xs text-[#5A6270]">
                Publica un aviso visible en la parte superior de toda la
                aplicación.
              </p>
            </div>
          </div>

          <span className="text-xs font-medium text-[#5A6270]">
            {adminConfig.announcementEnabled && adminConfig.announcementText
              ? 'Estado: Publicado'
              : 'Estado: Sin anuncio activo'}
          </span>
        </div>

        <form onSubmit={handlePublishAnnouncement} className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-[#5A6270]">
              Plantillas rápidas:
            </span>
            {[
              {
                label: 'Feliz Navidad',
                text: '¡Feliz Navidad en croma.uy! Disfruta el tema festivo gratis, la nieve suave y tus regalos diarios.',
                tone: 'highlight' as AnnouncementTone,
              },
              {
                label: 'Evento ×2 Puntos',
                text: 'Evento Dorado activo hoy: ¡gana el doble de puntos en cada ronda!',
                tone: 'highlight' as AnnouncementTone,
              },
              {
                label: 'Nuevos Códigos',
                text: '¡Nuevos códigos de regalo disponibles! Canjéalos ahora en la Tienda.',
                tone: 'neutral' as AnnouncementTone,
              },
              {
                label: 'Torneo Maratón',
                text: 'Torneo abierto: supera las 20 rondas de Maratón 20 y Contraste WCAG.',
                tone: 'alert' as AnnouncementTone,
              },
            ].map((tpl) => (
              <button
                key={tpl.label}
                type="button"
                onClick={() => {
                  setAnnounceDraft(tpl.text);
                  setAnnounceTone(tpl.tone);
                }}
                className="px-2.5 py-1 text-xs font-medium text-[#121417] bg-[#F5F6F8] hover:bg-[#EAECEF] border border-[#E2E5EA] rounded-md transition-colors cursor-pointer"
              >
                {tpl.label}
              </button>
            ))}
          </div>

          <textarea
            rows={2}
            value={announceDraft}
            onChange={(e) => setAnnounceDraft(e.target.value)}
            placeholder="Escribe el mensaje del anuncio para los jugadores..."
            className="w-full px-3.5 py-2.5 text-sm bg-[#F5F6F8] border border-[#E2E5EA] rounded-lg text-[#121417] placeholder:text-[#6B7280] focus:outline-none focus:border-[#121417]"
          />

          {announceDraft.trim() && (
            <div
              className={`rounded-lg px-4 py-2.5 text-xs font-medium flex items-center gap-2 border ${
                announceTone === 'alert'
                  ? 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
                  : announceTone === 'highlight'
                  ? 'bg-[#EFF6FF] border-[#BFDBFE] text-[#1E40AF]'
                  : 'bg-[#F5F6F8] border-[#E2E5EA] text-[#121417]'
              }`}
            >
              <Megaphone className="w-3.5 h-3.5 shrink-0" />
              <span>Vista previa: {announceDraft}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center p-1 bg-[#F5F6F8] rounded-lg">
              {(
                [
                  { id: 'neutral', label: 'Informativo' },
                  { id: 'highlight', label: 'Destacado' },
                  { id: 'alert', label: 'Urgente' },
                ] as const
              ).map((tone) => (
                <button
                  key={tone.id}
                  type="button"
                  onClick={() => setAnnounceTone(tone.id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    announceTone === tone.id
                      ? 'bg-white text-[#121417] shadow-xs'
                      : 'text-[#5A6270] hover:text-[#121417]'
                  }`}
                >
                  {tone.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2.5">
              {adminConfig.announcementEnabled && (
                <button
                  type="button"
                  onClick={handleClearAnnouncement}
                  className="px-4 py-2 text-xs font-medium text-[#DC2626] bg-[#FEF2F2] hover:bg-[#FEE2E2] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Quitar anuncio
                </button>
              )}
              <button
                type="submit"
                disabled={!announceDraft.trim()}
                className="px-5 py-2 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              >
                Publicar anuncio
              </button>
            </div>
          </div>
        </form>
      </section>

      {/* Crear código para canjear */}
      <section
        id="admin-codes"
        className="bg-white border border-[#E2E5EA] rounded-xl p-6 space-y-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Ticket className="w-4 h-4 text-[#5A6270]" />
            <div>
              <h2 className="text-base font-semibold text-[#121417]">
                Crear código para canjear
              </h2>
              <p className="text-xs text-[#5A6270]">
                Configura el código, los objetos incluidos al canjearlo y los
                requisitos necesarios (opcional). Los jugadores lo canjean en la
                Tienda.
              </p>
            </div>
          </div>
          <span className="text-xs font-mono text-[#5A6270] tabular-nums">
            {redeemCodes.length} códigos creados
          </span>
        </div>

        <form onSubmit={(e) => void handleSubmitRedeemCode(e)} className="space-y-5">
          {/* Quick 1-click redeem presets */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-[#5A6270]">
              Plantillas rápidas:
            </span>
            {[
              {
                label: 'Pack Bienvenida',
                code: 'BIENVENIDO26',
                pts: '1000',
                hints: '3',
                shields: '0',
                max: '0',
                delta: false,
                admin: false,
              },
              {
                label: 'Evento Dorado',
                code: 'DORADO5000',
                pts: '5000',
                hints: '5',
                shields: '3',
                max: '50',
                delta: false,
                admin: false,
              },
              {
                label: 'Kit Supervivencia',
                code: 'ESCUDOX10',
                pts: '0',
                hints: '5',
                shields: '10',
                max: '25',
                delta: true,
                admin: false,
              },
              {
                label: 'Pase Admin',
                code: 'ADMINCROMA',
                pts: '10000',
                hints: '5',
                shields: '5',
                max: '5',
                delta: true,
                admin: true,
              },
              {
                label: 'Mega Pack 10K',
                code: 'MEGA10K',
                pts: '10000',
                hints: '10',
                shields: '5',
                max: '0',
                delta: true,
                admin: false,
              },
              {
                label: 'Fiesta 25K',
                code: 'FIESTA25K',
                pts: '25000',
                hints: '10',
                shields: '10',
                max: '0',
                delta: true,
                admin: false,
              },
            ].map((preset) => (
              <button
                key={preset.code}
                type="button"
                onClick={() => {
                  setCodeDraft(preset.code);
                  setRewardPointsDraft(preset.pts);
                  setRewardHintsDraft(preset.hints);
                  setRewardShieldsDraft(preset.shields);
                  setMaxUsesDraft(preset.max);
                  setRewardLiveDeltaDraft(preset.delta);
                  setRewardAdminDraft(preset.admin);
                  setRequiredItemDraft('none');
                  setRequiredPointsDraft('0');
                  setRequiredGamesDraft('0');
                  setCodeFormFeedback(null);
                  notify(`Plantilla «${preset.label}» cargada en el formulario`);
                }}
                className="px-2.5 py-1.5 text-xs font-medium text-[#121417] bg-[#F5F6F8] hover:bg-[#EAECEF] border border-[#E2E5EA] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {preset.label}
              </button>
            ))}
          </div>

          {/* Code name & usage cap */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
            <div className="sm:col-span-7 space-y-1.5">
              <label
                htmlFor="redeem-code-input"
                className="block text-xs font-medium text-[#121417]"
              >
                Nombre del código
              </label>
              <div className="flex gap-2">
                <input
                  id="redeem-code-input"
                  type="text"
                  maxLength={32}
                  value={codeDraft}
                  onChange={(e) => {
                    setCodeDraft(e.target.value.toUpperCase());
                    if (codeFormFeedback) setCodeFormFeedback(null);
                  }}
                  placeholder="Ej. CROMA2026 o REGALO-VIP"
                  className="flex-1 min-w-0 px-3.5 py-2 text-sm font-mono uppercase bg-[#F5F6F8] border border-[#E2E5EA] rounded-lg text-[#121417] placeholder:text-[#6B7280] focus:outline-none focus:border-[#121417]"
                />
                <button
                  type="button"
                  onClick={handleGenerateRandomCode}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#121417] bg-[#F5F6F8] hover:bg-[#EAECEF] border border-[#E2E5EA] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  <span>Generar</span>
                </button>
              </div>
            </div>

            <div className="sm:col-span-5 space-y-1.5">
              <label
                htmlFor="redeem-max-uses"
                className="block text-xs font-medium text-[#121417]"
              >
                Máx. canjes totales (0 = ilimitado)
              </label>
              <input
                id="redeem-max-uses"
                type="number"
                min={0}
                max={1000000}
                value={maxUsesDraft}
                onChange={(e) => setMaxUsesDraft(e.target.value)}
                className="w-full px-3.5 py-2 text-sm font-mono tabular-nums bg-[#F5F6F8] border border-[#E2E5EA] rounded-lg text-[#121417] focus:outline-none focus:border-[#121417]"
              />
            </div>
          </div>

          {/* Objects included inside the code */}
          <div className="p-4 rounded-xl bg-[#F5F6F8] border border-[#E2E5EA] space-y-4">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-[#121417]">
                Objetos incluidos dentro del código (recompensas)
              </h3>
              <p className="text-xs text-[#5A6270] mt-0.5">
                Define qué objetos recibe el jugador al canjear este código.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <label
                  htmlFor="reward-points"
                  className="block text-xs font-medium text-[#121417]"
                >
                  Puntos
                </label>
                <input
                  id="reward-points"
                  type="number"
                  min={0}
                  max={1000000}
                  value={rewardPointsDraft}
                  onChange={(e) => setRewardPointsDraft(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-[#E2E5EA] rounded-lg text-[#121417] focus:outline-none focus:border-[#121417]"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="reward-hints"
                  className="block text-xs font-medium text-[#121417]"
                >
                  Pistas sin penalización
                </label>
                <input
                  id="reward-hints"
                  type="number"
                  min={0}
                  max={1000}
                  value={rewardHintsDraft}
                  onChange={(e) => setRewardHintsDraft(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-[#E2E5EA] rounded-lg text-[#121417] focus:outline-none focus:border-[#121417]"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="reward-shields"
                  className="block text-xs font-medium text-[#121417]"
                >
                  Escudos de racha
                </label>
                <input
                  id="reward-shields"
                  type="number"
                  min={0}
                  max={1000}
                  value={rewardShieldsDraft}
                  onChange={(e) => setRewardShieldsDraft(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-[#E2E5EA] rounded-lg text-[#121417] focus:outline-none focus:border-[#121417]"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-4 pt-1">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-[#121417] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rewardLiveDeltaDraft}
                  onChange={(e) => setRewardLiveDeltaDraft(e.target.checked)}
                  className="w-4 h-4 rounded border-[#CBD2DC] accent-[#121417] cursor-pointer"
                />
                <span>Desbloquear Medidor ΔE en vivo</span>
              </label>

              <label className="inline-flex items-center gap-2 text-xs font-medium text-[#121417] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rewardAdminDraft}
                  onChange={(e) => setRewardAdminDraft(e.target.checked)}
                  className="w-4 h-4 rounded border-[#CBD2DC] accent-[#121417] cursor-pointer"
                />
                <span>Desbloquear Admin Panel</span>
              </label>
            </div>
          </div>

          {/* Required items/progress to redeem */}
          <div className="p-4 rounded-xl bg-white border border-[#E2E5EA] space-y-4">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-[#121417]">
                Objetos o requisitos necesarios para canjear (opcional)
              </h3>
              <p className="text-xs text-[#5A6270] mt-0.5">
                Deja en 0 y «Ninguno» si cualquier jugador puede canjearlo sin
                requisitos previos.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <label
                  htmlFor="req-item"
                  className="block text-xs font-medium text-[#121417]"
                >
                  Objeto requerido
                </label>
                <select
                  id="req-item"
                  value={requiredItemDraft}
                  onChange={(e) =>
                    setRequiredItemDraft(e.target.value as RequiredCodeItem)
                  }
                  className="w-full px-3 py-2 text-xs bg-[#F5F6F8] border border-[#E2E5EA] rounded-lg text-[#121417] focus:outline-none focus:border-[#121417]"
                >
                  <option value="none">Ninguno</option>
                  <option value="free_hint">Pista sin penalización (×1+)</option>
                  <option value="streak_shield">Escudo de racha (×1+)</option>
                  <option value="live_delta">Medidor ΔE en vivo</option>
                </select>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="req-points"
                  className="block text-xs font-medium text-[#121417]"
                >
                  Puntos mínimos requeridos
                </label>
                <input
                  id="req-points"
                  type="number"
                  min={0}
                  max={1000000}
                  value={requiredPointsDraft}
                  onChange={(e) => setRequiredPointsDraft(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#F5F6F8] border border-[#E2E5EA] rounded-lg text-[#121417] focus:outline-none focus:border-[#121417]"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="req-games"
                  className="block text-xs font-medium text-[#121417]"
                >
                  Partidas mínimas jugadas
                </label>
                <input
                  id="req-games"
                  type="number"
                  min={0}
                  max={100000}
                  value={requiredGamesDraft}
                  onChange={(e) => setRequiredGamesDraft(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#F5F6F8] border border-[#E2E5EA] rounded-lg text-[#121417] focus:outline-none focus:border-[#121417]"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            {codeFormFeedback ? (
              <p
                className={`text-xs font-medium ${
                  codeFormFeedback.ok ? 'text-[#059669]' : 'text-[#DC2626]'
                }`}
              >
                {codeFormFeedback.message}
              </p>
            ) : (
              <span className="text-xs text-[#5A6270]">
                Los códigos usan letras mayúsculas, números, guion (-) o guion bajo (_).
              </span>
            )}

            <button
              type="submit"
              disabled={codeBusy || !codeDraft.trim()}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{codeBusy ? 'Creando...' : 'Crear código para canjear'}</span>
            </button>
          </div>
        </form>

        {/* Created codes list */}
        {redeemCodes.length === 0 ? (
          <p className="text-xs text-[#5A6270] pt-2 border-t border-[#ECEEF2]">
            Aún no hay códigos creados. Crea uno arriba para que los jugadores lo
            canjeen en la Tienda.
          </p>
        ) : (
          <div className="divide-y divide-[#ECEEF2] border border-[#E2E5EA] rounded-lg">
            {redeemCodes.map((item) => {
              const reqParts: string[] = [];
              if (item.requiredItem !== 'none') {
                reqParts.push(REQUIRED_ITEM_LABELS[item.requiredItem]);
              }
              if (item.requiredPoints > 0) {
                reqParts.push(
                  `${item.requiredPoints.toLocaleString('es-ES')} pts`
                );
              }
              if (item.requiredGames > 0) {
                reqParts.push(`${item.requiredGames} partidas`);
              }

              return (
                <div
                  key={item.code}
                  className="flex flex-wrap items-center justify-between gap-4 px-4 py-3.5 text-sm"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-bold text-[#121417] bg-[#F5F6F8] border border-[#E2E5EA] px-2.5 py-0.5 rounded-md">
                        {item.code}
                      </span>
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-md ${
                          item.active
                            ? 'bg-[#ECFDF5] text-[#059669]'
                            : 'bg-[#F5F6F8] text-[#5A6270]'
                        }`}
                      >
                        {item.active ? 'Activo' : 'Pausado'}
                      </span>
                      <span className="text-xs font-mono text-[#5A6270] tabular-nums">
                        Usos: {item.usesCount} /{' '}
                        {item.maxUses > 0 ? item.maxUses : '∞'}
                      </span>
                    </div>
                    <p className="text-xs text-[#121417]">
                      <strong>Entrega:</strong> {formatCodeRewardsSummary(item)}
                    </p>
                    {reqParts.length > 0 && (
                      <p className="text-xs text-[#5A6270]">
                        <strong>Requisitos:</strong> {reqParts.join(' · ')}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => void handleCopyCode(item.code)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#121417] bg-[#F5F6F8] hover:bg-[#EAECEF] rounded-md transition-colors cursor-pointer"
                    >
                      {copiedCode === item.code ? (
                        <Check className="w-3.5 h-3.5 text-[#059669]" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {copiedCode === item.code ? 'Copiado' : 'Copiar'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => void onToggleRedeemCodeActive(item.code)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#5A6270] hover:text-[#121417] bg-[#F5F6F8] hover:bg-[#EAECEF] rounded-md transition-colors cursor-pointer"
                    >
                      {item.active ? (
                        <Pause className="w-3.5 h-3.5" />
                      ) : (
                        <Play className="w-3.5 h-3.5" />
                      )}
                      <span>{item.active ? 'Pausar' : 'Activar'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => void onDeleteRedeemCode(item.code)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#5A6270] hover:text-[#DC2626] rounded-md hover:bg-[#FEF2F2] transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Eliminar</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Diagnóstico y Laboratorio JSON */}
      <section
        id="admin-json"
        className="bg-white border border-[#E2E5EA] rounded-xl p-6 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-[#5A6270]" />
            <div>
              <h2 className="text-base font-semibold text-[#121417]">
                Diagnóstico y respaldo JSON
              </h2>
              <p className="text-xs text-[#5A6270]">
                Copia un resumen técnico de tu sesión o restaura reglas desde un
                archivo JSON exportado.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              const summary = [
                `CROMA DIAGNOSTICO (${new Date().toISOString()})`,
                `Nivel: ${stats.level} (${stats.xp} XP) | Saldo: ${stats.pointsBalance} pts`,
                `Modo activo: ${activeMode} (${activeMatchType}) | Partida en curso: ${hasActiveMatch ? 'Si' : 'No'}`,
                `Récord: ${stats.bestScore} pts | Mejor racha: ${stats.bestStreak} | Colores: ${stats.discoveredColors.length}`,
                `Rivals: Mult ×${adminModifiers.scoreMultiplier}, God=${adminModifiers.godMode}, ESP=${adminModifiers.espTargetHighlight}, Dorada=${adminModifiers.goldenFever}`,
              ].join('\n');
              navigator.clipboard?.writeText(summary).catch(() => {});
              setCopiedDiagnostics(true);
              window.setTimeout(() => setCopiedDiagnostics(false), 2000);
              notify('Resumen diagnóstico copiado al portapapeles');
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#121417] bg-[#F5F6F8] hover:bg-[#EAECEF] border border-[#E2E5EA] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copiedDiagnostics ? (
              <Check className="w-3.5 h-3.5 text-[#059669]" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            <span>
              {copiedDiagnostics ? 'Diagnóstico copiado' : 'Copiar diagnóstico'}
            </span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
          <div className="md:col-span-8 space-y-2">
            <label
              htmlFor="admin-json-import"
              className="block text-xs font-medium text-[#121417]"
            >
              Pegar JSON de configuración (`adminConfig`)
            </label>
            <textarea
              id="admin-json-import"
              rows={3}
              value={jsonImportDraft}
              onChange={(e) => setJsonImportDraft(e.target.value)}
              placeholder='{"roundsPerMatch": 10, "basePoints": 150, ...}'
              className="w-full px-3 py-2 text-xs font-mono bg-[#F5F6F8] border border-[#E2E5EA] rounded-lg text-[#121417] placeholder:text-[#6B7280] focus:outline-none focus:border-[#121417]"
            />
          </div>
          <div className="md:col-span-4 flex flex-col gap-2 pt-6">
            <button
              type="button"
              disabled={!jsonImportDraft.trim()}
              onClick={() => {
                try {
                  const parsed = JSON.parse(jsonImportDraft) as Record<
                    string,
                    unknown
                  >;
                  const candidate =
                    parsed.adminConfig && typeof parsed.adminConfig === 'object'
                      ? (parsed.adminConfig as Partial<AdminConfig>)
                      : (parsed as Partial<AdminConfig>);
                  onUpdateConfig({
                    ...adminConfig,
                    roundsPerMatch:
                      typeof candidate.roundsPerMatch === 'number'
                        ? Math.max(3, Math.min(30, candidate.roundsPerMatch))
                        : adminConfig.roundsPerMatch,
                    survivalLives:
                      typeof candidate.survivalLives === 'number'
                        ? Math.max(1, Math.min(20, candidate.survivalLives))
                        : adminConfig.survivalLives,
                    basePoints:
                      typeof candidate.basePoints === 'number'
                        ? Math.max(10, Math.min(1000, candidate.basePoints))
                        : adminConfig.basePoints,
                    hintPenalty:
                      typeof candidate.hintPenalty === 'number'
                        ? Math.max(0, Math.min(200, candidate.hintPenalty))
                        : adminConfig.hintPenalty,
                  });
                  setJsonImportDraft('');
                  notify('Reglas importadas desde JSON correctamente');
                } catch {
                  notify('JSON inválido — revisa el formato');
                }
              }}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Aplicar JSON</span>
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
