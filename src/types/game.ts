export type GameScreen =
  | 'INTRO'
  | 'TITLE_MENU'
  | 'PLAYING'
  | 'ROUND_SUMMARY'
  | 'GAME_OVER'
  | 'STATS'
  | 'RULES'
  | 'SHOP'
  | 'MINIGAMES'
  | 'TOP'
  | 'SOCIAL'
  | 'ADMIN';

export type SocialTab = 'chat' | 'friends' | 'requests' | 'players';

export interface TopLeaderboardEntry {
  id: string;
  name: string;
  score: number;
  level?: number;
  note?: string;
  source: 'manual' | 'player' | 'self';
  addedAt: string;
}

export type GameMode =
  | 'classic'
  | 'reverse'
  | 'mixer'
  | 'harmony'
  | 'memory'
  | 'contrast'
  | 'gradient'
  | 'temperature'
  | 'sequence'
  | 'inverse';

export type Difficulty = 'easy' | 'normal' | 'expert';

export type ColorFormat = 'hex' | 'rgb' | 'hsl' | 'mixed';

export type MatchType =
  | 'rounds10'
  | 'survival'
  | 'blitz'
  | 'sudden'
  | 'marathon'
  | 'lightning'
  | 'endless';

export interface RGB {
  r: number;
  g: number;
  b: number;
}

export interface HSL {
  h: number;
  s: number;
  l: number;
}

export interface ColorSpecimen {
  id: string;
  rgb: RGB;
  hsl: HSL;
  hex: string;
  name: string;
  formattedCode: string;
  isTarget: boolean;
}

export interface HarmonyInfo {
  base: ColorSpecimen;
  ruleLabel: string;
  ruleDesc: string;
  hueShift: number;
}

export interface ContrastInfo {
  base: ColorSpecimen;
  taskLabel: string;
  taskDesc: string;
  targetRatio: number;
}

export interface GradientInfo {
  start: ColorSpecimen;
  end: ColorSpecimen;
  mixPercent: 25 | 50 | 75;
}

export interface TemperatureInfo {
  base: ColorSpecimen;
  taskLabel: string;
  taskDesc: string;
  kelvinLabel: string;
}

export interface SequenceInfo {
  steps: ColorSpecimen[];
  patternLabel: string;
  patternDesc: string;
}

export interface InverseInfo {
  base: ColorSpecimen;
}

export interface RoundConfig {
  target: ColorSpecimen;
  options: ColorSpecimen[];
  activeFormat: 'hex' | 'rgb' | 'hsl';
  hintText: string;
  harmony?: HarmonyInfo;
  contrast?: ContrastInfo;
  gradient?: GradientInfo;
  temperature?: TemperatureInfo;
  sequence?: SequenceInfo;
  inverse?: InverseInfo;
}

export interface RoundResult {
  roundNumber: number;
  target: ColorSpecimen;
  selected: ColorSpecimen | null;
  isCorrect: boolean;
  pointsEarned: number;
  accuracyPercent?: number;
  usedHint: boolean;
  shieldSaved?: boolean;
  goldenRound?: boolean;
  speedBonus?: number;
  feverActive?: boolean;
  doubleBetUsed?: boolean;
}

export interface DiscoveredColor {
  hex: string;
  name: string;
  rgbString: string;
  hslString: string;
  discoveredAt: string;
  mode: GameMode;
}

export interface TimeLeaderboardEntry {
  id: string;
  durationMs: number;
  score: number;
  bonusEarned: number;
  mode: GameMode;
  difficulty: Difficulty;
  achievedAt: string;
}

export interface PlayerStats {
  gamesPlayed: number;
  totalRounds: number;
  correctRounds: number;
  bestScore: number;
  bestStreak: number;
  bestMixerAccuracy: number;
  soundEnabled: boolean;
  discoveredColors: DiscoveredColor[];
  pointsBalance: number;
  adminUnlocked: boolean;
  freeHints: number;
  streakShields: number;
  liveDeltaUnlocked: boolean;
  skipIntro: boolean;
  topTimes: TimeLeaderboardEntry[];
  redeemedCodes: string[];
  level: number;
  xp: number;
  eliminators: number;
  xpBoostCharges: number;
  pointBoostCharges: number;
  vipUnlocked: boolean;
}

export interface SavedMatchState {
  mode: GameMode;
  difficulty: Difficulty;
  format: ColorFormat;
  matchType: MatchType;
  roundNumber: number;
  lives: number;
  score: number;
  streak: number;
  bestStreakInMatch: number;
  elapsedMs: number;
  blitzRemainingMs?: number;
  roundConfig: RoundConfig;
  lastResult: RoundResult | null;
  history: RoundResult[];
}

export type AnnouncementTone = 'neutral' | 'highlight' | 'alert';

export type RequiredCodeItem =
  | 'none'
  | 'free_hint'
  | 'streak_shield'
  | 'live_delta';

export interface RedeemCode {
  code: string;
  active: boolean;
  maxUses: number;
  usesCount: number;
  rewardPoints: number;
  rewardFreeHints: number;
  rewardStreakShields: number;
  rewardUnlockLiveDelta: boolean;
  rewardUnlockAdmin: boolean;
  requiredPoints: number;
  requiredGames: number;
  requiredItem: RequiredCodeItem;
  createdBy?: string;
}

