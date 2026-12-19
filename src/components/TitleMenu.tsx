import { ArrowRight, Calendar, Check, Disc3, RefreshCw, Shuffle, Sparkles, Ticket, Trophy } from 'lucide-react';
import { useState } from 'react';
import { DownloadAppButton } from './DownloadAppButton';
import { PWAInstallButton } from './PWAInstallButton';
import type {
  ColorFormat,
  DailyQuestsState,
  Difficulty,
  GameMode,
  MatchType,
  PlayerStats,
  RGB,
} from '../types/game';
import { ACHIEVEMENTS, getUnlockedAchievements } from '../utils/achievements';
import {
  formatColorCode,
  getContrastInk,
  getDailyColorSpecimen,
  getSpanishColorName,
  hslToRgb,
  rgbToHex,
  rgbToHsl,
} from '../utils/colorEngine';
import { xpForNextLevel } from '../utils/level';

export interface ColorWheelPrize {
  label: string;
  points?: number;
  shields?: number;
  bombs?: number;
  xp?: number;
}

const WHEEL_PRIZES: ColorWheelPrize[] = [
  { label: '+350 puntos', points: 350 },
  { label: '+2 Escudos de racha', shields: 2 },
  { label: '+900 puntos', points: 900 },
  { label: '+3 Bombas 50/50', bombs: 3 },
  { label: '+1 000 XP', xp: 1000 },
  { label: '+2 500 puntos (Bote)', points: 2500 },
];

export interface ScratchPrize {
  label: string;
  points?: number;
  freeHints?: number;
  shields?: number;
  xp?: number;
}

const SCRATCH_PRIZES: ScratchPrize[] = [
  { label: '+450 puntos', points: 450 },
  { label: '+2 Pistas gratis', freeHints: 2 },
  { label: '+1 100 pts (Bote)', points: 1100 },
  { label: '+2 Escudos de racha', shields: 2 },
  { label: '+850 XP', xp: 850 },
  { label: '+2 200 pts (Mega Premio)', points: 2200 },
];

interface TitleMenuProps {
  mode: GameMode;
  difficulty: Difficulty;
  format: ColorFormat;
  matchType: MatchType;
  roundsPerMatch: number;
  stats: PlayerStats;
  dailyQuests?: DailyQuestsState;
  canSpinWheel?: boolean;
  onSpinColorWheel?: (prize: ColorWheelPrize) => void;
  canScratchCard?: boolean;
  onScratchCard?: (prize: ScratchPrize) => void;
  onChangeMode: (m: GameMode) => void;
  onChangeDifficulty: (d: Difficulty) => void;
  onChangeFormat: (f: ColorFormat) => void;
  onChangeMatchType: (t: MatchType) => void;
  onStartGame: () => void;
  onStartRandomGame?: () => void;
  onStartDailyChallenge: (rgb: RGB, name: string) => void;
  onClaimDailyQuest?: (questId: string) => void;
  onOpenRules: () => void;
  onOpenIntro: () => void;
  onOpenShop: () => void;
  onOpenStats: () => void;
}

const INITIAL_STUDIO_SPECIMENS = [
  { r: 37, g: 99, b: 235 },
  { r: 16, g: 138, b: 98 },
  { r: 217, g: 70, b: 63 },
  { r: 124, g: 58, b: 237 },
  { r: 217, g: 119, b: 6 },
];

