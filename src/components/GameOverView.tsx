import { Check, RotateCcw, SlidersHorizontal, X } from 'lucide-react';
import type { GameMode, RoundResult } from '../types/game';
import { getContrastInk } from '../utils/colorEngine';

interface GameOverViewProps {
  mode: GameMode;
  score: number;
  bestStreakInMatch: number;
  isNewRecord: boolean;
  history: RoundResult[];
  onPlayAgain: () => void;
  onChangeMode: () => void;
}

export function GameOverView({
  mode,
  score,
  bestStreakInMatch,
  isNewRecord,
  history,
  onPlayAgain,
  onChangeMode,
}: GameOverViewProps) {
  const correctCount = history.filter((r) => r.isCorrect).length;
  const accuracy =
    history.length > 0 ? Math.round((correctCount / history.length) * 100) : 0;

  const modeLabel =
    mode === 'classic'
      ? 'Código a color'
      : mode === 'reverse'
      ? 'Color a código'
      : 'Mezcla Lab';

  return (
    <main className="max-w-[920px] mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <div className="bg-white border border-[#E2E5EA] rounded-xl p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-[#ECEEF2]">
          <div>
            <p className="text-xs font-medium text-[#5A6270] mb-1">
              Partida finalizada · {modeLabel}
              {isNewRecord ? ' · Nuevo récord personal' : ''}
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#121417]">
              {score} puntos
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onChangeMode}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#121417] bg-[#F5F6F8] hover:bg-[#EAECEF] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Cambiar modo</span>
            </button>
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
        <div className="grid grid-cols-3 gap-4 py-6 border-b border-[#ECEEF2] tabular-nums">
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
        </div>

        {/* Round-by-round Swatch Breakdown */}
        <div className="pt-6">
          <h2 className="text-base font-semibold text-[#121417] mb-4">
            Desglose cromático de la partida
          </h2>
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