export interface AdminConfig {
  roundsPerMatch: number;
  survivalLives: number;
  basePoints: number;
  hintPenalty: number;
  revealTargetCodeInPlay: boolean;
  adminUsers: string[];
  announcementText: string;
  announcementEnabled: boolean;
  announcementTone: AnnouncementTone;
}

export type ScoreMultiplier = 1 | 2 | 5 | 10 | 25 | 50 | 100;

export interface AdminModifiers {
  infiniteAmmo: boolean;
  godMode: boolean;
  espTargetHighlight: boolean;
  infiniteXp: boolean;
  freezeTimer: boolean;
  alwaysShowMemory: boolean;
  goldenFever: boolean;
  doubleStreakBonus: boolean;
  twoChoicesOnly: boolean;
  autoMagnetBonus: boolean;
  autoHintFree: boolean;
  tripleStreakStep: boolean;
  feverAlwaysOn: boolean;
  autoDoubleBet: boolean;
  xrayDeltaMeter: boolean;
  instantSpeedBonus: boolean;
  autoEliminateHalf: boolean;
  jackpotRounds: boolean;
  autoShieldFree: boolean;
  unlimitedSkips: boolean;
  mixerEasyTolerance: boolean;
  megaJackpot: boolean;
  zeroPenalty: boolean;
  ultraXp10: boolean;
  scoreMultiplier: ScoreMultiplier;
}

export type ArenaThemeId =
  | 'christmas'
  | 'studio'
  | 'nocturne'
  | 'gold'
  | 'prism'
  | 'emerald'
  | 'sunset'
  | 'cyber'
  | 'crimson'
  | 'aurora'
  | 'gingerbread';

export interface ShopPerksState {
  goldenAmulet: boolean;
  hueRadar: boolean;
  blitzPlusOneSec: boolean;
  xpMagnet: boolean;
  secondChancePerk: boolean;
  speedDemonPerk: boolean;
  unlockedThemes: ArenaThemeId[];
  activeTheme: ArenaThemeId;
  lastDailyGiftDate: string;
  lastWheelSpinDate: string;
  lastScratchDate: string;
  cratesOpened: number;
}

export interface DailyQuestsState {
  dateKey: string;
  roundsWonToday: number;
  matchesCompletedToday: number;
  minigamePointsToday: number;
  claimedIds: string[];
}

export type BanTargetType = 'email' | 'uid';

export interface BannedPlayerEntry {
  banId: string;
  targetLabel: string;
  targetType: BanTargetType;
  active: boolean;
  reason: string;
  createdBy?: string;
}

export interface ActiveBanStatus {
  banned: boolean;
  reason: string;
}

export interface WarnedPlayerEntry {
  warnId: string;
  targetLabel: string;
  targetType: BanTargetType;
  active: boolean;
  message: string;
  warningCount: number;
  createdBy?: string;
}

export interface ActiveWarningStatus {
  warned: boolean;
  message: string;
  warningCount: number;
}

export interface RegisteredPlayerEntry {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string;
  level: number;
  bestScore: number;
  gamesPlayed: number;
  pointsBalance: number;
  updatedAtMs: number;
  source: 'directory' | 'progress';
}

export interface GiftPayload {
  points: number;
  freeHints: number;
  streakShields: number;
  eliminators: number;
  xp: number;
  unlockVip: boolean;
  unlockLiveDelta: boolean;
  unlockAdmin: boolean;
  message: string;
}

export interface PlayerGiftEntry extends GiftPayload {
  giftBoxId: string;
  targetLabel: string;
  targetType: BanTargetType;
  active: boolean;
  giftSeq: number;
  createdBy?: string;
}

export interface ActivePlayerGift extends GiftPayload {
  hasGift: boolean;
  giftBoxId: string;
  giftSeq: number;
}

export interface PublicPlayerProfile {
  uid: string;
  displayName: string;
  photoURL: string;
  level: number;
  bestScore: number;
  gamesPlayed: number;
  updatedAtMs: number;
}

export type FriendRequestStatus = 'pending' | 'accepted' | 'rejected';

export interface FriendRequest {
  requestId: string;
  fromUid: string;
  fromName: string;
  fromPhotoURL: string;
  toUid: string;
  toName: string;
  toPhotoURL: string;
  status: FriendRequestStatus;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface ChatMessage {
  messageId: string;
  roomId: string;
  senderUid: string;
  senderName: string;
  senderPhotoURL: string;
  senderLevel: number;
  senderIsOwner: boolean;
  text: string;
  createdAtMs: number;
}

export type VerificationBadgeStyle =
  | 'blue'
  | 'gold'
  | 'christmas'
  | 'emerald'
  | 'crimson'
  | 'owner';

export interface VerifiedPlayerEntry {
  uid: string;
  displayName: string;
  style: VerificationBadgeStyle;
  label: string;
  active: boolean;
  grantedBy?: string;
  createdAtMs: number;
  updatedAtMs: number;
}

export type FriendGiftStatus = 'pending' | 'claimed';

export interface FriendGift {
  giftId: string;
  friendshipId: string;
  fromUid: string;
  fromName: string;
  toUid: string;
  toName: string;
  itemId: string;
  itemTitle: string;
  points: number;
  freeHints: number;
  streakShields: number;
  eliminators: number;
  xp: number;
  xpBoostCharges: number;
  pointBoostCharges: number;
  unlockVip: boolean;
  unlockLiveDelta: boolean;
  unlockAdmin: boolean;
  message: string;
  status: FriendGiftStatus;
  createdAtMs: number;
  updatedAtMs: number;
}


