import {
  Check,
  Clock,
  Copy,
  RotateCcw,
  Shuffle,
  SlidersHorizontal,
  Trophy,
  X,
} from 'lucide-react';
import { useState } from 'react';
import type {
  GameMode,
  RoundResult,
  TimeLeaderboardEntry,
} from '../types/game';
import { getContrastInk } from '../utils/colorEngine';
import { formatDuration } from '../utils/duration';

interface GameOverViewProps {
  mode: GameMode;
  score: number;
  bestStreakInMatch: number;
  isNewRecord: boolean;
  matchDurationMs: number;
  timeBonusEarned: number;
  previousMaxTimeMs: number;
  currentTimeEntryId: string | null;
  topTimes: TimeLeaderboardEntry[];
  history: RoundResult[];
  onPlayAgain: () => void;
  onChangeMode: () => void;
  onPlayRandom?: () => void;
}

function getModeLabel(targetMode: GameMode): string {
  if (targetMode === 'classic') return 'Código a color';
  if (targetMode === 'reverse') return 'Color a código';
  if (targetMode === 'harmony') return 'Armonía';
  if (targetMode === 'memory') return 'Memoria Visual';
  if (targetMode === 'contrast') return 'Contraste WCAG';
  if (targetMode === 'gradient') return 'Gradiente';
  if (targetMode === 'temperature') return 'Temperatura';
  if (targetMode === 'sequence') return 'Secuencia de Matiz';
  if (targetMode === 'inverse') return 'Negativo RGB';
  return 'Mezcla Lab';
}

function getDifficultyLabel(diff: TimeLeaderboardEntry['difficulty']): string {
  if (diff === 'easy') return 'Fácil';
  if (diff === 'normal') return 'Normal';
  return 'Experto';
}

