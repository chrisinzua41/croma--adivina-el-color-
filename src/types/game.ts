export type GameScreen =
  | 'TITLE_MENU'
  | 'PLAYING'
  | 'ROUND_SUMMARY'
  | 'GAME_OVER'
  | 'STATS'
  | 'RULES'
  | 'ADMIN';

export type GameMode = 'classic' | 'reverse' | 'mixer';

export type Difficulty = 'easy' | 'normal' | 'expert';

export type ColorFormat = 'hex' | 'rgb' | 'hsl' | 'mixed';

export type MatchType = 'rounds10' | 'survival';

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

export interface RoundConfig {
  target: ColorSpecimen;
  options: ColorSpecimen[];
  activeFormat: 'hex' | 'rgb' | 'hsl';
  hintText: string;
}

export interface RoundResult {
  roundNumber: number;
  target: ColorSpecimen;
  selected: ColorSpecimen | null;
  isCorrect: boolean;
  pointsEarned: number;
  accuracyPercent?: number;
  usedHint: boolean;
}

export interface DiscoveredColor {
  hex: string;
  name: string;
  rgbString: string;
  hslString: string;
  discoveredAt: string;
  mode: GameMode;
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
}

export interface AdminConfig {
  roundsPerMatch: number;
  survivalLives: number;
  basePoints: number;
  hintPenalty: number;
  revealTargetCodeInPlay: boolean;
}