export function TitleMenu({
  mode,
  difficulty,
  format,
  matchType,
  roundsPerMatch,
  stats,
  dailyQuests,
  canSpinWheel = false,
  onSpinColorWheel,
  canScratchCard = false,
  onScratchCard,
  onChangeMode,
  onChangeDifficulty,
  onChangeFormat,
  onChangeMatchType,
  onStartGame,
  onStartRandomGame,
  onStartDailyChallenge,
  onClaimDailyQuest,
  onOpenRules,
  onOpenIntro,
  onOpenShop,
  onOpenStats,
}: TitleMenuProps) {
  const [specimens, setSpecimens] = useState(INITIAL_STUDIO_SPECIMENS);
  const [specimenIdx, setSpecimenIdx] = useState(0);
  const [wheelRotation, setWheelRotation] = useState(0);
  const [wheelSpinning, setWheelSpinning] = useState(false);
  const [wheelResult, setWheelResult] = useState<string | null>(null);
  const [scratchPanels, setScratchPanels] = useState<[boolean, boolean, boolean]>([
    false,
    false,
    false,
  ]);
  const [scratchResult, setScratchResult] = useState<string | null>(null);
  const dailyColor = getDailyColorSpecimen();
  const dailyInk = getContrastInk(dailyColor.rgb);
  const unlockedAchievements = getUnlockedAchievements(stats);

  const handleSpinWheel = () => {
    if (!canSpinWheel || wheelSpinning || !onSpinColorWheel) return;
    const winnerIdx = Math.floor(Math.random() * WHEEL_PRIZES.length);
    const sliceDeg = 360 / WHEEL_PRIZES.length;
    const targetOffset = 360 - (winnerIdx * sliceDeg + sliceDeg / 2);
    const nextRot = wheelRotation + 1440 + targetOffset - (wheelRotation % 360);
    setWheelSpinning(true);
    setWheelResult(null);
    setWheelRotation(nextRot);
    window.setTimeout(() => {
      const prize = WHEEL_PRIZES[winnerIdx];
      setWheelSpinning(false);
      setWheelResult(prize.label);
      onSpinColorWheel(prize);
    }, 2100);
  };

  const awardScratchPrize = () => {
    if (!canScratchCard || !onScratchCard) return;
    const prize =
      SCRATCH_PRIZES[Math.floor(Math.random() * SCRATCH_PRIZES.length)];
    setScratchResult(prize.label);
    onScratchCard(prize);
  };

  const handleScratchSlot = (idx: 0 | 1 | 2) => {
    if (!canScratchCard || !onScratchCard || scratchPanels[idx]) return;
    const next: [boolean, boolean, boolean] = [...scratchPanels] as [
      boolean,
      boolean,
      boolean,
    ];
    next[idx] = true;
    setScratchPanels(next);
    if (next[0] && next[1] && next[2]) {
      awardScratchPrize();
    }
  };

  const handleScratchAll = () => {
    if (!canScratchCard || !onScratchCard) return;
    setScratchPanels([true, true, true]);
    awardScratchPrize();
  };

  const currentRgb = specimens[specimenIdx];
  const currentHsl = rgbToHsl(currentRgb);
  const currentHex = rgbToHex(currentRgb);
  const currentName = getSpanishColorName(currentHsl);
  const ink = getContrastInk(currentRgb);

  const modes: Array<{ id: GameMode; label: string; desc: string }> = [
    {
      id: 'classic',
      label: 'Código a color',
      desc: 'Lee un código cromático y selecciona la muestra exacta.',
    },
    {
      id: 'reverse',
      label: 'Color a código',
      desc: 'Observa el espécimen de estudio e identifica su código.',
    },
    {
      id: 'mixer',
      label: 'Mezcla Lab',
      desc: 'Calibra los canales RGB o HSL hasta igualar el objetivo.',
    },
    {
      id: 'harmony',
      label: 'Armonía',
      desc: 'Encuentra el complementario, análogo o triádico exacto.',
    },
    {
      id: 'memory',
      label: 'Memoria Visual',
      desc: 'Memoriza el color unos segundos antes de que se oculte.',
    },
    {
      id: 'contrast',
      label: 'Contraste WCAG',
      desc: 'Calcula brillo, sombra, pureza y contraste legible exacto.',
    },
    {
      id: 'gradient',
      label: 'Gradiente',
      desc: 'Calcula el tono intermedio exacto (25%, 50% o 75%) entre dos colores.',
    },
    {
      id: 'temperature',
      label: 'Temperatura',
      desc: 'Ajusta calidez 2700K, frescor 7500K o equilibrio neutro 5000K.',
    },
    {
      id: 'sequence',
      label: 'Secuencia Matiz',
      desc: 'Descubre el cuarto color siguiendo el patrón progresivo.',
    },
    {
      id: 'inverse',
      label: 'Negativo RGB',
      desc: 'Calcula el color invertido exacto (255−R, 255−G, 255−B).',
    },
  ];

  const difficulties: Array<{ id: Difficulty; label: string }> = [
    { id: 'easy', label: 'Fácil' },
    { id: 'normal', label: 'Normal' },
    { id: 'expert', label: 'Experto' },
  ];

  const formats: Array<{ id: ColorFormat; label: string }> = [
    { id: 'hex', label: 'HEX' },
    { id: 'rgb', label: 'RGB' },
    { id: 'hsl', label: 'HSL' },
    { id: 'mixed', label: 'Mixto' },
  ];

  const matchTypes: Array<{ id: MatchType; label: string }> = [
    { id: 'rounds10', label: `${roundsPerMatch} rondas` },
    { id: 'marathon', label: 'Maratón 20' },
    { id: 'survival', label: 'Supervivencia' },
    { id: 'blitz', label: 'Contrareloj 60s' },
    { id: 'lightning', label: 'Relámpago 15s' },
    { id: 'sudden', label: 'Muerte Súbita' },
    { id: 'endless', label: 'Infinito Libre' },
  ];

  const questItems = dailyQuests
    ? [
        {
          id: 'rounds_5',
          title: 'Acierta 5 rondas hoy',
          current: Math.min(5, dailyQuests.roundsWonToday),
          goal: 5,
          reward: 200,
        },
        {
          id: 'match_1',
          title: 'Completa 1 partida hoy',
          current: Math.min(1, dailyQuests.matchesCompletedToday),
          goal: 1,
          reward: 300,
        },
        {
          id: 'mini_150',
          title: 'Gana 150 pts en Minijuegos',
          current: Math.min(150, dailyQuests.minigamePointsToday),
          goal: 150,
          reward: 250,
        },
      ]
    : [];

  const cycleSpecimen = () => {
    setSpecimenIdx((prev) => (prev + 1) % specimens.length);
  };

  const randomizeSpecimen = () => {
    const h = Math.floor(Math.random() * 360);
    const rgb = hslToRgb({ h, s: 72, l: 50 });
    const nextIdx = (specimenIdx + 1) % specimens.length;
    setSpecimens((prev) => prev.map((item, idx) => (idx === nextIdx ? rgb : item)));
    setSpecimenIdx(nextIdx);
  };

  return (
    <main className="max-w-[1140px] mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
        {/* Left column: Hero headline + Match configuration */}
        <div className="lg:col-span-7 flex flex-col justify-between">
          <div>
            <p className="text-xs font-semibold text-[#B91C1C] mb-3">
              Edición Navidad · Estudio de percepción cromática
            </p>
            <h1
              className="text-4xl sm:text-5xl font-bold tracking-tight text-[#0B3B2E] leading-[1.08] mb-4"
              style={{ textWrap: 'balance' }}
            >
              Entrena tu ojo para leer el color exacto
            </h1>
            <p className="text-base text-[#3F594E] leading-relaxed max-w-xl mb-8">
              Celebramos Navidad con nieve suave, tema festivo gratis y desafíos
              en HEX, RGB y HSL. Descifra colores, combina armonías o mezcla
              canales en el laboratorio.
            </p>

            {/* Configuration Panel */}
            <div className="bg-white border-2 border-[#0F5132]/20 rounded-xl overflow-hidden shadow-xs">
              <div className="h-1.5 w-full holiday-stripe" aria-hidden="true" />
              <div className="p-5 sm:p-6 space-y-5">
              {/* Modo de juego */}
              <div>
                <span className="block text-xs font-semibold text-[#0F5132] mb-2">
                  Modo de juego
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {modes.map((m) => {
                    const active = mode === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => onChangeMode(m.id)}
                        className={`text-left p-3 rounded-lg border transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5132] ${
                          active
                            ? 'bg-[#0F5132] text-white border-[#0F5132]'
                            : 'bg-[#F4F8F6] text-[#121417] border-transparent hover:border-[#9EC4B4]'
                        }`}
                      >
                        <span className="block text-sm font-semibold whitespace-nowrap">
                          {m.label}
                        </span>
                        <span
                          className={`block text-xs mt-1 leading-snug ${
                            active ? 'text-[#D1D5DB]' : 'text-[#5A6270]'
                          }`}
                        >
                          {m.desc}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Dificultad + Formato */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div>
                  <span className="block text-xs font-semibold text-[#5A6270] mb-2">
                    Dificultad
                  </span>
                  <div className="flex items-center p-1 bg-[#F5F6F8] rounded-lg">
                    {difficulties.map((d) => {
                      const active = difficulty === d.id;
                      return (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() => onChangeDifficulty(d.id)}
                          className={`flex-1 py-2 px-2 text-xs font-semibold rounded-md transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                            active
                              ? 'bg-white text-[#121417] shadow-xs'
                              : 'text-[#5A6270] hover:text-[#121417]'
                          }`}
                        >
                          {d.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-semibold text-[#5A6270] mb-2">
                    {mode === 'mixer' ? 'Espacio de color' : 'Formato'}
                  </span>
                  <div className="flex items-center p-1 bg-[#F5F6F8] rounded-lg">
                    {formats.map((f) => {
                      const active = format === f.id;
                      return (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => onChangeFormat(f.id)}
                          className={`flex-1 py-2 px-1.5 text-xs font-semibold rounded-md transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                            active
                              ? 'bg-white text-[#121417] shadow-xs'
                              : 'text-[#5A6270] hover:text-[#121417]'
                          }`}
                        >
                          {f.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Partida */}
              <div>
                <span className="block text-xs font-semibold text-[#5A6270] mb-2">
                  Formato de partida
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 p-1 bg-[#F5F6F8] rounded-lg">
                  {matchTypes.map((t) => {
                    const active = matchType === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => onChangeMatchType(t.id)}
                        className={`py-2 px-2 text-xs font-semibold rounded-md transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-white text-[#121417] shadow-xs'
                            : 'text-[#5A6270] hover:text-[#121417]'
                        }`}
                      >
                        {t.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Start CTA */}
              <div className="pt-2 flex flex-wrap items-center justify-between gap-4 border-t border-[#ECEEF2]">
                <div className="text-xs text-[#5A6270] tabular-nums">
                  {mode === 'mixer'
                    ? difficulty === 'easy'
                      ? 'Meta: 75% de similitud mínima'
                      : difficulty === 'normal'
                      ? 'Meta: 84% de similitud mínima'
                      : 'Meta: 91% de similitud mínima'
                    : difficulty === 'easy'
                    ? '3 muestras · Contraste amplio'
                    : difficulty === 'normal'
                    ? '6 muestras · Matices cercanos'
                    : '9 muestras · Precisión de estudio'}
                  {matchType === 'marathon' && ' · 20 rondas · +5% pts/ronda'}
                  {matchType === 'blitz' && ' · +2s por acierto'}
                  {matchType === 'lightning' && ' · 15s · +3s/acierto · ×1.75 pts'}
                  {matchType === 'sudden' && ' · 1 vida · ×1.5 pts'}
                  {matchType === 'endless' && ' · Sin límite · Guarda cuando quieras'}
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <DownloadAppButton />
                  <PWAInstallButton />
                  {onStartRandomGame && (
                    <button
                      type="button"
                      onClick={onStartRandomGame}
                      className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-semibold text-[#121417] bg-[#F5F6F8] hover:bg-[#EAECEF] border border-[#E2E5EA] rounded-lg active:scale-[0.98] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                      title="Elige un modo y formato aleatorio al instante"
                    >
                      <Shuffle className="w-4 h-4" />
                      <span>Sorpresa</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onStartGame}
                    className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#B91C1C] rounded-lg hover:bg-[#991B1B] active:scale-[0.98] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C1C]"
                  >
                    <span>Comenzar partida</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right column: Interactive Studio Swatch Specimen Card + Daily Color */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          <div className="flex-1 bg-white border border-[#E2E5EA] rounded-xl p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-[#5A6270]">
                  Muestra interactiva · N.º {String(specimenIdx + 1).padStart(2, '0')}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    if (specimenIdx === specimens.length - 1) {
                      randomizeSpecimen();
                    } else {
                      cycleSpecimen();
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#121417] bg-[#F5F6F8] hover:bg-[#EAECEF] rounded-md transition-colors cursor-pointer"
                  aria-label="Cambiar muestra de color"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Otro tono</span>
                </button>
              </div>

              {/* Pure Color Field */}
              <button
                type="button"
                onClick={cycleSpecimen}
                className="w-full h-48 sm:h-52 rounded-lg border border-black/10 p-5 flex flex-col justify-between text-left transition-colors duration-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#121417]"
                style={{ backgroundColor: currentHex, color: ink }}
                aria-label={`Muestra de color ${currentName} ${currentHex}, pulsa para rotar`}
              >
                <span className="text-xs font-medium opacity-80">
                  Espécimen de calibración
                </span>
                <div>
                  <p
                    className="text-2xl font-bold tracking-tight"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {currentName}
                  </p>
                  <p className="font-mono text-sm mt-1 tabular-nums opacity-90">
                    {currentHex}
                  </p>
                </div>
              </button>
            </div>

            {/* Technical Specs of Current Swatch */}
            <div className="mt-4 pt-4 border-t border-[#ECEEF2] space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#5A6270]">HEX</span>
                <span className="font-mono font-medium text-[#121417] tabular-nums">
                  {currentHex}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#5A6270]">RGB</span>
                <span className="font-mono font-medium text-[#121417] tabular-nums">
                  {formatColorCode(currentRgb, currentHsl, 'rgb')}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#5A6270]">HSL</span>
                <span className="font-mono font-medium text-[#121417] tabular-nums">
                  {formatColorCode(currentRgb, currentHsl, 'hsl')}
                </span>
              </div>
            </div>

            {/* Daily Color Challenge Strip */}
            <div className="mt-4 pt-4 border-t border-[#ECEEF2] flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="w-10 h-10 rounded-lg border border-black/15 shrink-0 flex items-center justify-center"
                  style={{ backgroundColor: dailyColor.hex, color: dailyInk }}
                  title={dailyColor.name}
                >
                  <Calendar className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#121417] truncate">
                    Color del día · {dailyColor.name}
                  </p>
                  <p className="font-mono text-[11px] text-[#5A6270] tabular-nums">
                    {dailyColor.hex} · Reto diario (+200 pts)
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  onStartDailyChallenge(dailyColor.rgb, dailyColor.name)
                }
                className="px-3 py-1.5 text-xs font-semibold text-[#121417] bg-[#F5F6F8] hover:bg-[#EAECEF] border border-[#E2E5EA] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Jugar reto
              </button>
            </div>

            {/* Personal Bests + Compact Progress Summary Strip */}
            <div className="mt-4 pt-4 border-t border-[#ECEEF2] space-y-2.5">
              {(() => {
                const nextXp = xpForNextLevel(stats.level);
                const xpPct = Math.min(
                  100,
                  Math.round((stats.xp / Math.max(1, nextXp)) * 100)
                );
                const globalAcc =
                  stats.totalRounds > 0
                    ? Math.round((stats.correctRounds / stats.totalRounds) * 100)
                    : 0;
                return (
                  <div className="rounded-lg bg-[#F5F6F8] border border-[#E2E5EA] px-3 py-2 space-y-1.5 tabular-nums">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-[#121417]">
                        Nivel {stats.level} · Precisión global {globalAcc}%
                      </span>
                      <span className="font-mono text-[#5A6270]">
                        {stats.xp.toLocaleString('es-ES')} /{' '}
                        {nextXp.toLocaleString('es-ES')} XP
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-[#E5E7EB] overflow-hidden">
                      <div
                        className="h-full bg-[#121417] transition-all duration-300"
                        style={{ width: `${xpPct}%` }}
                      />
                    </div>
                  </div>
                );
              })()}

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5A6270] tabular-nums">
                <span>Récord: {stats.bestScore} pts</span>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={onOpenStats}
                  className="inline-flex items-center gap-1 hover:text-[#121417] underline-offset-2 hover:underline cursor-pointer"
                >
                  <Trophy className="w-3.5 h-3.5" />
                  <span>
                    Logros {unlockedAchievements.length}/{ACHIEVEMENTS.length}
                  </span>
                </button>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={onOpenShop}
                  className="hover:text-[#121417] underline-offset-2 hover:underline cursor-pointer"
                >
                  Tienda: {stats.pointsBalance.toLocaleString('es-ES')} pts
                </button>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={onOpenRules}
                  className="hover:text-[#121417] underline-offset-2 hover:underline cursor-pointer"
                >
                  Cómo jugar
                </button>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={onOpenIntro}
                  className="hover:text-[#121417] underline-offset-2 hover:underline cursor-pointer"
                >
                  Intro
                </button>
              </div>
            </div>
          </div>

          {/* Daily Quests Card */}
          {dailyQuests && onClaimDailyQuest && (
            <div className="bg-white border border-[#E2E5EA] rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#D97706]" />
                  <h2 className="text-sm font-bold text-[#121417]">
                    Misiones Diarias
                  </h2>
                </div>
                <span className="text-[11px] font-mono text-[#5A6270] tabular-nums">
                  {dailyQuests.claimedIds.length}/3 reclamadas
                </span>
              </div>

              <div className="space-y-2.5">
                {questItems.map((q) => {
                  const completed = q.current >= q.goal;
                  const claimed = dailyQuests.claimedIds.includes(q.id);
                  const pct = Math.min(100, Math.round((q.current / q.goal) * 100));

                  return (
                    <div
                      key={q.id}
                      className="rounded-lg border border-[#ECEEF2] bg-[#F9FAFB] px-3 py-2.5 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-[#121417] truncate">
                            {q.title}
                          </span>
                          <span className="font-mono text-[11px] text-[#5A6270] tabular-nums shrink-0">
                            {q.current}/{q.goal}
                          </span>
                        </div>
                        <div className="h-1.5 bg-[#E5E7EB] rounded-full overflow-hidden">
                          <div
                            className={`h-full transition-all duration-300 ${
                              claimed || completed ? 'bg-[#059669]' : 'bg-[#121417]'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>

                      {claimed ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-[#059669] bg-[#ECFDF5] rounded-md shrink-0">
                          <Check className="w-3 h-3" />
                          <span>Lista</span>
                        </span>
                      ) : completed ? (
                        <button
                          type="button"
                          onClick={() => onClaimDailyQuest(q.id)}
                          className="px-3 py-1.5 text-[11px] font-semibold text-white bg-[#059669] hover:bg-[#047857] rounded-md whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          +{q.reward} pts
                        </button>
                      ) : (
                        <span className="font-mono text-[11px] font-medium text-[#5A6270] whitespace-nowrap shrink-0">
                          +{q.reward} pts
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Daily Color Wheel of Fortune */}
          {onSpinColorWheel && (
            <div className="bg-white border border-[#E2E5EA] rounded-xl p-5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0">
                <div className="relative w-14 h-14 shrink-0 flex items-center justify-center">
                  <div
                    className="w-14 h-14 rounded-full border-2 border-[#121417] transition-transform ease-out"
                    style={{
                      background:
                        'conic-gradient(#4285F4 0deg 60deg, #EA4335 60deg 120deg, #FBBC05 120deg 180deg, #34A853 180deg 240deg, #7C3AED 240deg 300deg, #06B6D4 300deg 360deg)',
                      transform: `rotate(${wheelRotation}deg)`,
                      transitionDuration: '2100ms',
                    }}
                  />
                  <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[5px] border-r-[5px] border-t-[7px] border-l-transparent border-r-transparent border-t-[#121417]" />
                </div>
                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center gap-1.5">
                    <Disc3 className="w-3.5 h-3.5 text-[#4285F4]" />
                    <h2 className="text-sm font-bold text-[#121417]">
                      Ruleta Cromática Diaria
                    </h2>
                  </div>
                  <p className="text-xs text-[#5A6270] leading-snug">
                    {wheelSpinning
                      ? 'Girando ruleta de premios...'
                      : wheelResult
                      ? `Ganaste hoy: ${wheelResult}`
                      : canSpinWheel
                      ? '1 giro gratis hoy · Puntos, Escudos, Bombas o XP.'
                      : 'Giro diario usado · Vuelve mañana o reinicia en Admin.'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={!canSpinWheel || wheelSpinning}
                onClick={handleSpinWheel}
                className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  canSpinWheel && !wheelSpinning
                    ? 'bg-[#121417] hover:bg-[#2A2F38] text-white cursor-pointer'
                    : 'bg-[#F5F6F8] text-[#9AA0A6] cursor-not-allowed'
                }`}
              >
                {wheelSpinning
                  ? 'Girando...'
                  : canSpinWheel
                  ? 'Girar Ruleta'
                  : 'Listo hoy'}
              </button>
            </div>
          )}

          {/* Daily Scratch-Off Card ("Rasca y Gana Cromático") */}
          {onScratchCard && (
            <div className="bg-white border border-[#E2E5EA] rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <Ticket className="w-4 h-4 text-[#D97706]" />
                  <h2 className="text-sm font-bold text-[#121417]">
                    Rasca y Gana Cromático
                  </h2>
                </div>
                {canScratchCard ? (
                  <button
                    type="button"
                    onClick={handleScratchAll}
                    className="px-2.5 py-1 text-[11px] font-semibold text-[#121417] bg-[#F5F6F8] hover:bg-[#EAECEF] border border-[#E2E5EA] rounded-md cursor-pointer"
                  >
                    Rascar todo
                  </button>
                ) : (
                  <span className="text-[11px] font-semibold text-[#5A6270]">
                    Usado hoy
                  </span>
                )}
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                {[
                  { label: '#4285F4', swatch: '#4285F4', sym: '★' },
                  { label: '#EA4335', swatch: '#EA4335', sym: '◆' },
                  { label: '#34A853', swatch: '#34A853', sym: '●' },
                ].map((slot, i) => {
                  const idx = i as 0 | 1 | 2;
                  const revealed = !canScratchCard || scratchPanels[idx];
                  return (
                    <button
                      key={slot.label}
                      type="button"
                      disabled={!canScratchCard || revealed}
                      onClick={() => handleScratchSlot(idx)}
                      className={`h-14 rounded-lg border text-xs font-bold transition-all flex items-center justify-center ${
                        revealed
                          ? 'border-black/15 text-white cursor-default'
                          : 'bg-[#E5E7EB] hover:bg-[#D1D5DB] border-[#CBD2DC] text-[#374151] cursor-pointer active:scale-95'
                      }`}
                      style={
                        revealed ? { backgroundColor: slot.swatch } : undefined
                      }
                    >
                      {revealed ? slot.sym : 'RASCAR'}
                    </button>
                  );
                })}
              </div>

              <p className="text-xs text-[#5A6270] leading-snug">
                {scratchResult
                  ? `¡Premio desbloqueado hoy: ${scratchResult}!`
                  : canScratchCard
                  ? 'Rasca los 3 paneles de color para ganar puntos, escudos, pistas o XP.'
                  : 'Ya cobraste tu Rasca y Gana hoy · Vuelve mañana o reinicia en Admin.'}
              </p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