export function GameOverView({
  mode,
  score,
  bestStreakInMatch,
  isNewRecord,
  matchDurationMs,
  timeBonusEarned,
  previousMaxTimeMs,
  currentTimeEntryId,
  topTimes,
  history,
  onPlayAgain,
  onChangeMode,
  onPlayRandom,
}: GameOverViewProps) {
  const [paletteCopied, setPaletteCopied] = useState(false);
  const correctCount = history.filter((r) => r.isCorrect).length;
  const accuracy =
    history.length > 0 ? Math.round((correctCount / history.length) * 100) : 0;

  const modeLabel = getModeLabel(mode);

  const handleCopyPalette = () => {
    const paletteText = history
      .map((item) => `${item.target.hex} (${item.target.name})`)
      .join(' · ');
    if (!paletteText) return;
    navigator.clipboard?.writeText(paletteText).catch(() => {});
    setPaletteCopied(true);
    window.setTimeout(() => setPaletteCopied(false), 1800);
  };

  return (
    <main className="max-w-[960px] mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <div className="bg-white border border-[#E2E5EA] rounded-xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-[#ECEEF2]">
          <div>
            <p className="text-xs font-medium text-[#5A6270] mb-1">
              Partida finalizada · {modeLabel}
              {isNewRecord ? ' · Nuevo récord personal' : ''}
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#121417] tabular-nums">
              {score.toLocaleString('es-ES')} puntos
            </h1>
            {timeBonusEarned > 0 && (
              <p className="text-xs font-semibold text-[#059669] mt-1 tabular-nums">
                Incluye +{timeBonusEarned.toLocaleString('es-ES')} puntos de
                bono por superar el mayor tiempo
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onChangeMode}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#121417] bg-[#F5F6F8] hover:bg-[#EAECEF] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Cambiar modo</span>
            </button>
            {onPlayRandom && (
              <button
                type="button"
                onClick={onPlayRandom}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#1D4ED8] bg-[#EFF6FF] hover:bg-[#DBEAFE] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Shuffle className="w-4 h-4" />
                <span>Sorpresa</span>
              </button>
            )}
            <button
              type="button"
              onClick={onPlayAgain}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Jugar de nuevo</span>
            </button>
          </div>
        </div>

        {/* Summary Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pb-6 border-b border-[#ECEEF2] tabular-nums">
          <div>
            <p className="text-xs text-[#5A6270]">Aciertos</p>
            <p className="text-2xl font-bold text-[#121417] mt-1">
              {correctCount} / {history.length}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#5A6270]">Precisión</p>
            <p className="text-2xl font-bold text-[#121417] mt-1">{accuracy}%</p>
          </div>
          <div>
            <p className="text-xs text-[#5A6270]">Mejor racha</p>
            <p className="text-2xl font-bold text-[#121417] mt-1">
              {bestStreakInMatch}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#5A6270]">Tiempo de partida</p>
            <p className="text-2xl font-bold font-mono text-[#121417] mt-1">
              {formatDuration(matchDurationMs)}
            </p>
          </div>
        </div>

        {/* Top Times Leaderboard */}
        <section className="pb-6 border-b border-[#ECEEF2] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Trophy className="w-4 h-4 text-[#121417]" />
              <h2 className="text-base font-semibold text-[#121417]">
                Top de tiempos de partida
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs text-[#5A6270] tabular-nums">
              <Clock className="w-3.5 h-3.5" />
              <span>Tu tiempo: {formatDuration(matchDurationMs)}</span>
            </span>
          </div>

          {timeBonusEarned > 0 ? (
            <div className="rounded-lg border border-[#A7F3D0] bg-[#ECFDF5] px-4 py-3 text-xs sm:text-sm text-[#065F46] font-medium tabular-nums">
              ¡Nuevo récord de tiempo! Hiciste{' '}
              <strong>{formatDuration(matchDurationMs)}</strong> y superaste el
              tiempo anterior ({formatDuration(previousMaxTimeMs)}). Ganaste{' '}
              <strong>+900 000 puntos</strong>.
            </div>
          ) : previousMaxTimeMs > 0 ? (
            <div className="rounded-lg border border-[#E2E5EA] bg-[#F5F6F8] px-4 py-3 text-xs sm:text-sm text-[#4B5563] tabular-nums">
              Tiempo máximo registrado:{' '}
              <strong className="font-mono text-[#121417]">
                {formatDuration(previousMaxTimeMs)}
              </strong>
              . Si logras más tiempo en una partida, ganas{' '}
              <strong className="text-[#121417]">900 000 puntos</strong> extra.
            </div>
          ) : (
            <div className="rounded-lg border border-[#E2E5EA] bg-[#F5F6F8] px-4 py-3 text-xs sm:text-sm text-[#4B5563] tabular-nums">
              Primer tiempo guardado en el Top (
              <strong className="font-mono text-[#121417]">
                {formatDuration(matchDurationMs)}
              </strong>
              ). Si en tu próxima partida haces más tiempo, ganas{' '}
              <strong className="text-[#121417]">900 000 puntos</strong>.
            </div>
          )}

          <div className="border border-[#E2E5EA] rounded-xl overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#F5F6F8] border-b border-[#E2E5EA] text-xs font-semibold text-[#5A6270]">
                  <th className="py-2.5 px-4 whitespace-nowrap">Top</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">Tiempo hecho</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">Modo</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">Puntos</th>
                  <th className="py-2.5 px-4 whitespace-nowrap text-right">
                    Fecha
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECEEF2] tabular-nums">
                {topTimes.map((entry, idx) => {
                  const isCurrent = entry.id === currentTimeEntryId;
                  const dateLabel = new Date(entry.achievedAt).toLocaleDateString(
                    'es-ES',
                    {
                      day: '2-digit',
                      month: '2-digit',
                      hour: '2-digit',
                      minute: '2-digit',
                    }
                  );

                  return (
                    <tr
                      key={entry.id}
                      className={
                        isCurrent
                          ? 'bg-[#F5F6F8] font-semibold text-[#121417]'
                          : 'bg-white text-[#121417]'
                      }
                    >
                      <td className="py-3 px-4 font-mono text-xs whitespace-nowrap">
                        #{idx + 1}
                      </td>
                      <td className="py-3 px-4 font-mono text-sm whitespace-nowrap">
                        {formatDuration(entry.durationMs)}
                        {isCurrent && (
                          <span className="ml-2 text-xs font-sans font-medium text-[#059669]">
                            (Esta partida)
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-xs text-[#4B5563] whitespace-nowrap">
                        {getModeLabel(entry.mode)} ·{' '}
                        {getDifficultyLabel(entry.difficulty)}
                      </td>
                      <td className="py-3 px-4 font-mono text-xs whitespace-nowrap">
                        {entry.score.toLocaleString('es-ES')} pts
                        {entry.bonusEarned > 0 && (
                          <span className="ml-1.5 text-[#059669] font-semibold">
                            (+900.000)
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-xs text-[#5A6270] text-right whitespace-nowrap">
                        {dateLabel}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Round-by-round Swatch Breakdown */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h2 className="text-base font-semibold text-[#121417]">
              Desglose cromático de la partida
            </h2>
            {history.length > 0 && (
              <button
                type="button"
                onClick={handleCopyPalette}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#121417] bg-[#F5F6F8] hover:bg-[#EAECEF] border border-[#E2E5EA] rounded-lg transition-colors cursor-pointer"
              >
                {paletteCopied ? (
                  <Check className="w-3.5 h-3.5 text-[#059669]" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>{paletteCopied ? 'Paleta copiada' : 'Copiar paleta'}</span>
              </button>
            )}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {history.map((item) => {
              const ink = getContrastInk(item.target.rgb);
              return (
                <div
                  key={`${item.roundNumber}-${item.target.id}`}
                  className="border border-[#E2E5EA] rounded-lg overflow-hidden bg-white"
                >
                  <div
                    className="h-20 p-2.5 flex items-start justify-between"
                    style={{ backgroundColor: item.target.hex, color: ink }}
                  >
                    <span className="font-mono text-[11px] font-semibold tabular-nums opacity-85">
                      #{String(item.roundNumber).padStart(2, '0')}
                    </span>
                    <span className="inline-flex items-center justify-center w-5 h-5 rounded bg-black/15">
                      {item.isCorrect ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : (
                        <X className="w-3.5 h-3.5" />
                      )}
                    </span>
                  </div>
                  <div className="p-2.5">
                    <p className="text-xs font-semibold text-[#121417] truncate">
                      {item.target.name}
                    </p>
                    <p className="font-mono text-[11px] text-[#5A6270] tabular-nums mt-0.5">
                      {item.target.hex}
                    </p>
                    <p className="text-[11px] text-[#5A6270] tabular-nums mt-1">
                      {item.isCorrect
                        ? `+${item.pointsEarned} pts`
                        : item.accuracyPercent !== undefined
                        ? `${item.accuracyPercent}% sim.`
                        : 'Fallo'}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </main>
  );
}
