import {
  AlertTriangle,
  ArrowLeftRight,
  ArrowRight,
  Ban,
  Bomb,
  Check,
  Clock,
  Copy,
  Crosshair,
  Crown,
  Eye,
  EyeOff,
  Flame,
  Flag,
  Heart,
  Infinity as InfinityIcon,
  Layers,
  Lightbulb,
  Magnet,
  Palette,
  Pause,
  Play,
  Radar,
  RefreshCw,
  Shield,
  ShieldCheck,
  Shuffle,
  Sliders,
  Snowflake,
  Sparkles,
  Sun,
  Thermometer,
  TrendingUp,
  Trophy,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { formatDuration } from '../utils/duration';
import { CelebrationBurst } from './CelebrationBurst';
import {
  playAutoNextTickSound,
  playGoldenRoundSound,
  playNearMissSound,
  playSpeedBonusSound,
  playStreakMilestoneSound,
} from '../utils/sound';
import type {
  ActiveBanStatus,
  ActiveWarningStatus,
  AdminModifiers,
  ArenaThemeId,
  ColorSpecimen,
  Difficulty,
  GameMode,
  HSL,
  MatchType,
  RGB,
  RoundConfig,
  RoundResult,
} from '../types/game';
import {
  calculateColorAccuracy,
  deltaE,
  formatColorCode,
  getContrastInk,
  getContrastRatio,
  getSpanishColorName,
  getWcagBadge,
  hslToRgb,
  rgbToHex,
  rgbToHsl,
} from '../utils/colorEngine';

const AUTO_NEXT_STORAGE_KEY = 'croma_auto_next_v1';
const AUTO_NEXT_DELAY_MS = 1650;

function getColorFunFact(rgb: RGB, hsl: HSL): string {
  const { h, s, l } = hsl;
  const ink = getContrastInk(rgb);
  const contrastNote =
    ink === '#FFFFFF'
      ? 'contrasta mejor con texto blanco'
      : 'contrasta mejor con texto oscuro';

  if (s <= 14) {
    if (l >= 85) return `Neutro luminoso · ${contrastNote}`;
    if (l <= 20) return `Sombra profunda y elegante · ${contrastNote}`;
    return `Gris equilibrado de baja saturación · ${contrastNote}`;
  }

  let family = 'Tono vibrante';
  if (h < 22 || h >= 340) family = 'Rojo cálido de alta energía';
  else if (h < 48) family = 'Ámbar acogedor que atrae la mirada';
  else if (h < 70) family = 'Amarillo luminoso lleno de optimismo';
  else if (h < 155) family = 'Verde fresco que transmite calma';
  else if (h < 200) family = 'Cian cristalino de aire invernal';
  else if (h < 255) family = 'Azul sereno de gran claridad';
  else if (h < 295) family = 'Violeta creativo y sofisticado';
  else family = 'Magenta expresivo de alto impacto';

  const satTone =
    l >= 78 && s <= 65
      ? 'pastel suave'
      : s >= 78 && l >= 35 && l <= 68
      ? 'muy saturado'
      : l <= 28
      ? 'oscuro e intenso'
      : '';

  return satTone
    ? `${family} (${satTone}) · ${contrastNote}`
    : `${family} · ${contrastNote}`;
}

function getPraiseCallout(
  result: RoundResult,
  streak: number,
  mode: GameMode,
  isNewBestStreak: boolean
): { label: string; intensity: 'normal' | 'super' | 'legendary' } {
  const accuracy = result.accuracyPercent ?? 0;
  if (result.goldenRound && result.doubleBetUsed) {
    return { label: '¡Botín Dorado ×4!', intensity: 'legendary' };
  }
  if (streak >= 15) {
    return { label: '¡Leyenda navideña!', intensity: 'legendary' };
  }
  if (streak === 10 || isNewBestStreak && streak >= 6) {
    return { label: '¡Récord de racha!', intensity: 'legendary' };
  }
  if (result.goldenRound) {
    return { label: '¡Ronda Dorada ×2!', intensity: 'legendary' };
  }
  if (mode === 'mixer' && accuracy >= 96) {
    return { label: '¡Mezcla maestra!', intensity: 'legendary' };
  }
  if (result.doubleBetUsed) {
    return { label: '¡Apuesta ganadora ×2!', intensity: 'super' };
  }
  if (result.feverActive && streak >= 5) {
    return { label: '¡Fiebre cromática ×1.5!', intensity: 'super' };
  }
  if ((result.speedBonus ?? 0) >= 100) {
    return { label: '¡Reflejo relámpago!', intensity: 'super' };
  }
  if (mode === 'mixer' && accuracy >= 90) {
    return { label: '¡Ojo clínico!', intensity: 'super' };
  }
  const rotating = [
    '¡Ojo de lince!',
    '¡Exacto!',
    '¡Clavado!',
    '¡Qué pulso!',
    '¡Brillante!',
    '¡Imparable!',
  ];
  return {
    label: rotating[(result.roundNumber + streak) % rotating.length],
    intensity: streak >= 3 ? 'super' : 'normal',
  };
}

function getMixerTempFeedback(
  accuracy: number,
  threshold: number
): { label: string; className: string } {
  const gap = threshold - accuracy;
  if (gap <= 6) {
    return {
      label: `¡Ardiendo! (a solo ${gap}%)`,
      className: 'bg-[#FFF7ED] text-[#C2410C] border border-[#FDBA74]',
    };
  }
  if (gap <= 14) {
    return {
      label: `Caliente (a ${gap}%)`,
      className: 'bg-[#FFFBEB] text-[#B45309] border border-[#FCD34D]',
    };
  }
  if (gap <= 24) {
    return {
      label: `Tibio (a ${gap}%)`,
      className: 'bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]',
    };
  }
  return {
    label: `Frío (a ${gap}%)`,
    className: 'bg-[#F1F5F9] text-[#475569] border border-[#CBD5E1]',
  };
}

interface GameArenaProps {
  mode: GameMode;
  difficulty: Difficulty;
  matchType: MatchType;
  roundNumber: number;
  totalRounds: number;
  lives: number;
  maxLives: number;
  score: number;
  streak: number;
  elapsedMs: number;
  blitzRemainingMs: number;
  historyCount?: number;
  correctCount?: number;
  freeSkipsLeft?: number;
  isDailyChallenge: boolean;
  hintPenalty: number;
  freeHints: number;
  eliminators: number;
  xpBoostCharges: number;
  pointBoostCharges: number;
  liveDeltaUnlocked: boolean;
  revealTargetNameInPlay: boolean;
  hueRadarActive?: boolean;
  arenaTheme?: ArenaThemeId;
  soundEnabled: boolean;
  adminModifiers: AdminModifiers;
  roundConfig: RoundConfig;
  lastResult: RoundResult | null;
  onToggleSound: () => void;
  onSelectOption: (
    specimen: ColorSpecimen,
    usedHint: boolean,
    meta?: { responseTimeMs: number; doubleBet: boolean }
  ) => void;
  onSubmitMixer: (
    guessRgb: RGB,
    accuracy: number,
    isSuccess: boolean,
    usedHint: boolean,
    meta?: { responseTimeMs: number; doubleBet: boolean }
  ) => void;
  onNextRound: () => void;
  onRerollRound?: () => void;
  onFinishEndlessMatch?: () => void;
  onUseHintSound: () => void;
  onUseEliminator: () => void;
  onOpenAdmin?: () => void;
  isPaused?: boolean;
  onTogglePause?: () => void;
  onRestartMatch?: () => void;
  onExitToMenu?: () => void;
  activeWarningStatus?: ActiveWarningStatus;
  activeBanStatus?: ActiveBanStatus;
  onOpenWarningDetails?: () => void;
}

export function GameArena({
  mode,
  difficulty,
  matchType,
  roundNumber,
  totalRounds,
  lives,
  maxLives,
  score,
  streak,
  elapsedMs,
  blitzRemainingMs,
  historyCount = 0,
  correctCount = 0,
  freeSkipsLeft = 0,
  isDailyChallenge,
  hintPenalty,
  freeHints,
  eliminators,
  xpBoostCharges,
  pointBoostCharges,
  liveDeltaUnlocked,
  revealTargetNameInPlay,
  hueRadarActive = false,
  arenaTheme = 'studio',
  soundEnabled,
  adminModifiers,
  roundConfig,
  lastResult,
  onToggleSound,
  onSelectOption,
  onSubmitMixer,
  onNextRound,
  onRerollRound,
  onFinishEndlessMatch,
  onUseHintSound,
  onUseEliminator,
  onOpenAdmin,
  isPaused = false,
  onTogglePause,
  onRestartMatch,
  onExitToMenu,
  activeWarningStatus,
  activeBanStatus,
  onOpenWarningDetails,
}: GameArenaProps) {
  const {
    target,
    options,
    activeFormat,
    hintText,
    harmony,
    contrast,
    gradient,
    temperature,
    sequence,
    inverse,
  } = roundConfig;
  const isAnswered = lastResult !== null;
  const isGoldenRound = roundNumber % 5 === 0 || adminModifiers.goldenFever;
  const isFeverActive = streak >= 5 || adminModifiers.feverAlwaysOn;
  const twoChoiceSurvivorId =
    options.find((opt) => !opt.isTarget)?.id ?? null;

  const [usedHint, setUsedHint] = useState(false);
  const [eliminatedIds, setEliminatedIds] = useState<string[]>([]);
  const [roundStartedAt, setRoundStartedAt] = useState<number>(() => Date.now());
  const [roundElapsedMs, setRoundElapsedMs] = useState(0);
  const [doubleBet, setDoubleBet] = useState(false);
  const [copiedAnswerHex, setCopiedAnswerHex] = useState(false);
  const [autoNextEnabled, setAutoNextEnabled] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(AUTO_NEXT_STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [autoNextPaused, setAutoNextPaused] = useState(false);
  const [bestSessionStreak, setBestSessionStreak] = useState(0);
  const [isNewBestStreak, setIsNewBestStreak] = useState(false);
  const lastSoundResultKeyRef = useRef<string | null>(null);

  // Memory mode reveal countdown
  const memoryRevealDurationMs =
    difficulty === 'easy' ? 3200 : difficulty === 'normal' ? 2500 : 1800;
  const [memoryTimeLeftMs, setMemoryTimeLeftMs] = useState(
    memoryRevealDurationMs
  );
  const [memoryPeekActive, setMemoryPeekActive] = useState(false);

  // Mixer state
  const [mixerSpace, setMixerSpace] = useState<'rgb' | 'hsl'>(
    activeFormat === 'hsl' ? 'hsl' : 'rgb'
  );
  const [mixerRgb, setMixerRgb] = useState<RGB>({ r: 128, g: 128, b: 128 });
  const [mixerHsl, setMixerHsl] = useState<HSL>({ h: 180, s: 50, l: 50 });

  // Reset per-round local state whenever target changes
  useEffect(() => {
    const autoDropped =
      adminModifiers.autoEliminateHalf && mode !== 'mixer'
        ? options
            .filter((o) => !o.isTarget)
            .slice(0, Math.max(1, Math.floor((options.length - 1) / 2)))
            .map((o) => o.id)
        : [];
    setUsedHint(adminModifiers.autoHintFree);
    setEliminatedIds(autoDropped);
    setRoundStartedAt(Date.now());
    setRoundElapsedMs(0);
    setDoubleBet(adminModifiers.autoDoubleBet);
    setCopiedAnswerHex(false);
    setAutoNextPaused(false);
    setIsNewBestStreak(false);
    setMemoryTimeLeftMs(memoryRevealDurationMs);
    setMemoryPeekActive(false);
    setMixerSpace(activeFormat === 'hsl' ? 'hsl' : 'rgb');
    setMixerRgb({ r: 128, g: 128, b: 128 });
    setMixerHsl({ h: 180, s: 50, l: 50 });
  }, [
    target.id,
    activeFormat,
    memoryRevealDurationMs,
    adminModifiers.autoHintFree,
    adminModifiers.autoDoubleBet,
    adminModifiers.autoEliminateHalf,
    mode,
    options,
  ]);

  const pauseStartedAtRef = useRef<number | null>(null);

  // Shift roundStartedAt forward by paused duration so Reflejo bonus stays fair
  useEffect(() => {
    if (isPaused) {
      if (pauseStartedAtRef.current === null) {
        pauseStartedAtRef.current = Date.now();
      }
    } else if (pauseStartedAtRef.current !== null) {
      const pausedMs = Date.now() - pauseStartedAtRef.current;
      pauseStartedAtRef.current = null;
      setRoundStartedAt((prev) => prev + pausedMs);
    }
  }, [isPaused]);

  useEffect(() => {
    if (isAnswered || isPaused) return;
    const id = window.setInterval(() => {
      setRoundElapsedMs(Date.now() - roundStartedAt);
    }, 200);
    return () => window.clearInterval(id);
  }, [isAnswered, isPaused, roundStartedAt]);

  useEffect(() => {
    if (adminModifiers.autoHintFree && !isAnswered) {
      setUsedHint(true);
    }
  }, [adminModifiers.autoHintFree, isAnswered]);

  // Memory reveal countdown tick
  useEffect(() => {
    if (
      mode !== 'memory' ||
      isAnswered ||
      isPaused ||
      adminModifiers.alwaysShowMemory ||
      memoryTimeLeftMs <= 0
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setMemoryTimeLeftMs((prev) => Math.max(0, prev - 50));
    }, 50);
    return () => window.clearInterval(timer);
  }, [mode, isAnswered, isPaused, adminModifiers.alwaysShowMemory, memoryTimeLeftMs]);

  const currentGuessRgb = mixerSpace === 'rgb' ? mixerRgb : hslToRgb(mixerHsl);
  const currentGuessHsl = mixerSpace === 'rgb' ? rgbToHsl(mixerRgb) : mixerHsl;
  const currentGuessHex = rgbToHex(currentGuessRgb);

  const baseMixerThreshold =
    difficulty === 'easy' ? 75 : difficulty === 'normal' ? 84 : 91;
  const mixerThreshold = adminModifiers.mixerEasyTolerance
    ? Math.max(55, baseMixerThreshold - 15)
    : baseMixerThreshold;

  const isMatchEndingOnThisRound =
    ((matchType === 'rounds10' || matchType === 'marathon') &&
      roundNumber >= totalRounds) ||
    ((matchType === 'survival' || matchType === 'sudden') && lives <= 0) ||
    ((matchType === 'blitz' || matchType === 'lightning') &&
      blitzRemainingMs <= 0);

  // Track best streak in the active session
  useEffect(() => {
    if (streak > bestSessionStreak) {
      if (bestSessionStreak >= 2) {
        setIsNewBestStreak(true);
      }
      setBestSessionStreak(streak);
    }
  }, [streak, bestSessionStreak]);

  // Trigger extra celebratory or near-miss audio cues once per round result
  useEffect(() => {
    if (!lastResult) return;
    const key = `${lastResult.roundNumber}-${target.id}-${lastResult.isCorrect}`;
    if (lastSoundResultKeyRef.current === key) return;
    lastSoundResultKeyRef.current = key;

    if (!soundEnabled) return;
    if (lastResult.isCorrect) {
      const isMilestone =
        streak === 3 ||
        streak === 5 ||
        streak === 10 ||
        streak === 15 ||
        (streak > 15 && streak % 5 === 0);
      if (lastResult.goldenRound) {
        playGoldenRoundSound();
      } else if (isMilestone) {
        playStreakMilestoneSound(streak);
      } else if ((lastResult.speedBonus ?? 0) >= 100) {
        playSpeedBonusSound();
      }
    } else if (mode === 'mixer') {
      const acc = lastResult.accuracyPercent ?? 0;
      if (acc >= mixerThreshold - 14) {
        playNearMissSound();
      }
    }
  }, [lastResult, soundEnabled, streak, target.id, mode, mixerThreshold]);

  // Persist Auto-Next preference
  const handleToggleAutoNext = () => {
    setAutoNextEnabled((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(AUTO_NEXT_STORAGE_KEY, next ? '1' : '0');
      } catch {
        // Ignore storage restrictions
      }
      if (next) {
        setAutoNextPaused(false);
      }
      return next;
    });
  };

  // Auto-advance after correct answers when Auto-Next is ON
  useEffect(() => {
    if (
      !autoNextEnabled ||
      autoNextPaused ||
      !isAnswered ||
      !lastResult?.isCorrect ||
      isMatchEndingOnThisRound ||
      activeBanStatus?.banned ||
      isPaused
    ) {
      return;
    }
    const timer = window.setTimeout(() => {
      if (soundEnabled) {
        playAutoNextTickSound();
      }
      onNextRound();
    }, AUTO_NEXT_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [
    autoNextEnabled,
    autoNextPaused,
    isAnswered,
    lastResult,
    isMatchEndingOnThisRound,
    activeBanStatus?.banned,
    isPaused,
    soundEnabled,
    onNextRound,
  ]);

  const praiseMeta =
    lastResult && lastResult.isCorrect
      ? getPraiseCallout(lastResult, streak, mode, isNewBestStreak)
      : null;
  const targetFunFact = isAnswered
    ? getColorFunFact(target.rgb, target.hsl)
    : '';
  const shouldAutoAdvanceNow =
    autoNextEnabled &&
    !autoNextPaused &&
    isAnswered &&
    Boolean(lastResult?.isCorrect) &&
    !isMatchEndingOnThisRound &&
    !activeBanStatus?.banned &&
    !isPaused;
  const resultAnimKey = lastResult
    ? `${lastResult.roundNumber}-${target.id}-${lastResult.isCorrect ? 'ok' : 'err'}`
    : 'none';

  const isMemoryVisible =
    isAnswered ||
    adminModifiers.alwaysShowMemory ||
    memoryTimeLeftMs > 0 ||
    memoryPeekActive;

  const handleUseHint = () => {
    if (usedHint || isAnswered) return;
    setUsedHint(true);
    onUseHintSound();

    if (mode === 'memory' && memoryTimeLeftMs <= 0) {
      setMemoryPeekActive(true);
      window.setTimeout(() => {
        setMemoryPeekActive(false);
      }, 1300);
    }

    if (mode !== 'mixer') {
      const distractors = options.filter(
        (o) => !o.isTarget && !eliminatedIds.includes(o.id)
      );
      const removeCount = Math.max(1, Math.floor(distractors.length / 2));
      const shuffled = [...distractors].sort(() => Math.random() - 0.5);
      setEliminatedIds((prev) => [
        ...prev,
        ...shuffled.slice(0, removeCount).map((d) => d.id),
      ]);
    }
  };

  const remainingDistractors = options.filter(
    (o) =>
      !o.isTarget &&
      !eliminatedIds.includes(o.id) &&
      !(adminModifiers.twoChoicesOnly && o.id !== twoChoiceSurvivorId)
  );
  const canUseEliminator =
    mode !== 'mixer' &&
    !isAnswered &&
    remainingDistractors.length > 0 &&
    (adminModifiers.infiniteAmmo || eliminators > 0);

  const handleTriggerEliminator = () => {
    if (!canUseEliminator) return;
    const removeCount = Math.max(1, Math.ceil(remainingDistractors.length / 2));
    const shuffled = [...remainingDistractors].sort(() => Math.random() - 0.5);
    setEliminatedIds((prev) => [
      ...prev,
      ...shuffled.slice(0, removeCount).map((d) => d.id),
    ]);
    onUseHintSound();
    onUseEliminator();
  };

  const submitOption = (opt: ColorSpecimen) => {
    onSelectOption(opt, usedHint, {
      responseTimeMs: Date.now() - roundStartedAt,
      doubleBet: doubleBet || adminModifiers.autoDoubleBet,
    });
  };

  const handleMixerCheck = () => {
    if (isAnswered) return;
    const accuracy = calculateColorAccuracy(target.rgb, currentGuessRgb);
    const isSuccess = accuracy >= mixerThreshold;
    onSubmitMixer(currentGuessRgb, accuracy, isSuccess, usedHint, {
      responseTimeMs: Date.now() - roundStartedAt,
      doubleBet: doubleBet || adminModifiers.autoDoubleBet,
    });
  };

  const canReroll =
    !isAnswered &&
    Boolean(onRerollRound) &&
    (freeSkipsLeft > 0 ||
      adminModifiers.infiniteAmmo ||
      adminModifiers.unlimitedSkips);

  // Keyboard shortcuts: 1-9 for options, H for hint, B for 50/50, R for reroll, M for mute, P for pause, Enter/Space for next
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (activeBanStatus?.banned) return;
      if (e.target instanceof HTMLInputElement && e.target.type !== 'range') {
        return;
      }

      if (e.key.toLowerCase() === 'p' && onTogglePause) {
        e.preventDefault();
        onTogglePause();
        return;
      }

      if (e.key === 'Escape' && isPaused && onTogglePause) {
        e.preventDefault();
        onTogglePause();
        return;
      }

      if (isPaused) {
        return;
      }

      if (e.key.toLowerCase() === 'm') {
        e.preventDefault();
        onToggleSound();
        return;
      }

      if (e.key.toLowerCase() === 'h' && !isAnswered && !usedHint) {
        e.preventDefault();
        handleUseHint();
        return;
      }

      if (e.key.toLowerCase() === 'b' && canUseEliminator) {
        e.preventDefault();
        handleTriggerEliminator();
        return;
      }

      if (e.key.toLowerCase() === 'r' && canReroll && onRerollRound) {
        e.preventDefault();
        onRerollRound();
        return;
      }

      if (isAnswered && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        onNextRound();
        return;
      }

      if (!isAnswered && mode !== 'mixer') {
        const num = Number.parseInt(e.key, 10);
        if (num >= 1 && num <= options.length) {
          const opt = options[num - 1];
          const hiddenByTwoChoice =
            adminModifiers.twoChoicesOnly &&
            opt &&
            !opt.isTarget &&
            opt.id !== twoChoiceSurvivorId;
          if (opt && !eliminatedIds.includes(opt.id) && !hiddenByTwoChoice) {
            e.preventDefault();
            submitOption(opt);
          }
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const formatLabel =
    activeFormat === 'hex'
      ? 'Código HEX'
      : activeFormat === 'rgb'
      ? 'Valores RGB'
      : 'Valores HSL';

  const modeTitle =
    mode === 'classic'
      ? 'Código a color'
      : mode === 'reverse'
      ? 'Color a código'
      : mode === 'harmony'
      ? 'Armonía'
      : mode === 'memory'
      ? 'Memoria Visual'
      : mode === 'contrast'
      ? 'Contraste WCAG'
      : mode === 'gradient'
      ? 'Gradiente'
      : mode === 'temperature'
      ? 'Temperatura'
      : mode === 'sequence'
      ? 'Secuencia de Matiz'
      : mode === 'inverse'
      ? 'Negativo RGB'
      : 'Mezcla Lab';

  const gridColsClass =
    options.length === 3
      ? 'grid-cols-1 sm:grid-cols-3'
      : options.length === 6
      ? 'grid-cols-2 sm:grid-cols-3'
      : 'grid-cols-3';

  const hasAnyModifier =
    adminModifiers.infiniteAmmo ||
    adminModifiers.godMode ||
    adminModifiers.espTargetHighlight ||
    adminModifiers.infiniteXp ||
    adminModifiers.freezeTimer ||
    adminModifiers.alwaysShowMemory ||
    adminModifiers.goldenFever ||
    adminModifiers.doubleStreakBonus ||
    adminModifiers.twoChoicesOnly ||
    adminModifiers.autoMagnetBonus ||
    adminModifiers.autoHintFree ||
    adminModifiers.tripleStreakStep ||
    adminModifiers.feverAlwaysOn ||
    adminModifiers.autoDoubleBet ||
    adminModifiers.xrayDeltaMeter ||
    adminModifiers.instantSpeedBonus ||
    adminModifiers.autoEliminateHalf ||
    adminModifiers.jackpotRounds ||
    adminModifiers.autoShieldFree ||
    adminModifiers.unlimitedSkips ||
    adminModifiers.mixerEasyTolerance ||
    adminModifiers.megaJackpot ||
    adminModifiers.zeroPenalty ||
    adminModifiers.ultraXp10 ||
    adminModifiers.scoreMultiplier > 1;

  const blitzSecondsLeft = Math.max(0, Math.ceil(blitzRemainingMs / 1000));
  const matchAccuracy =
    historyCount > 0 ? Math.round((correctCount / historyCount) * 100) : 100;
  const feverProgressCount = Math.min(5, streak);
  const isDarkTheme =
    arenaTheme === 'nocturne' ||
    arenaTheme === 'cyber' ||
    arenaTheme === 'aurora';

  const themeFrameClass =
    arenaTheme === 'christmas'
      ? 'bg-white border-2 border-[#0F5132]/30 rounded-2xl p-5 sm:p-7 shadow-[0_14px_38px_rgba(11,59,46,0.08)]'
      : arenaTheme === 'aurora'
      ? 'bg-[#071A24] text-white border-2 border-[#2DD4BF]/50 rounded-2xl p-5 sm:p-7 shadow-lg'
      : arenaTheme === 'gingerbread'
      ? 'bg-[#FDF6EC] border-2 border-[#B45309]/35 rounded-2xl p-5 sm:p-7 shadow-sm'
      : arenaTheme === 'nocturne'
      ? 'bg-[#111827] text-white border border-[#1F2937] rounded-2xl p-5 sm:p-7 shadow-lg'
      : arenaTheme === 'cyber'
      ? 'bg-[#090D16] text-white border-2 border-[#22D3EE]/50 rounded-2xl p-5 sm:p-7 shadow-lg'
      : arenaTheme === 'gold'
      ? 'bg-[#FFFBEB] border border-[#FCD34D] rounded-2xl p-5 sm:p-7 shadow-sm'
      : arenaTheme === 'prism'
      ? 'bg-white border-2 border-[#BFDBFE] rounded-2xl p-5 sm:p-7 shadow-sm'
      : arenaTheme === 'emerald'
      ? 'bg-[#ECFDF5] border border-[#6EE7B7] rounded-2xl p-5 sm:p-7 shadow-sm'
      : arenaTheme === 'sunset'
      ? 'bg-[#FFF7ED] border border-[#FDBA74] rounded-2xl p-5 sm:p-7 shadow-sm'
      : arenaTheme === 'crimson'
      ? 'bg-[#FFF1F2] border border-[#FDA4AF] rounded-2xl p-5 sm:p-7 shadow-sm'
      : '';

  const renderSwatchOptionsGrid = () => (
    <div className={`grid ${gridColsClass} gap-4`}>
      {options.map((opt, idx) => {
        const isEliminated =
          eliminatedIds.includes(opt.id) ||
          (adminModifiers.twoChoicesOnly &&
            !opt.isTarget &&
            opt.id !== twoChoiceSurvivorId);
        const isSelected = lastResult?.selected?.id === opt.id;
        const isTargetCard = opt.isTarget;
        const ink = getContrastInk(opt.rgb);

        let ringClass = 'border border-black/10 hover:scale-[1.015]';
        if (isAnswered) {
          if (isTargetCard) {
            ringClass =
              'ring-3 ring-[#121417] ring-offset-2 ring-offset-[#F5F6F8] border border-black/15';
          } else if (isSelected && !isTargetCard) {
            ringClass =
              'ring-2 ring-[#DC2626] ring-offset-2 ring-offset-[#F5F6F8] opacity-85';
          } else {
            ringClass = 'opacity-45 border border-black/10';
          }
        } else if (isEliminated) {
          ringClass = 'opacity-20 pointer-events-none border border-black/10';
        } else if (adminModifiers.espTargetHighlight && isTargetCard) {
          ringClass =
            'ring-3 ring-[#FBBC05] ring-offset-2 ring-offset-[#F5F6F8] border border-black/20';
        }

        return (
          <button
            key={opt.id}
            type="button"
            disabled={isAnswered || isEliminated}
            onClick={() => submitOption(opt)}
            className={`relative min-h-[124px] sm:min-h-[148px] rounded-xl p-4 flex flex-col justify-between text-left transition-all duration-150 cursor-pointer disabled:cursor-default focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#121417] ${ringClass}`}
            style={{ backgroundColor: opt.hex, color: ink }}
            aria-label={`Opción ${idx + 1}: ${opt.name}`}
          >
            <div className="flex items-center justify-between w-full">
              <span className="font-mono text-xs font-semibold tabular-nums opacity-85">
                {idx + 1}
              </span>
              {!isAnswered &&
                adminModifiers.espTargetHighlight &&
                isTargetCard && (
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#121417] text-[#FBBC05] text-[10px] font-mono font-bold">
                    <Crosshair className="w-3 h-3" />
                    <span>ESP</span>
                  </span>
                )}
              {isAnswered && isTargetCard && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold">
                  <Check className="w-3.5 h-3.5" />
                  <span>Objetivo</span>
                </span>
              )}
              {isAnswered && isSelected && !isTargetCard && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold">
                  <X className="w-3.5 h-3.5" />
                  <span>Tu elección</span>
                </span>
              )}
              {!isAnswered && isEliminated && (
                <span className="text-xs font-medium">Descartado</span>
              )}
            </div>

            {!isAnswered && adminModifiers.xrayDeltaMeter && !isEliminated && (
              <p className="font-mono text-[11px] font-bold opacity-90 tabular-nums">
                {calculateColorAccuracy(target.rgb, opt.rgb)}% sim · ΔE{' '}
                {deltaE(target.rgb, opt.rgb).toFixed(1)}
              </p>
            )}

            {isAnswered && (
              <div>
                <p className="text-sm font-semibold leading-tight">{opt.name}</p>
                <p className="font-mono text-xs opacity-90 tabular-nums mt-0.5">
                  {opt.formattedCode}
                </p>
              </div>
            )}
          </button>
        );
      })}
    </div>
  );

  const auraClass =
    isAnswered && lastResult && !lastResult.isCorrect
      ? 'animate-answer-shake'
      : isFeverActive
      ? 'animate-fever-border'
      : isGoldenRound
      ? 'animate-golden-border'
      : '';

  return (
    <main className="max-w-[1000px] mx-auto px-4 sm:px-6 py-6 sm:py-8">
      {isPaused && onTogglePause && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pause-modal-title"
          className="fixed inset-0 z-[58] flex items-center justify-center bg-[#0B1220]/70 backdrop-blur-md p-4"
        >
          <div className="w-full max-w-[400px] bg-white border-2 border-[#0F5132]/25 rounded-2xl shadow-2xl overflow-hidden text-center">
            <div className="h-1.5 w-full holiday-stripe" aria-hidden="true" />
            <div className="p-6 sm:p-7 space-y-5">
              <div className="mx-auto w-14 h-14 rounded-2xl bg-[#F5F6F8] border border-[#E2E5EA] flex items-center justify-center text-[#121417]">
                <Pause className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <p className="text-xs font-semibold text-[#5A6270]">
                  {modeTitle} · Ronda {String(roundNumber).padStart(2, '0')}
                </p>
                <h2
                  id="pause-modal-title"
                  className="text-2xl font-bold text-[#121417]"
                >
                  Partida en pausa
                </h2>
              </div>

              <div className="grid grid-cols-3 gap-2 text-xs bg-[#F5F6F8] border border-[#E2E5EA] rounded-xl p-3 tabular-nums">
                <div>
                  <p className="text-[#5A6270]">Puntos</p>
                  <p className="font-mono font-bold text-[#121417] text-sm">
                    {score}
                  </p>
                </div>
                <div>
                  <p className="text-[#5A6270]">Racha</p>
                  <p className="font-mono font-bold text-[#121417] text-sm">
                    {streak}
                  </p>
                </div>
                <div>
                  <p className="text-[#5A6270]">Tiempo</p>
                  <p className="font-mono font-bold text-[#121417] text-sm">
                    {matchType === 'blitz' || matchType === 'lightning'
                      ? `${blitzSecondsLeft}s`
                      : formatDuration(elapsedMs)}
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={onTogglePause}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 text-sm font-bold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-xl transition-colors cursor-pointer"
                >
                  <Play className="w-4 h-4" />
                  <span>Reanudar partida (P)</span>
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={onToggleSound}
                    className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 text-xs font-semibold text-[#121417] bg-[#F5F6F8] hover:bg-[#EAECEF] border border-[#E2E5EA] rounded-xl transition-colors cursor-pointer"
                  >
                    {soundEnabled ? (
                      <Volume2 className="w-3.5 h-3.5" />
                    ) : (
                      <VolumeX className="w-3.5 h-3.5 text-[#6B7280]" />
                    )}
                    <span>{soundEnabled ? 'Sonido ON' : 'Silencio'}</span>
                  </button>
                  {onRestartMatch && (
                    <button
                      type="button"
                      onClick={() => {
                        onTogglePause();
                        onRestartMatch();
                      }}
                      className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 text-xs font-semibold text-[#121417] bg-[#F5F6F8] hover:bg-[#EAECEF] border border-[#E2E5EA] rounded-xl transition-colors cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Reiniciar</span>
                    </button>
                  )}
                </div>
                {onExitToMenu && (
                  <button
                    type="button"
                    onClick={() => {
                      onTogglePause();
                      onExitToMenu();
                    }}
                    className="w-full py-2 px-3 text-xs font-semibold text-[#B91C1C] hover:bg-[#FEF2F2] rounded-xl transition-colors cursor-pointer"
                  >
                    Salir al menú principal
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
      {isAnswered && lastResult?.isCorrect && praiseMeta && (
        <CelebrationBurst
          burstKey={resultAnimKey}
          targetHex={target.hex}
          pointsEarned={lastResult.pointsEarned}
          callout={praiseMeta.label}
          intensity={praiseMeta.intensity}
        />
      )}
      <div
        key={
          isAnswered && lastResult && !lastResult.isCorrect
            ? `shake-${resultAnimKey}`
            : 'arena-frame'
        }
        className={`${themeFrameClass || 'rounded-2xl'} ${auraClass} transition-shadow duration-300`}
      >
      {arenaTheme === 'christmas' && (
        <div className="mb-5 space-y-2">
          <div className="h-2 w-full rounded-full holiday-stripe" aria-hidden="true" />
          <div className="flex items-center justify-between text-[11px] font-semibold text-[#0F5132]">
            <span>Arena Edición Navidad · croma.uy</span>
            <span className="text-[#B91C1C]">Felices fiestas</span>
          </div>
        </div>
      )}
      {arenaTheme === 'prism' && (
        <div className="h-1.5 w-full rounded-full mb-5 bg-gradient-to-r from-[#4285F4] via-[#EA4335] via-[#FBBC05] to-[#34A853]" />
      )}
      {activeBanStatus?.banned && (
        <div
          role="alert"
          className="mb-5 bg-[#FEF2F2] border-2 border-[#DC2626] rounded-xl px-4 py-3.5 flex flex-wrap items-center justify-between gap-3 text-[#991B1B] shadow-sm"
        >
          <div className="flex items-start gap-2.5 min-w-0">
            <Ban className="w-5 h-5 text-[#DC2626] shrink-0 mt-0.5" />
            <div className="space-y-0.5 min-w-0">
              <p className="text-sm font-bold text-[#991B1B]">
                Tu cuenta está moderada
              </p>
              <p className="text-xs text-[#B91C1C]">
                Baneo activo (AddBan): {activeBanStatus.reason}
              </p>
            </div>
          </div>
          <span className="text-[11px] font-bold uppercase tracking-wide px-2.5 py-1 rounded bg-[#DC2626] text-white shrink-0">
            Partida pausada
          </span>
        </div>
      )}
      {!activeBanStatus?.banned && activeWarningStatus?.warned && (
        <div
          role="alert"
          className="mb-5 bg-[#FFFBEB] border-2 border-[#F59E0B] rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-[#78350F] shadow-sm"
        >
          <div className="flex items-start gap-2.5 min-w-0 flex-1">
            <AlertTriangle className="w-5 h-5 text-[#D97706] shrink-0 mt-0.5" />
            <div className="space-y-0.5 min-w-0">
              <p className="text-sm font-bold text-[#92400E]">
                Tu cuenta está moderada · Advertencia #
                {activeWarningStatus.warningCount}
              </p>
              <p className="text-xs text-[#78350F] break-words">
                {activeWarningStatus.message}
              </p>
            </div>
          </div>
          {onOpenWarningDetails && (
            <button
              type="button"
              onClick={onOpenWarningDetails}
              className="px-3 py-1.5 text-xs font-semibold text-[#92400E] bg-[#FEF3C7] hover:bg-[#FDE68A] border border-[#F59E0B]/40 rounded-lg transition-colors shrink-0 cursor-pointer"
            >
              Ver detalle
            </button>
          )}
        </div>
      )}
      {hasAnyModifier && (
        <div className="mb-5 bg-[#121417] text-white rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 font-bold text-[#FBBC05]">
              <Zap className="w-3.5 h-3.5" />
              <span>Rivals Admin activo:</span>
            </span>
            {adminModifiers.infiniteAmmo && (
              <span className="inline-flex items-center gap-1 font-mono font-semibold text-[#93C5FD]">
                <InfinityIcon className="w-3.5 h-3.5" />
                <span>Infinite Ammo</span>
              </span>
            )}
            {adminModifiers.godMode && (
              <span className="inline-flex items-center gap-1 font-mono font-semibold text-[#6EE7B7]">
                <Shield className="w-3.5 h-3.5" />
                <span>God Mode</span>
              </span>
            )}
            {adminModifiers.espTargetHighlight && (
              <span className="inline-flex items-center gap-1 font-mono font-semibold text-[#FDE68A]">
                <Crosshair className="w-3.5 h-3.5" />
                <span>ESP</span>
              </span>
            )}
            {adminModifiers.infiniteXp && (
              <span className="inline-flex items-center gap-1 font-mono font-semibold text-[#D8B4FE]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>XP ×5</span>
              </span>
            )}
            {adminModifiers.freezeTimer && (
              <span className="inline-flex items-center gap-1 font-mono font-semibold text-[#67E8F9]">
                <Snowflake className="w-3.5 h-3.5" />
                <span>Freeze</span>
              </span>
            )}
            {adminModifiers.alwaysShowMemory && (
              <span className="inline-flex items-center gap-1 font-mono font-semibold text-[#FCA5A5]">
                <Eye className="w-3.5 h-3.5" />
                <span>Visión ∞</span>
              </span>
            )}
            {adminModifiers.goldenFever && (
              <span className="inline-flex items-center gap-1 font-mono font-semibold text-[#FCD34D]">
                <Crown className="w-3.5 h-3.5" />
                <span>Dorada ∞</span>
              </span>
            )}
            {adminModifiers.doubleStreakBonus && (
              <span className="inline-flex items-center gap-1 font-mono font-semibold text-[#FDBA74]">
                <Flame className="w-3.5 h-3.5" />
                <span>Racha ×2</span>
              </span>
            )}
            {adminModifiers.twoChoicesOnly && (
              <span className="inline-flex items-center gap-1 font-mono font-semibold text-[#A5B4FC]">
                <ArrowLeftRight className="w-3.5 h-3.5" />
                <span>Solo 2</span>
              </span>
            )}
            {adminModifiers.autoMagnetBonus && (
              <span className="inline-flex items-center gap-1 font-mono font-semibold text-[#6EE7B7]">
                <Magnet className="w-3.5 h-3.5" />
                <span>Imán ×1.5</span>
              </span>
            )}
            {adminModifiers.autoHintFree && (
              <span className="inline-flex items-center gap-1 font-mono font-semibold text-[#FDE68A]">
                <Lightbulb className="w-3.5 h-3.5" />
                <span>Auto-Pista</span>
              </span>
            )}
            {adminModifiers.tripleStreakStep && (
              <span className="inline-flex items-center gap-1 font-mono font-semibold text-[#FDA4AF]">
                <Flame className="w-3.5 h-3.5" />
                <span>Racha +3</span>
              </span>
            )}
            {adminModifiers.feverAlwaysOn && (
              <span className="inline-flex items-center gap-1 font-mono font-semibold text-[#FB923C]">
                <Flame className="w-3.5 h-3.5" />
                <span>Fiebre ∞</span>
              </span>
            )}
            {adminModifiers.autoDoubleBet && (
              <span className="inline-flex items-center gap-1 font-mono font-semibold text-[#34D399]">
                <Zap className="w-3.5 h-3.5" />
                <span>Apuesta ×2</span>
              </span>
            )}
            {adminModifiers.xrayDeltaMeter && (
              <span className="inline-flex items-center gap-1 font-mono font-semibold text-[#93C5FD]">
                <Radar className="w-3.5 h-3.5" />
                <span>Rayos X ΔE</span>
              </span>
            )}
            {adminModifiers.instantSpeedBonus && (
              <span className="inline-flex items-center gap-1 font-mono font-semibold text-[#6EE7B7]">
                <Zap className="w-3.5 h-3.5" />
                <span>Reflejo +150</span>
              </span>
            )}
            {adminModifiers.autoEliminateHalf && (
              <span className="inline-flex items-center gap-1 font-mono font-semibold text-[#FCA5A5]">
                <Bomb className="w-3.5 h-3.5" />
                <span>Auto 50/50</span>
              </span>
            )}
            {adminModifiers.jackpotRounds && (
              <span className="inline-flex items-center gap-1 font-mono font-semibold text-[#FCD34D]">
                <Crown className="w-3.5 h-3.5" />
                <span>Jackpot +500</span>
              </span>
            )}
            {adminModifiers.autoShieldFree && (
              <span className="inline-flex items-center gap-1 font-mono font-semibold text-[#34D399]">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Escudo ∞</span>
              </span>
            )}
            {adminModifiers.unlimitedSkips && (
              <span className="inline-flex items-center gap-1 font-mono font-semibold text-[#38BDF8]">
                <Shuffle className="w-3.5 h-3.5" />
                <span>Cambios ∞</span>
              </span>
            )}
            {adminModifiers.mixerEasyTolerance && (
              <span className="inline-flex items-center gap-1 font-mono font-semibold text-[#C084FC]">
                <Sliders className="w-3.5 h-3.5" />
                <span>Mezcla -15%</span>
              </span>
            )}
            {adminModifiers.megaJackpot && (
              <span className="inline-flex items-center gap-1 font-mono font-semibold text-[#FDE047]">
                <Crown className="w-3.5 h-3.5" />
                <span>Mega +2500</span>
              </span>
            )}
            {adminModifiers.zeroPenalty && (
              <span className="inline-flex items-center gap-1 font-mono font-semibold text-[#6EE7B7]">
                <Shield className="w-3.5 h-3.5" />
                <span>Sin Penaliz.</span>
              </span>
            )}
            {adminModifiers.ultraXp10 && (
              <span className="inline-flex items-center gap-1 font-mono font-semibold text-[#F472B6]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>XP ×10</span>
              </span>
            )}
            {adminModifiers.scoreMultiplier > 1 && (
              <span className="font-mono font-bold text-white">
                ×{adminModifiers.scoreMultiplier} pts
              </span>
            )}
          </div>
          {onOpenAdmin && (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="text-xs font-medium text-[#D1D5DB] hover:text-white underline underline-offset-2 cursor-pointer"
            >
              Configurar
            </button>
          )}
        </div>
      )}

      {isDailyChallenge && (
        <div className="mb-4 px-4 py-2 rounded-lg bg-[#EFF6FF] border border-[#BFDBFE] text-xs font-semibold text-[#1D4ED8] flex items-center justify-between">
          <span>Reto Color del Día activo · +200 pts extra por acierto en ronda 1</span>
        </div>
      )}

      {isGoldenRound && (
        <div className="mb-4 px-4 py-2 rounded-lg bg-[#FFFBEB] border border-[#FCD34D] text-xs font-semibold text-[#B45309] flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5">
            <Crown className="w-3.5 h-3.5 text-[#D97706]" />
            <span>Ronda Dorada activa · Puntuación doble (×2) en esta ronda</span>
          </span>
          <span className="font-mono tabular-nums">×2 PTS</span>
        </div>
      )}

      {isFeverActive && (
        <div className="mb-4 px-4 py-2 rounded-lg bg-[#121417] text-white border border-[#FB923C]/50 text-xs font-semibold flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[#FDBA74]">
            <Flame className="w-3.5 h-3.5 text-[#F97316]" />
            <span>Modo Fiebre Cromática activo · +50% puntos extra por combo de racha</span>
          </span>
          <span className="font-mono text-[#FB923C] tabular-nums">COMBO ×1.5</span>
        </div>
      )}

      {/* Unobtrusive Studio HUD */}
      <div
        className={`flex flex-wrap items-center justify-between gap-4 ${
          matchType === 'rounds10' || matchType === 'marathon'
            ? 'pb-3 mb-2'
            : 'pb-5 mb-6 border-b'
        } ${
          isDarkTheme
            ? 'border-[#374151] text-[#D1D5DB]'
            : 'border-[#E2E5EA] text-[#5A6270]'
        }`}
      >
        <div className="flex flex-wrap items-center gap-3 text-sm tabular-nums">
          <span
            className={`font-semibold ${
              isDarkTheme ? 'text-white' : 'text-[#121417]'
            }`}
          >
            {modeTitle}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {matchType === 'rounds10' || matchType === 'marathon'
              ? `Ronda ${String(roundNumber).padStart(2, '0')} / ${totalRounds}`
              : `Ronda ${String(roundNumber).padStart(2, '0')}`}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Puntos:{' '}
            <strong
              key={`score-${score}`}
              className={`animate-streak-pop ${
                isDarkTheme ? 'text-white' : 'text-[#121417]'
              }`}
            >
              {score}
            </strong>
          </span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1">
            <Flame
              className={`w-3.5 h-3.5 ${
                isFeverActive
                  ? 'text-[#F97316] scale-110 transition-transform'
                  : 'text-[#EA4335]'
              }`}
            />
            <span>
              Racha:{' '}
              <strong
                key={`streak-${streak}`}
                className={`animate-streak-pop ${
                  isDarkTheme ? 'text-white' : 'text-[#121417]'
                }`}
              >
                {streak}
              </strong>
            </span>
          </span>
          {bestSessionStreak >= 3 && (
            <span
              className="hidden sm:inline-flex items-center gap-1 font-mono text-[11px] tabular-nums opacity-80"
              title="Tu mejor racha en esta sesión"
            >
              <Trophy className="w-3 h-3 text-[#D97706]" />
              <span>Máx {bestSessionStreak}</span>
            </span>
          )}
          {streak >= 10 && (
            <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold px-2 py-0.5 rounded-md bg-[#FEF3C7] border border-[#F59E0B] text-[#92400E] tabular-nums">
              <Crown className="w-3 h-3 text-[#D97706]" />
              <span>{streak >= 15 ? 'LEYENDA' : 'IMPARABLE'}</span>
            </span>
          )}
          <span
            className={`inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold px-2 py-0.5 rounded-md border tabular-nums ${
              isFeverActive
                ? 'bg-[#FFF7ED] border-[#FDBA74] text-[#EA580C]'
                : 'bg-[#F5F6F8] border-[#E2E5EA] text-[#5A6270]'
            }`}
            title="Acumula 5 aciertos seguidos para activar Fiebre ×1.5"
          >
            <span>
              {isFeverActive
                ? 'FIEBRE ×1.5'
                : `Fiebre ${feverProgressCount}/5`}
            </span>
          </span>
          {historyCount > 0 && (
            <span className="font-mono text-xs tabular-nums">
              · {matchAccuracy}% prec.
            </span>
          )}
          <span aria-hidden="true">·</span>
          {matchType === 'blitz' || matchType === 'lightning' ? (
            <span
              className={`inline-flex items-center gap-1 font-mono text-xs font-bold ${
                adminModifiers.freezeTimer
                  ? 'text-[#38BDF8]'
                  : blitzSecondsLeft <= 10
                  ? 'text-[#F87171]'
                  : isDarkTheme
                  ? 'text-white'
                  : 'text-[#121417]'
              }`}
            >
              {adminModifiers.freezeTimer ? (
                <>
                  <Snowflake className="w-3.5 h-3.5" />
                  <span>CONGELADO ∞</span>
                </>
              ) : (
                <>
                  <Clock className="w-3.5 h-3.5" />
                  <span>
                    {matchType === 'lightning' ? 'Relámpago: ' : 'Restante: '}
                    {blitzSecondsLeft}s
                  </span>
                </>
              )}
            </span>
          ) : (
            <span
              className={`inline-flex items-center gap-1 font-mono text-xs ${
                isDarkTheme ? 'text-white' : 'text-[#121417]'
              }`}
            >
              <Clock className="w-3.5 h-3.5 opacity-70" />
              <span>{formatDuration(elapsedMs)}</span>
            </span>
          )}
          {(matchType === 'survival' || matchType === 'sudden') && (
            <>
              <span aria-hidden="true">·</span>
              <span
                className={`inline-flex items-center gap-1 ${
                  isDarkTheme ? 'text-white' : 'text-[#121417]'
                }`}
              >
                <Heart className="w-3.5 h-3.5 fill-[#DC2626] text-[#DC2626]" />
                <span>
                  {adminModifiers.godMode
                    ? '∞ vidas (God Mode)'
                    : matchType === 'sudden'
                    ? `${lives} vida (Muerte Súbita ×1.5)`
                    : `${lives} / ${maxLives} vidas`}
                </span>
              </span>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {!isAnswered && (streak >= 2 || adminModifiers.autoDoubleBet) && (
            <button
              type="button"
              disabled={adminModifiers.autoDoubleBet}
              onClick={() => setDoubleBet((prev) => !prev)}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                doubleBet || adminModifiers.autoDoubleBet
                  ? 'bg-[#DC2626] text-white border-[#DC2626]'
                  : 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA] hover:bg-[#FEE2E2]'
              }`}
              title="Doble o nada: ×2 puntos si aciertas esta ronda, pero pierdes escudo si fallas"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>
                {adminModifiers.autoDoubleBet
                  ? 'Apuesta ×2 (Admin)'
                  : doubleBet
                  ? 'Apuesta ×2 ON'
                  : 'Apostar ×2'}
              </span>
            </button>
          )}
          {!isAnswered && (adminModifiers.instantSpeedBonus || roundElapsedMs < 4500) && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-mono font-semibold text-[#047857] bg-[#ECFDF5] border border-[#A7F3D0] rounded-lg tabular-nums">
              <Zap className="w-3 h-3 shrink-0" />
              <span>
                {adminModifiers.instantSpeedBonus
                  ? 'Reflejo +150 ∞'
                  : roundElapsedMs < 2500
                  ? 'Reflejo +100'
                  : 'Rápido +50'}
              </span>
              {!adminModifiers.instantSpeedBonus && (
                <span className="w-9 h-1.5 bg-[#A7F3D0] rounded-full overflow-hidden">
                  <span
                    className="block h-full bg-[#059669] transition-all duration-150"
                    style={{
                      width: `${Math.max(
                        0,
                        Math.round(((4500 - roundElapsedMs) / 4500) * 100)
                      )}%`,
                    }}
                  />
                </span>
              )}
            </span>
          )}
          {xpBoostCharges > 0 && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-[#1D4ED8] bg-[#EFF6FF] border border-[#BFDBFE] rounded-lg tabular-nums">
              <Sparkles className="w-3 h-3" />
              <span>XP ×2 ({xpBoostCharges})</span>
            </span>
          )}
          {pointBoostCharges > 0 && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-[#047857] bg-[#ECFDF5] border border-[#A7F3D0] rounded-lg tabular-nums">
              <TrendingUp className="w-3 h-3" />
              <span>+50% pts ({pointBoostCharges})</span>
            </span>
          )}

          {mode !== 'mixer' && (eliminators > 0 || adminModifiers.infiniteAmmo) && (
            <button
              type="button"
              onClick={handleTriggerEliminator}
              disabled={!canUseEliminator}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white text-[#121417] border border-[#E2E5EA] hover:bg-[#F5F6F8] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              title="Descarta la mitad de las opciones incorrectas (atajo B)"
            >
              <Bomb className="w-3.5 h-3.5" />
              <span>
                50/50{' '}
                {adminModifiers.infiniteAmmo ? '∞' : `(${eliminators})`}
              </span>
            </button>
          )}

          {canReroll && onRerollRound && (
              <button
                type="button"
                onClick={onRerollRound}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white text-[#121417] border border-[#E2E5EA] hover:bg-[#F5F6F8] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                title="Cambia este color por otro nuevo sin perder la racha (atajo R)"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>
                  Cambiar color{' '}
                  {adminModifiers.infiniteAmmo || adminModifiers.unlimitedSkips
                    ? '∞'
                    : `(${freeSkipsLeft})`}
                </span>
              </button>
            )}

          <button
            type="button"
            onClick={handleUseHint}
            disabled={usedHint || isAnswered}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
              usedHint
                ? 'bg-[#EAECEF] text-[#4B5563] border-[#D5D9E0]'
                : 'bg-white text-[#121417] border-[#E2E5EA] hover:bg-[#F5F6F8]'
            }`}
            title="Atajo: tecla H"
          >
            <Lightbulb className="w-3.5 h-3.5" />
            <span>
              {usedHint
                ? 'Pista activa'
                : adminModifiers.infiniteAmmo
                ? 'Pista ∞'
                : freeHints > 0
                ? `Pista gratis (${freeHints})`
                : hintPenalty > 0
                ? `Pista (-${hintPenalty} pts)`
                : 'Pista'}
            </span>
          </button>

          {matchType === 'endless' && onFinishEndlessMatch && (
            <button
              type="button"
              onClick={onFinishEndlessMatch}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#059669] hover:bg-[#047857] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Flag className="w-3.5 h-3.5" />
              <span>Finalizar y guardar</span>
            </button>
          )}

          {onTogglePause && (
            <button
              type="button"
              onClick={onTogglePause}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isPaused
                  ? 'bg-[#121417] text-white border-[#121417]'
                  : 'bg-white text-[#121417] border-[#E2E5EA] hover:bg-[#F5F6F8]'
              }`}
              aria-label={isPaused ? 'Reanudar partida' : 'Pausar partida'}
              title="Atajo: tecla P"
            >
              {isPaused ? (
                <Play className="w-3.5 h-3.5" />
              ) : (
                <Pause className="w-3.5 h-3.5" />
              )}
              <span>{isPaused ? 'Reanudar' : 'Pausa'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleSound}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white text-[#121417] border border-[#E2E5EA] rounded-lg hover:bg-[#F5F6F8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            aria-label={soundEnabled ? 'Silenciar sonido' : 'Activar sonido'}
            title="Atajo: tecla M"
          >
            {soundEnabled ? (
              <Volume2 className="w-3.5 h-3.5" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 text-[#6B7280]" />
            )}
            <span className="hidden sm:inline">
              {soundEnabled ? 'Sonido' : 'Silencio'}
            </span>
          </button>
        </div>
      </div>

      {(matchType === 'rounds10' || matchType === 'marathon') && (
        <div
          className={`pb-5 mb-6 border-b ${
            isDarkTheme ? 'border-[#374151]' : 'border-[#E2E5EA]'
          }`}
        >
          <div className="h-1.5 w-full rounded-full bg-[#E5E7EB]/70 overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                isDarkTheme ? 'bg-[#38BDF8]' : 'bg-[#121417]'
              }`}
              style={{
                width: `${Math.min(
                  100,
                  Math.round(
                    ((isAnswered ? roundNumber : roundNumber - 1) /
                      Math.max(1, totalRounds)) *
                      100
                  )
                )}%`,
              }}
            />
          </div>
        </div>
      )}

      {/* Mode: Classic */}
      {mode === 'classic' && (
        <section className="space-y-6">
          <div className="bg-white border border-[#E2E5EA] rounded-xl p-6 sm:p-8 text-center">
            <p className="text-xs font-medium text-[#5A6270] mb-2">
              {formatLabel} · Selecciona la muestra correspondiente
            </p>
            <h2 className="font-mono text-3xl sm:text-4xl font-semibold tracking-tight text-[#121417] tabular-nums">
              {target.formattedCode}
            </h2>
            {revealTargetNameInPlay && !isAnswered && (
              <p className="mt-2 text-xs font-medium text-[#5A6270]">
                Nombre cromático: {target.name}
              </p>
            )}
            {hueRadarActive && !isAnswered && (
              <p className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#ECFDF5] text-[#047857] font-mono text-xs font-semibold tabular-nums">
                <Radar className="w-3.5 h-3.5" />
                <span>
                  Radar de Matiz: ~{target.hsl.h}° · Lum {target.hsl.l}%
                </span>
              </p>
            )}
            {usedHint && (
              <p className="mt-3 text-sm text-[#4B5563]">Pista: {hintText}</p>
            )}
          </div>

          {renderSwatchOptionsGrid()}
        </section>
      )}

      {/* Mode: Gradient */}
      {mode === 'gradient' && gradient && (
        <section className="space-y-6">
          <div className="bg-white border border-[#E2E5EA] rounded-xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-[#5A6270]">
                  Interpolación cromática · Selecciona el tono resultante
                </p>
                <h2 className="text-xl font-bold text-[#121417]">
                  Mezcla al {gradient.mixPercent}% entre ambos extremos
                </h2>
              </div>
              {hueRadarActive && !isAnswered && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#ECFDF5] text-[#047857] font-mono text-xs font-semibold tabular-nums">
                  <Radar className="w-3.5 h-3.5" />
                  <span>
                    Radar: ~{target.hsl.h}° · Lum {target.hsl.l}%
                  </span>
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-11 gap-3 items-center">
              <div
                className="sm:col-span-4 h-28 rounded-lg border border-black/10 p-3.5 flex flex-col justify-between"
                style={{
                  backgroundColor: gradient.start.hex,
                  color: getContrastInk(gradient.start.rgb),
                }}
              >
                <span className="text-[11px] font-medium opacity-85">
                  Extremo A (0%)
                </span>
                <div>
                  <p className="text-sm font-bold">{gradient.start.name}</p>
                  <p className="font-mono text-xs opacity-90 tabular-nums">
                    {gradient.start.hex}
                  </p>
                </div>
              </div>

              <div className="sm:col-span-3 flex flex-col items-center justify-center text-center py-2">
                <span className="font-mono text-sm font-bold text-[#121417] bg-[#F5F6F8] border border-[#E2E5EA] px-3 py-1.5 rounded-lg tabular-nums">
                  {100 - gradient.mixPercent}% A + {gradient.mixPercent}% B
                </span>
                <span className="text-[11px] text-[#5A6270] mt-1">
                  ¿Qué color queda en medio?
                </span>
              </div>

              <div
                className="sm:col-span-4 h-28 rounded-lg border border-black/10 p-3.5 flex flex-col justify-between"
                style={{
                  backgroundColor: gradient.end.hex,
                  color: getContrastInk(gradient.end.rgb),
                }}
              >
                <span className="text-[11px] font-medium opacity-85">
                  Extremo B (100%)
                </span>
                <div>
                  <p className="text-sm font-bold">{gradient.end.name}</p>
                  <p className="font-mono text-xs opacity-90 tabular-nums">
                    {gradient.end.hex}
                  </p>
                </div>
              </div>
            </div>

            {usedHint && (
              <p className="text-xs font-medium text-[#121417]">
                Pista: {hintText}
              </p>
            )}
          </div>

          {renderSwatchOptionsGrid()}
        </section>
      )}

      {/* Mode: Temperature Kelvin */}
      {mode === 'temperature' && temperature && (
        <section className="space-y-6">
          <div className="bg-white border border-[#E2E5EA] rounded-xl p-5 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
            <div className="md:col-span-5">
              <div
                className="w-full h-36 rounded-lg border border-black/10 p-4 flex flex-col justify-between"
                style={{
                  backgroundColor: temperature.base.hex,
                  color: getContrastInk(temperature.base.rgb),
                }}
              >
                <span className="text-xs font-medium opacity-85">
                  Luz de referencia · {temperature.base.hsl.h}°
                </span>
                <div>
                  <p className="text-lg font-bold">{temperature.base.name}</p>
                  <p className="font-mono text-xs opacity-90 tabular-nums">
                    {temperature.base.hex}
                  </p>
                </div>
              </div>
            </div>

            <div className="md:col-span-7 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B45309] bg-[#FFFBEB] border border-[#FDE68A] px-2.5 py-1 rounded-md">
                  <Thermometer className="w-3.5 h-3.5" />
                  <span>{temperature.taskLabel}</span>
                </span>
                {hueRadarActive && !isAnswered && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#ECFDF5] text-[#047857] font-mono text-xs font-semibold tabular-nums">
                    <Radar className="w-3.5 h-3.5" />
                    <span>Radar: ~{target.hsl.h}°</span>
                  </span>
                )}
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#121417]">
                Calibra la temperatura cromática exacta
              </h2>
              <p className="text-sm text-[#4B5563] leading-relaxed">
                {temperature.taskDesc}
              </p>
              {usedHint && (
                <p className="text-xs font-medium text-[#121417] pt-1">
                  Pista: {hintText}
                </p>
              )}
            </div>
          </div>

          {renderSwatchOptionsGrid()}
        </section>
      )}

      {/* Mode: Sequence of Hue/Light/Sat */}
      {mode === 'sequence' && sequence && (
        <section className="space-y-6">
          <div className="bg-white border border-[#E2E5EA] rounded-xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4F46E5] bg-[#EEF2FF] px-2.5 py-1 rounded-md">
                  <Layers className="w-3.5 h-3.5" />
                  <span>{sequence.patternLabel}</span>
                </span>
                <h2 className="text-xl font-bold text-[#121417]">
                  ¿Qué color continúa la secuencia?
                </h2>
                <p className="text-xs sm:text-sm text-[#4B5563]">
                  {sequence.patternDesc}
                </p>
              </div>
              {hueRadarActive && !isAnswered && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#ECFDF5] text-[#047857] font-mono text-xs font-semibold tabular-nums">
                  <Radar className="w-3.5 h-3.5" />
                  <span>Radar: ~{target.hsl.h}°</span>
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {sequence.steps.map((st, idx) => (
                <div
                  key={st.id}
                  className="h-24 rounded-lg border border-black/10 p-3 flex flex-col justify-between"
                  style={{
                    backgroundColor: st.hex,
                    color: getContrastInk(st.rgb),
                  }}
                >
                  <span className="font-mono text-[11px] font-bold opacity-85">
                    Paso {idx + 1}
                  </span>
                  <div>
                    <p className="text-xs font-semibold truncate">{st.name}</p>
                    <p className="font-mono text-[11px] opacity-90 tabular-nums">
                      {st.hsl.h}° · {st.hsl.l}%
                    </p>
                  </div>
                </div>
              ))}
              <div className="h-24 rounded-lg border-2 border-dashed border-[#9CA3AF] bg-[#F5F6F8] p-3 flex flex-col items-center justify-center text-center">
                <span className="font-mono text-xl font-bold text-[#121417]">?</span>
                <span className="text-[11px] font-medium text-[#5A6270]">
                  Paso 4 (Objetivo)
                </span>
              </div>
            </div>

            {usedHint && (
              <p className="text-xs font-medium text-[#121417]">
                Pista: {hintText}
              </p>
            )}
          </div>

          {renderSwatchOptionsGrid()}
        </section>
      )}

      {/* Mode: Inverse RGB */}
      {mode === 'inverse' && inverse && (
        <section className="space-y-6">
          <div className="bg-white border border-[#E2E5EA] rounded-xl p-5 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
            <div className="md:col-span-5">
              <div
                className="w-full h-36 rounded-lg border border-black/10 p-4 flex flex-col justify-between"
                style={{
                  backgroundColor: inverse.base.hex,
                  color: getContrastInk(inverse.base.rgb),
                }}
              >
                <span className="text-xs font-medium opacity-85">
                  Color original · Negativo (255 − canal)
                </span>
                <div>
                  <p className="text-lg font-bold">{inverse.base.name}</p>
                  <p className="font-mono text-xs opacity-95 tabular-nums">
                    rgb({inverse.base.rgb.r}, {inverse.base.rgb.g},{' '}
                    {inverse.base.rgb.b})
                  </p>
                </div>
              </div>
            </div>

            <div className="md:col-span-7 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7C3AED] bg-[#F5F3FF] border border-[#DDD6FE] px-2.5 py-1 rounded-md">
                  <ArrowLeftRight className="w-3.5 h-3.5" />
                  <span>Inversión RGB exacta</span>
                </span>
                {hueRadarActive && !isAnswered && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#ECFDF5] text-[#047857] font-mono text-xs font-semibold tabular-nums">
                    <Radar className="w-3.5 h-3.5" />
                    <span>Radar: ~{target.hsl.h}°</span>
                  </span>
                )}
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#121417]">
                Encuentra el negativo exacto del color
              </h2>
              <p className="text-sm text-[#4B5563] leading-relaxed">
                Invierte cada canal respecto a 255: ({' '}
                <span className="font-mono text-[#121417] font-semibold tabular-nums">
                  255−{inverse.base.rgb.r}, 255−{inverse.base.rgb.g}, 255−
                  {inverse.base.rgb.b}
                </span>{' '}
                ).
              </p>
              {usedHint && (
                <p className="text-xs font-medium text-[#121417] pt-1">
                  Pista: {hintText}
                </p>
              )}
            </div>
          </div>

          {renderSwatchOptionsGrid()}
        </section>
      )}

      {/* Mode: Harmony */}
      {mode === 'harmony' && harmony && (
        <section className="space-y-6">
          <div className="bg-white border border-[#E2E5EA] rounded-xl p-5 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
            <div className="md:col-span-5">
              <div
                className="w-full h-36 rounded-lg border border-black/10 p-4 flex flex-col justify-between"
                style={{
                  backgroundColor: harmony.base.hex,
                  color: getContrastInk(harmony.base.rgb),
                }}
              >
                <span className="text-xs font-medium opacity-85">
                  Color base · {harmony.base.hsl.h}°
                </span>
                <div>
                  <p className="text-lg font-bold">{harmony.base.name}</p>
                  <p className="font-mono text-xs opacity-90 tabular-nums">
                    {harmony.base.hex}
                  </p>
                </div>
              </div>
            </div>

            <div className="md:col-span-7 space-y-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] bg-[#EFF6FF] px-2.5 py-1 rounded-md">
                <Palette className="w-3.5 h-3.5" />
                <span>{harmony.ruleLabel}</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#121417]">
                Encuentra la pareja armónica exacta
              </h2>
              <p className="text-sm text-[#4B5563] leading-relaxed">
                {harmony.ruleDesc}
              </p>
              {usedHint && (
                <p className="text-xs font-medium text-[#121417] pt-1">
                  Pista: {hintText}
                </p>
              )}
            </div>
          </div>

          {renderSwatchOptionsGrid()}
        </section>
      )}

      {/* Mode: Contrast & Luminance */}
      {mode === 'contrast' && contrast && (
        <section className="space-y-6">
          <div className="bg-white border border-[#E2E5EA] rounded-xl p-5 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
            <div className="md:col-span-5">
              <div
                className="w-full h-36 rounded-lg border border-black/10 p-4 flex flex-col justify-between"
                style={{
                  backgroundColor: contrast.base.hex,
                  color: getContrastInk(contrast.base.rgb),
                }}
              >
                <span className="text-xs font-medium opacity-85">
                  Color de referencia · S {contrast.base.hsl.s}% · L{' '}
                  {contrast.base.hsl.l}%
                </span>
                <div>
                  <p className="text-lg font-bold">{contrast.base.name}</p>
                  <p className="font-mono text-xs opacity-90 tabular-nums">
                    {contrast.base.hex}
                  </p>
                </div>
              </div>
            </div>

            <div className="md:col-span-7 space-y-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B45309] bg-[#FFFBEB] border border-[#FDE68A] px-2.5 py-1 rounded-md">
                <Sun className="w-3.5 h-3.5" />
                <span>{contrast.taskLabel}</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#121417]">
                Supera el reto de brillo y contraste
              </h2>
              <p className="text-sm text-[#4B5563] leading-relaxed">
                {contrast.taskDesc}
              </p>
              {usedHint && (
                <p className="text-xs font-medium text-[#121417] pt-1">
                  Pista: {hintText}
                </p>
              )}
            </div>
          </div>

          {renderSwatchOptionsGrid()}
        </section>
      )}

      {/* Mode: Visual Memory */}
      {mode === 'memory' && (
        <section className="space-y-6">
          <div className="bg-white border border-[#E2E5EA] rounded-xl p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5A6270]">
                {isMemoryVisible ? (
                  <Eye className="w-3.5 h-3.5 text-[#059669]" />
                ) : (
                  <EyeOff className="w-3.5 h-3.5 text-[#121417]" />
                )}
                <span>
                  {isAnswered
                    ? 'Objetivo revelado'
                    : adminModifiers.alwaysShowMemory
                    ? 'Visión permanente activa (Admin)'
                    : memoryPeekActive
                    ? 'Vista rápida activada por pista'
                    : memoryTimeLeftMs > 0
                    ? `Memoriza el color (${(memoryTimeLeftMs / 1000).toFixed(1)}s)...`
                    : 'Color oculto · Selecciona el color exacto de memoria'}
                </span>
              </span>
              {usedHint && (
                <span className="text-xs text-[#4B5563]">{hintText}</span>
              )}
            </div>

            {!isAnswered && !adminModifiers.alwaysShowMemory && (
              <div className="h-1.5 w-full bg-[#F5F6F8] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#121417] transition-all duration-75"
                  style={{
                    width: `${Math.round(
                      (memoryTimeLeftMs / memoryRevealDurationMs) * 100
                    )}%`,
                  }}
                />
              </div>
            )}

            {isMemoryVisible ? (
              <div
                className="w-full h-44 sm:h-48 rounded-lg border border-black/10 p-5 flex items-end justify-between"
                style={{
                  backgroundColor: target.hex,
                  color: getContrastInk(target.rgb),
                }}
              >
                <div>
                  <p className="text-xl font-bold tracking-tight">
                    {isAnswered || revealTargetNameInPlay
                      ? target.name
                      : 'Observa con atención'}
                  </p>
                  {isAnswered && (
                    <p className="font-mono text-sm tabular-nums mt-0.5 opacity-90">
                      {target.hex} · {target.formattedCode}
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <div className="w-full h-44 sm:h-48 rounded-lg border border-dashed border-[#CBD2DC] bg-[#F5F6F8] p-5 flex flex-col items-center justify-center text-center gap-2">
                <EyeOff className="w-6 h-6 text-[#5A6270]" />
                <p className="text-sm font-semibold text-[#121417]">
                  Muestra oculta
                </p>
                <p className="text-xs text-[#5A6270] max-w-sm">
                  Elige abajo cuál de las tarjetas corresponde exactamente al tono
                  que viste. Usa una Pista si quieres volver a verlo brevemente.
                </p>
              </div>
            )}
          </div>

          {renderSwatchOptionsGrid()}
        </section>
      )}

      {/* Mode: Reverse */}
      {mode === 'reverse' && (
        <section className="space-y-6">
          <div className="bg-white border border-[#E2E5EA] rounded-xl p-4 sm:p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-[#5A6270]">
                Espécimen objetivo · Identifica su código ({formatLabel})
              </span>
              {usedHint && (
                <span className="text-xs text-[#4B5563]">{hintText}</span>
              )}
            </div>
            <div
              className="w-full h-48 sm:h-56 rounded-lg border border-black/10 p-5 flex items-end justify-between"
              style={{
                backgroundColor: target.hex,
                color: getContrastInk(target.rgb),
              }}
            >
              <div>
                <p
                  className="text-xl font-bold tracking-tight"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {isAnswered || revealTargetNameInPlay
                    ? target.name
                    : 'Muestra cromática'}
                </p>
                {isAnswered && (
                  <p className="font-mono text-sm tabular-nums mt-0.5 opacity-90">
                    {target.formattedCode}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className={`grid ${gridColsClass} gap-3`}>
            {options.map((opt, idx) => {
              const isEliminated = eliminatedIds.includes(opt.id);
              const isSelected = lastResult?.selected?.id === opt.id;
              const isTargetCard = opt.isTarget;

              let cardClass =
                'bg-white border-[#E2E5EA] hover:border-[#121417] text-[#121417]';
              if (isAnswered) {
                if (isTargetCard) {
                  cardClass = 'bg-[#121417] border-[#121417] text-white';
                } else if (isSelected && !isTargetCard) {
                  cardClass = 'bg-[#FEF2F2] border-[#DC2626] text-[#991B1B]';
                } else {
                  cardClass =
                    'bg-white border-[#E2E5EA] text-[#6B7280] opacity-60';
                }
              } else if (isEliminated) {
                cardClass =
                  'bg-[#F5F6F8] border-[#E2E5EA] text-[#9CA3AF] opacity-35 pointer-events-none';
              } else if (adminModifiers.espTargetHighlight && isTargetCard) {
                cardClass =
                  'bg-[#FFFBEB] border-[#FBBC05] ring-2 ring-[#FBBC05] text-[#121417]';
              }

              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={isAnswered || isEliminated}
                  onClick={() => submitOption(opt)}
                  className={`min-h-[80px] p-4 rounded-xl border text-left transition-all duration-150 flex flex-col justify-between cursor-pointer disabled:cursor-default focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#121417] ${cardClass}`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="font-mono text-xs opacity-70 tabular-nums">
                      {idx + 1}
                    </span>
                    {!isAnswered &&
                      adminModifiers.espTargetHighlight &&
                      isTargetCard && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#121417] text-[#FBBC05] text-[10px] font-mono font-bold">
                          <Crosshair className="w-3 h-3" />
                          <span>ESP</span>
                        </span>
                      )}
                    {isAnswered && (
                      <span
                        className="w-5 h-5 rounded border border-black/15 shrink-0"
                        style={{ backgroundColor: opt.hex }}
                        title={opt.name}
                      />
                    )}
                  </div>
                  <p className="font-mono text-sm font-semibold tabular-nums mt-2 break-all">
                    {opt.formattedCode}
                  </p>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Mode: Mixer */}
      {mode === 'mixer' && (
        <section className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Target Specimen */}
            <div className="bg-white border border-[#E2E5EA] rounded-xl p-4">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs font-semibold text-[#5A6270]">
                  Color objetivo
                </span>
                <span className="text-xs text-[#5A6270] tabular-nums">
                  Meta: {mixerThreshold}%+
                </span>
              </div>
              <div
                className="w-full h-44 sm:h-52 rounded-lg border border-black/10 p-4 flex flex-col justify-end"
                style={{
                  backgroundColor: target.hex,
                  color: getContrastInk(target.rgb),
                }}
              >
                {isAnswered ? (
                  <div>
                    <p className="font-semibold text-base">{target.name}</p>
                    <p className="font-mono text-xs tabular-nums opacity-90">
                      {target.hex} · {formatColorCode(target.rgb, target.hsl, 'rgb')}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-0.5">
                    {(revealTargetNameInPlay ||
                      adminModifiers.espTargetHighlight) && (
                      <p className="font-semibold text-sm opacity-90">
                        {target.name}
                      </p>
                    )}
                    {adminModifiers.espTargetHighlight && (
                      <p className="font-mono text-xs tabular-nums opacity-95">
                        ESP:{' '}
                        {formatColorCode(target.rgb, target.hsl, mixerSpace)}
                      </p>
                    )}
                    {usedHint && (
                      <p className="text-xs font-medium opacity-90">
                        {hintText}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Player Mix Specimen */}
            <div className="bg-white border border-[#E2E5EA] rounded-xl p-4">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs font-semibold text-[#5A6270]">
                  Tu mezcla actual
                </span>
                <span className="font-mono text-xs text-[#121417] tabular-nums">
                  {liveDeltaUnlocked ||
                  adminModifiers.espTargetHighlight ||
                  adminModifiers.xrayDeltaMeter
                    ? `${calculateColorAccuracy(target.rgb, currentGuessRgb)}% (ΔE ${deltaE(
                        target.rgb,
                        currentGuessRgb
                      ).toFixed(1)}) · ${currentGuessHex}`
                    : currentGuessHex}
                </span>
              </div>
              <div
                className="w-full h-44 sm:h-52 rounded-lg border border-black/10 p-4 flex flex-col justify-end transition-colors duration-75"
                style={{
                  backgroundColor: currentGuessHex,
                  color: getContrastInk(currentGuessRgb),
                }}
              >
                <div>
                  <p className="font-semibold text-base">
                    {getSpanishColorName(currentGuessHsl)}
                  </p>
                  <p className="font-mono text-xs tabular-nums opacity-90">
                    {formatColorCode(
                      currentGuessRgb,
                      currentGuessHsl,
                      mixerSpace
                    )}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Sliders Control Panel */}
          <div className="bg-white border border-[#E2E5EA] rounded-xl p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-semibold text-[#5A6270]">
                Ajuste de canales
              </span>
              <div className="flex items-center p-1 bg-[#F5F6F8] rounded-lg">
                <button
                  type="button"
                  disabled={isAnswered}
                  onClick={() => {
                    setMixerRgb(hslToRgb(mixerHsl));
                    setMixerSpace('rgb');
                  }}
                  className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    mixerSpace === 'rgb'
                      ? 'bg-white text-[#121417] shadow-xs'
                      : 'text-[#5A6270] hover:text-[#121417]'
                  }`}
                >
                  RGB
                </button>
                <button
                  type="button"
                  disabled={isAnswered}
                  onClick={() => {
                    setMixerHsl(rgbToHsl(mixerRgb));
                    setMixerSpace('hsl');
                  }}
                  className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    mixerSpace === 'hsl'
                      ? 'bg-white text-[#121417] shadow-xs'
                      : 'text-[#5A6270] hover:text-[#121417]'
                  }`}
                >
                  HSL
                </button>
              </div>
            </div>

            {mixerSpace === 'rgb' ? (
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs mb-1.5">
                    <label
                      htmlFor="slider-r"
                      className="font-medium text-[#121417]"
                    >
                      Rojo (R)
                    </label>
                    <div className="flex items-center gap-1">
                      {[-5, -1, 1, 5].map((step) => (
                        <button
                          key={`r-${step}`}
                          type="button"
                          disabled={isAnswered}
                          onClick={() =>
                            setMixerRgb((prev) => ({
                              ...prev,
                              r: Math.max(0, Math.min(255, prev.r + step)),
                            }))
                          }
                          className="px-1.5 py-0.5 text-[10px] font-mono font-semibold bg-[#F5F6F8] hover:bg-[#EAECEF] text-[#121417] border border-[#E2E5EA] rounded cursor-pointer disabled:opacity-40"
                        >
                          {step > 0 ? `+${step}` : step}
                        </button>
                      ))}
                      <span className="font-mono tabular-nums text-[#5A6270] w-8 text-right">
                        {mixerRgb.r}
                      </span>
                    </div>
                  </div>
                  <input
                    id="slider-r"
                    type="range"
                    min={0}
                    max={255}
                    disabled={isAnswered}
                    value={mixerRgb.r}
                    onChange={(e) =>
                      setMixerRgb((prev) => ({
                        ...prev,
                        r: Number(e.target.value),
                      }))
                    }
                    className="w-full croma-slider"
                    style={{
                      background: `linear-gradient(to right, rgb(0, ${mixerRgb.g}, ${mixerRgb.b}), rgb(255, ${mixerRgb.g}, ${mixerRgb.b}))`,
                    }}
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 text-xs mb-1.5">
                    <label
                      htmlFor="slider-g"
                      className="font-medium text-[#121417]"
                    >
                      Verde (G)
                    </label>
                    <div className="flex items-center gap-1">
                      {[-5, -1, 1, 5].map((step) => (
                        <button
                          key={`g-${step}`}
                          type="button"
                          disabled={isAnswered}
                          onClick={() =>
                            setMixerRgb((prev) => ({
                              ...prev,
                              g: Math.max(0, Math.min(255, prev.g + step)),
                            }))
                          }
                          className="px-1.5 py-0.5 text-[10px] font-mono font-semibold bg-[#F5F6F8] hover:bg-[#EAECEF] text-[#121417] border border-[#E2E5EA] rounded cursor-pointer disabled:opacity-40"
                        >
                          {step > 0 ? `+${step}` : step}
                        </button>
                      ))}
                      <span className="font-mono tabular-nums text-[#5A6270] w-8 text-right">
                        {mixerRgb.g}
                      </span>
                    </div>
                  </div>
                  <input
                    id="slider-g"
                    type="range"
                    min={0}
                    max={255}
                    disabled={isAnswered}
                    value={mixerRgb.g}
                    onChange={(e) =>
                      setMixerRgb((prev) => ({
                        ...prev,
                        g: Number(e.target.value),
                      }))
                    }
                    className="w-full croma-slider"
                    style={{
                      background: `linear-gradient(to right, rgb(${mixerRgb.r}, 0, ${mixerRgb.b}), rgb(${mixerRgb.r}, 255, ${mixerRgb.b}))`,
                    }}
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 text-xs mb-1.5">
                    <label
                      htmlFor="slider-b"
                      className="font-medium text-[#121417]"
                    >
                      Azul (B)
                    </label>
                    <div className="flex items-center gap-1">
                      {[-5, -1, 1, 5].map((step) => (
                        <button
                          key={`b-${step}`}
                          type="button"
                          disabled={isAnswered}
                          onClick={() =>
                            setMixerRgb((prev) => ({
                              ...prev,
                              b: Math.max(0, Math.min(255, prev.b + step)),
                            }))
                          }
                          className="px-1.5 py-0.5 text-[10px] font-mono font-semibold bg-[#F5F6F8] hover:bg-[#EAECEF] text-[#121417] border border-[#E2E5EA] rounded cursor-pointer disabled:opacity-40"
                        >
                          {step > 0 ? `+${step}` : step}
                        </button>
                      ))}
                      <span className="font-mono tabular-nums text-[#5A6270] w-8 text-right">
                        {mixerRgb.b}
                      </span>
                    </div>
                  </div>
                  <input
                    id="slider-b"
                    type="range"
                    min={0}
                    max={255}
                    disabled={isAnswered}
                    value={mixerRgb.b}
                    onChange={(e) =>
                      setMixerRgb((prev) => ({
                        ...prev,
                        b: Number(e.target.value),
                      }))
                    }
                    className="w-full croma-slider"
                    style={{
                      background: `linear-gradient(to right, rgb(${mixerRgb.r}, ${mixerRgb.g}, 0), rgb(${mixerRgb.r}, ${mixerRgb.g}, 255))`,
                    }}
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs mb-1.5">
                    <label
                      htmlFor="slider-h"
                      className="font-medium text-[#121417]"
                    >
                      Matiz (H)
                    </label>
                    <div className="flex items-center gap-1">
                      {[-5, -1, 1, 5].map((step) => (
                        <button
                          key={`h-${step}`}
                          type="button"
                          disabled={isAnswered}
                          onClick={() =>
                            setMixerHsl((prev) => ({
                              ...prev,
                              h: (prev.h + step + 360) % 360,
                            }))
                          }
                          className="px-1.5 py-0.5 text-[10px] font-mono font-semibold bg-[#F5F6F8] hover:bg-[#EAECEF] text-[#121417] border border-[#E2E5EA] rounded cursor-pointer disabled:opacity-40"
                        >
                          {step > 0 ? `+${step}` : step}
                        </button>
                      ))}
                      <span className="font-mono tabular-nums text-[#5A6270] w-9 text-right">
                        {mixerHsl.h}°
                      </span>
                    </div>
                  </div>
                  <input
                    id="slider-h"
                    type="range"
                    min={0}
                    max={359}
                    disabled={isAnswered}
                    value={mixerHsl.h}
                    onChange={(e) =>
                      setMixerHsl((prev) => ({
                        ...prev,
                        h: Number(e.target.value),
                      }))
                    }
                    className="w-full croma-slider"
                    style={{
                      background:
                        'linear-gradient(to right, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #ff00ff, #ff0000)',
                    }}
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 text-xs mb-1.5">
                    <label
                      htmlFor="slider-s"
                      className="font-medium text-[#121417]"
                    >
                      Saturación (S)
                    </label>
                    <div className="flex items-center gap-1">
                      {[-5, -1, 1, 5].map((step) => (
                        <button
                          key={`s-${step}`}
                          type="button"
                          disabled={isAnswered}
                          onClick={() =>
                            setMixerHsl((prev) => ({
                              ...prev,
                              s: Math.max(0, Math.min(100, prev.s + step)),
                            }))
                          }
                          className="px-1.5 py-0.5 text-[10px] font-mono font-semibold bg-[#F5F6F8] hover:bg-[#EAECEF] text-[#121417] border border-[#E2E5EA] rounded cursor-pointer disabled:opacity-40"
                        >
                          {step > 0 ? `+${step}` : step}
                        </button>
                      ))}
                      <span className="font-mono tabular-nums text-[#5A6270] w-9 text-right">
                        {mixerHsl.s}%
                      </span>
                    </div>
                  </div>
                  <input
                    id="slider-s"
                    type="range"
                    min={0}
                    max={100}
                    disabled={isAnswered}
                    value={mixerHsl.s}
                    onChange={(e) =>
                      setMixerHsl((prev) => ({
                        ...prev,
                        s: Number(e.target.value),
                      }))
                    }
                    className="w-full croma-slider"
                    style={{
                      background: `linear-gradient(to right, hsl(${mixerHsl.h}, 0%, ${mixerHsl.l}%), hsl(${mixerHsl.h}, 100%, ${mixerHsl.l}%))`,
                    }}
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 text-xs mb-1.5">
                    <label
                      htmlFor="slider-l"
                      className="font-medium text-[#121417]"
                    >
                      Luminosidad (L)
                    </label>
                    <div className="flex items-center gap-1">
                      {[-5, -1, 1, 5].map((step) => (
                        <button
                          key={`l-${step}`}
                          type="button"
                          disabled={isAnswered}
                          onClick={() =>
                            setMixerHsl((prev) => ({
                              ...prev,
                              l: Math.max(0, Math.min(100, prev.l + step)),
                            }))
                          }
                          className="px-1.5 py-0.5 text-[10px] font-mono font-semibold bg-[#F5F6F8] hover:bg-[#EAECEF] text-[#121417] border border-[#E2E5EA] rounded cursor-pointer disabled:opacity-40"
                        >
                          {step > 0 ? `+${step}` : step}
                        </button>
                      ))}
                      <span className="font-mono tabular-nums text-[#5A6270] w-9 text-right">
                        {mixerHsl.l}%
                      </span>
                    </div>
                  </div>
                  <input
                    id="slider-l"
                    type="range"
                    min={0}
                    max={100}
                    disabled={isAnswered}
                    value={mixerHsl.l}
                    onChange={(e) =>
                      setMixerHsl((prev) => ({
                        ...prev,
                        l: Number(e.target.value),
                      }))
                    }
                    className="w-full croma-slider"
                    style={{
                      background: `linear-gradient(to right, hsl(${mixerHsl.h}, ${mixerHsl.s}%, 0%), hsl(${mixerHsl.h}, ${mixerHsl.s}%, 50%), hsl(${mixerHsl.h}, ${mixerHsl.s}%, 100%))`,
                    }}
                  />
                </div>
              </div>
            )}

            {!isAnswered && (
              <div className="pt-2 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMixerRgb({ r: 128, g: 128, b: 128 });
                      setMixerHsl({ h: 180, s: 50, l: 50 });
                    }}
                    className="px-3 py-2 text-xs font-medium text-[#121417] bg-[#F5F6F8] hover:bg-[#EAECEF] border border-[#E2E5EA] rounded-lg transition-colors cursor-pointer"
                  >
                    Reiniciar (50%)
                  </button>
                  {adminModifiers.mixerEasyTolerance && (
                    <button
                      type="button"
                      onClick={() => {
                        setMixerRgb(target.rgb);
                        setMixerHsl(target.hsl);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#7C3AED] hover:bg-[#6D28D9] rounded-lg transition-colors cursor-pointer"
                    >
                      <Sliders className="w-3.5 h-3.5" />
                      <span>Calibrar exacto (Admin)</span>
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={handleMixerCheck}
                  className="px-6 py-2.5 text-sm font-semibold text-white bg-[#121417] rounded-lg hover:bg-[#2A2F38] active:scale-[0.98] transition-all duration-150 cursor-pointer"
                >
                  Comprobar mezcla
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Post-Answer Feedback Strip */}
      {isAnswered && lastResult && (
        <div
          key={`feedback-${resultAnimKey}`}
          className={`relative overflow-hidden mt-6 bg-white rounded-xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 ${
            lastResult.isCorrect
              ? 'border-2 border-[#10B981]/50 shadow-[0_10px_28px_rgba(16,185,129,0.12)] animate-correct-pulse'
              : 'border-2 border-[#DC2626]/40 shadow-[0_10px_24px_rgba(220,38,38,0.08)]'
          }`}
        >
          {shouldAutoAdvanceNow && (
            <div
              className="animate-auto-next-bar absolute inset-x-0 top-0 h-1 bg-[#10B981]"
              style={{
                ['--auto-next-ms' as string]: `${AUTO_NEXT_DELAY_MS}ms`,
              }}
              aria-hidden="true"
            />
          )}
          <div className="flex items-start gap-3">
            <div
              className={`mt-0.5 w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                lastResult.isCorrect
                  ? 'bg-[#ECFDF5] text-[#059669]'
                  : 'bg-[#FEF2F2] text-[#DC2626]'
              }`}
            >
              {lastResult.isCorrect ? (
                <Check className="w-5 h-5" />
              ) : (
                <X className="w-5 h-5" />
              )}
            </div>
            <div>
              <p className="text-sm font-semibold text-[#121417] flex flex-wrap items-center gap-x-2 gap-y-1">
                <span>
                  {lastResult.isCorrect
                    ? `${praiseMeta?.label ?? '¡Correcto!'} · +${lastResult.pointsEarned} pts`
                    : mode === 'mixer'
                    ? `Insuficiente (${lastResult.accuracyPercent ?? 0}% de coincidencia)`
                    : 'No coincide'}
                </span>
                {mode === 'mixer' && !lastResult.isCorrect && (
                  (() => {
                    const temp = getMixerTempFeedback(
                      lastResult.accuracyPercent ?? 0,
                      mixerThreshold
                    );
                    return (
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold ${temp.className}`}
                      >
                        {temp.label}
                      </span>
                    );
                  })()
                )}
                {lastResult.goldenRound && lastResult.isCorrect && (
                  <span className="text-xs font-semibold text-[#B45309]">
                    (Ronda Dorada ×2)
                  </span>
                )}
                {lastResult.feverActive && lastResult.isCorrect && (
                  <span className="text-xs font-semibold text-[#EA580C]">
                    (Fiebre ×1.5)
                  </span>
                )}
                {lastResult.doubleBetUsed && lastResult.isCorrect && (
                  <span className="text-xs font-semibold text-[#DC2626]">
                    (Apuesta ×2)
                  </span>
                )}
                {(lastResult.speedBonus ?? 0) > 0 && lastResult.isCorrect && (
                  <span className="text-xs font-semibold text-[#059669]">
                    (+{lastResult.speedBonus} Reflejo)
                  </span>
                )}
                {isNewBestStreak && lastResult.isCorrect && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#B45309]">
                    <Trophy className="w-3.5 h-3.5 text-[#D97706]" />
                    <span>Nueva mejor racha ({streak})</span>
                  </span>
                )}
                {mode === 'mixer' && lastResult.isCorrect && (
                  <span className="font-normal text-[#5A6270] tabular-nums">
                    ({lastResult.accuracyPercent}% de similitud · ΔE{' '}
                    {deltaE(target.rgb, currentGuessRgb).toFixed(1)})
                  </span>
                )}
              </p>
              <p className="text-xs text-[#5A6270] mt-1 flex flex-wrap items-center gap-1.5">
                <span>
                  Objetivo:{' '}
                  <strong className="text-[#121417]">{target.name}</strong> (
                  <span className="font-mono tabular-nums">{target.hex}</span>)
                </span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(target.hex).catch(() => {});
                    setCopiedAnswerHex(true);
                    window.setTimeout(() => setCopiedAnswerHex(false), 1600);
                  }}
                  className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[11px] font-mono font-medium bg-[#F5F6F8] hover:bg-[#EAECEF] text-[#121417] border border-[#E2E5EA] rounded cursor-pointer"
                  title="Copiar código HEX del color"
                >
                  {copiedAnswerHex ? (
                    <Check className="w-3 h-3 text-[#059669]" />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                  <span>{copiedAnswerHex ? 'Copiado' : 'Copiar'}</span>
                </button>
                {mode === 'contrast' && contrast && (
                  <span className="font-mono tabular-nums">
                    · Ratio {getContrastRatio(contrast.base.rgb, target.rgb)}:1 (
                    {getWcagBadge(
                      getContrastRatio(contrast.base.rgb, target.rgb)
                    )}
                    )
                  </span>
                )}
                {lastResult.shieldSaved && (
                  <span className="font-semibold text-[#059669]">
                    · Racha protegida por Escudo
                  </span>
                )}
              </p>
              {targetFunFact && (
                <p className="text-[11px] text-[#6B7280] mt-1">
                  Dato del color: {targetFunFact}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {!isMatchEndingOnThisRound && (
              <button
                type="button"
                onClick={
                  shouldAutoAdvanceNow
                    ? () => setAutoNextPaused(true)
                    : handleToggleAutoNext
                }
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  autoNextEnabled && !autoNextPaused
                    ? 'bg-[#ECFDF5] text-[#047857] border-[#6EE7B7] hover:bg-[#D1FAE5]'
                    : 'bg-[#F5F6F8] text-[#4B5563] border-[#E2E5EA] hover:bg-[#EAECEF]'
                }`}
                title="Avanza automáticamente a la siguiente ronda tras cada acierto"
              >
                {shouldAutoAdvanceNow ? (
                  <>
                    <Pause className="w-3.5 h-3.5" />
                    <span>Pausar auto</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" />
                    <span>{autoNextEnabled ? 'Auto ON' : 'Auto avanzar'}</span>
                  </>
                )}
              </button>
            )}
            <button
              type="button"
              onClick={onNextRound}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#121417] rounded-lg hover:bg-[#2A2F38] active:scale-[0.98] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>
                {isMatchEndingOnThisRound ? 'Ver resumen' : 'Siguiente ronda'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Subtle Keyboard Shortcuts Legend */}
      <p className="mt-6 text-center font-mono text-[11px] text-[#6B7280] tabular-nums">
        Atajos: 1–9 Elegir · H Pista · B 50/50 · R Cambiar · P Pausa · M Sonido · Enter Siguiente
      </p>
      </div>
    </main>
  );
}
