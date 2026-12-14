import {
  ArrowRight,
  Check,
  Heart,
  Lightbulb,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type {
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
  getSpanishColorName,
  hslToRgb,
  rgbToHex,
  rgbToHsl,
} from '../utils/colorEngine';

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
  hintPenalty: number;
  revealTargetNameInPlay: boolean;
  soundEnabled: boolean;
  roundConfig: RoundConfig;
  lastResult: RoundResult | null;
  onToggleSound: () => void;
  onSelectOption: (specimen: ColorSpecimen, usedHint: boolean) => void;
  onSubmitMixer: (
    guessRgb: RGB,
    accuracy: number,
    isSuccess: boolean,
    usedHint: boolean
  ) => void;
  onNextRound: () => void;
  onUseHintSound: () => void;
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
  hintPenalty,
  revealTargetNameInPlay,
  soundEnabled,
  roundConfig,
  lastResult,
  onToggleSound,
  onSelectOption,
  onSubmitMixer,
  onNextRound,
  onUseHintSound,
}: GameArenaProps) {
  const { target, options, activeFormat, hintText } = roundConfig;
  const isAnswered = lastResult !== null;

  const [usedHint, setUsedHint] = useState(false);
  const [eliminatedIds, setEliminatedIds] = useState<string[]>([]);

  // Mixer state
  const [mixerSpace, setMixerSpace] = useState<'rgb' | 'hsl'>(
    activeFormat === 'hsl' ? 'hsl' : 'rgb'
  );
  const [mixerRgb, setMixerRgb] = useState<RGB>({ r: 128, g: 128, b: 128 });
  const [mixerHsl, setMixerHsl] = useState<HSL>({ h: 180, s: 50, l: 50 });

  // Reset per-round local state whenever target changes
  useEffect(() => {
    setUsedHint(false);
    setEliminatedIds([]);
    setMixerSpace(activeFormat === 'hsl' ? 'hsl' : 'rgb');
    setMixerRgb({ r: 128, g: 128, b: 128 });
    setMixerHsl({ h: 180, s: 50, l: 50 });
  }, [target.id, activeFormat]);

  const currentGuessRgb = mixerSpace === 'rgb' ? mixerRgb : hslToRgb(mixerHsl);
  const currentGuessHsl = mixerSpace === 'rgb' ? rgbToHsl(mixerRgb) : mixerHsl;
  const currentGuessHex = rgbToHex(currentGuessRgb);

  const mixerThreshold =
    difficulty === 'easy' ? 75 : difficulty === 'normal' ? 84 : 91;

  const handleUseHint = () => {
    if (usedHint || isAnswered) return;
    setUsedHint(true);
    onUseHintSound();

    if (mode !== 'mixer') {
      const distractors = options.filter((o) => !o.isTarget);
      const removeCount = Math.max(1, Math.floor(distractors.length / 2));
      const shuffled = [...distractors].sort(() => Math.random() - 0.5);
      setEliminatedIds(shuffled.slice(0, removeCount).map((d) => d.id));
    }
  };

  const handleMixerCheck = () => {
    if (isAnswered) return;
    const accuracy = calculateColorAccuracy(target.rgb, currentGuessRgb);
    const isSuccess = accuracy >= mixerThreshold;
    onSubmitMixer(currentGuessRgb, accuracy, isSuccess, usedHint);
  };

  // Keyboard shortcuts: 1-9 for options, H for hint, M for mute, Enter/Space for next
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement && e.target.type !== 'range') {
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

      if (isAnswered && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        onNextRound();
        return;
      }

      if (!isAnswered && mode !== 'mixer') {
        const num = Number.parseInt(e.key, 10);
        if (num >= 1 && num <= options.length) {
          const opt = options[num - 1];
          if (opt && !eliminatedIds.includes(opt.id)) {
            e.preventDefault();
            onSelectOption(opt, usedHint);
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
      : 'Mezcla Lab';

  const gridColsClass =
    options.length === 3
      ? 'grid-cols-1 sm:grid-cols-3'
      : options.length === 6
      ? 'grid-cols-2 sm:grid-cols-3'
      : 'grid-cols-3';

  return (
    <main className="max-w-[1000px] mx-auto px-4 sm:px-6 py-6 sm:py-8">
      {/* Unobtrusive Studio HUD */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 mb-6 border-b border-[#E2E5EA]">
        <div className="flex flex-wrap items-center gap-3 text-sm text-[#5A6270] tabular-nums">
          <span className="font-semibold text-[#121417]">{modeTitle}</span>
          <span aria-hidden="true">·</span>
          <span>
            {matchType === 'rounds10'
              ? `Ronda ${String(roundNumber).padStart(2, '0')} / ${totalRounds}`
              : `Ronda ${String(roundNumber).padStart(2, '0')}`}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Puntos: <strong className="text-[#121417]">{score}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Racha: <strong className="text-[#121417]">{streak}</strong>
          </span>
          {matchType === 'survival' && (
            <>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-[#121417]">
                <Heart className="w-3.5 h-3.5 fill-[#DC2626] text-[#DC2626]" />
                <span>
                  {lives} / {maxLives} vidas
                </span>
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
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
                : hintPenalty > 0
                ? `Pista (-${hintPenalty} pts)`
                : 'Pista'}
            </span>
          </button>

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

      {/* Round Prompt / Focal Anchor */}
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
            {usedHint && (
              <p className="mt-3 text-sm text-[#4B5563]">
                Pista: {hintText}
              </p>
            )}
          </div>

          <div className={`grid ${gridColsClass} gap-4`}>
            {options.map((opt, idx) => {
              const isEliminated = eliminatedIds.includes(opt.id);
              const isSelected = lastResult?.selected?.id === opt.id;
              const isTargetCard = opt.isTarget;
              const ink = getContrastInk(opt.rgb);

              let ringClass = 'border border-black/10 hover:scale-[1.015]';
              if (isAnswered) {
                if (isTargetCard) {
                  ringClass = 'ring-3 ring-[#121417] ring-offset-2 ring-offset-[#F5F6F8] border border-black/15';
                } else if (isSelected && !isTargetCard) {
                  ringClass = 'ring-2 ring-[#DC2626] ring-offset-2 ring-offset-[#F5F6F8] opacity-85';
                } else {
                  ringClass = 'opacity-45 border border-black/10';
                }
              } else if (isEliminated) {
                ringClass = 'opacity-20 pointer-events-none border border-black/10';
              }

              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={isAnswered || isEliminated}
                  onClick={() => onSelectOption(opt, usedHint)}
                  className={`relative min-h-[124px] sm:min-h-[148px] rounded-xl p-4 flex flex-col justify-between text-left transition-all duration-150 cursor-pointer disabled:cursor-default focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#121417] ${ringClass}`}
                  style={{ backgroundColor: opt.hex, color: ink }}
                  aria-label={`Opción ${idx + 1}: ${opt.name}`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="font-mono text-xs font-semibold tabular-nums opacity-85">
                      {idx + 1}
                    </span>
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

                  {isAnswered && (
                    <div>
                      <p className="text-sm font-semibold leading-tight">
                        {opt.name}
                      </p>
                      <p className="font-mono text-xs opacity-90 tabular-nums mt-0.5">
                        {opt.formattedCode}
                      </p>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </section>
      )}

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
                <p className="text-xl font-bold tracking-tight" style={{ fontFamily: 'var(--font-display)' }}>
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
                  cardClass = 'bg-white border-[#E2E5EA] text-[#6B7280] opacity-60';
                }
              } else if (isEliminated) {
                cardClass =
                  'bg-[#F5F6F8] border-[#E2E5EA] text-[#9CA3AF] opacity-35 pointer-events-none';
              }

              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={isAnswered || isEliminated}
                  onClick={() => onSelectOption(opt, usedHint)}
                  className={`min-h-[80px] p-4 rounded-xl border text-left transition-all duration-150 flex flex-col justify-between cursor-pointer disabled:cursor-default focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#121417] ${cardClass}`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="font-mono text-xs opacity-70 tabular-nums">
                      {idx + 1}
                    </span>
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
                    {revealTargetNameInPlay && (
                      <p className="font-semibold text-sm opacity-90">
                        {target.name}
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
                  {currentGuessHex}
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
                  <div className="flex justify-between text-xs mb-1.5">
                    <label htmlFor="slider-r" className="font-medium text-[#121417]">
                      Rojo (R)
                    </label>
                    <span className="font-mono tabular-nums text-[#5A6270]">
                      {mixerRgb.r}
                    </span>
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
                  <div className="flex justify-between text-xs mb-1.5">
                    <label htmlFor="slider-g" className="font-medium text-[#121417]">
                      Verde (G)
                    </label>
                    <span className="font-mono tabular-nums text-[#5A6270]">
                      {mixerRgb.g}
                    </span>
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
                  <div className="flex justify-between text-xs mb-1.5">
                    <label htmlFor="slider-b" className="font-medium text-[#121417]">
                      Azul (B)
                    </label>
                    <span className="font-mono tabular-nums text-[#5A6270]">
                      {mixerRgb.b}
                    </span>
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
                  <div className="flex justify-between text-xs mb-1.5">
                    <label htmlFor="slider-h" className="font-medium text-[#121417]">
                      Matiz (H)
                    </label>
                    <span className="font-mono tabular-nums text-[#5A6270]">
                      {mixerHsl.h}°
                    </span>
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
                  <div className="flex justify-between text-xs mb-1.5">
                    <label htmlFor="slider-s" className="font-medium text-[#121417]">
                      Saturación (S)
                    </label>
                    <span className="font-mono tabular-nums text-[#5A6270]">
                      {mixerHsl.s}%
                    </span>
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
                  <div className="flex justify-between text-xs mb-1.5">
                    <label htmlFor="slider-l" className="font-medium text-[#121417]">
                      Luminosidad (L)
                    </label>
                    <span className="font-mono tabular-nums text-[#5A6270]">
                      {mixerHsl.l}%
                    </span>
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
              <div className="pt-2 flex justify-end">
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
        <div className="mt-6 bg-white border border-[#E2E5EA] rounded-xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div
              className={`mt-0.5 w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                lastResult.isCorrect
                  ? 'bg-[#ECFDF5] text-[#059669]'
                  : 'bg-[#FEF2F2] text-[#DC2626]'
              }`}
            >
              {lastResult.isCorrect ? (
                <Check className="w-4 h-4" />
              ) : (
                <X className="w-4 h-4" />
              )}
            </div>
            <div>
              <p className="text-sm font-semibold text-[#121417]">
                {lastResult.isCorrect
                  ? `Correcto · +${lastResult.pointsEarned} pts`
                  : mode === 'mixer'
                  ? `Insuficiente (${lastResult.accuracyPercent ?? 0}% de coincidencia)`
                  : 'No coincide'}
                {mode === 'mixer' && lastResult.isCorrect && (
                  <span className="font-normal text-[#5A6270] ml-2 tabular-nums">
                    ({lastResult.accuracyPercent}% de similitud · ΔE{' '}
                    {deltaE(target.rgb, currentGuessRgb).toFixed(1)})
                  </span>
                )}
              </p>
              <p className="text-xs text-[#5A6270] mt-0.5">
                Objetivo: <strong className="text-[#121417]">{target.name}</strong>{' '}
                (<span className="font-mono tabular-nums">{target.hex}</span>)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onNextRound}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#121417] rounded-lg hover:bg-[#2A2F38] active:scale-[0.98] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>
              {(matchType === 'rounds10' && roundNumber >= totalRounds) ||
              (matchType === 'survival' && lives <= 0)
                ? 'Ver resumen'
                : 'Siguiente ronda'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </main>
  );
}
