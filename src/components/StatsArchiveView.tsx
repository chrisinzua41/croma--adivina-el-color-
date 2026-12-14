import { Check, Copy, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { PlayerStats } from '../types/game';
import { getContrastInk } from '../utils/colorEngine';

interface StatsArchiveViewProps {
  stats: PlayerStats;
  onResetStats: () => void;
  onStartGame: () => void;
}

export function StatsArchiveView({
  stats,
  onResetStats,
  onStartGame,
}: StatsArchiveViewProps) {
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const accuracy =
    stats.totalRounds > 0
      ? Math.round((stats.correctRounds / stats.totalRounds) * 100)
      : 0;

  const handleCopyHex = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
      setCopiedHex(hex);
      window.setTimeout(() => {
        setCopiedHex((prev) => (prev === hex ? null : prev));
      }, 1500);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <main className="max-w-[1040px] mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-[#E2E5EA]">
        <div>
          <p className="text-xs font-medium text-[#5A6270] mb-1">
            Registro personal
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-[#121417]">
            Archivo cromático
          </h1>
        </div>

        <div className="flex items-center gap-3">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              disabled={stats.gamesPlayed === 0 && stats.discoveredColors.length === 0}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#5A6270] hover:text-[#DC2626] bg-white border border-[#E2E5EA] rounded-lg transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Borrar historial</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetStats();
                  setConfirmReset(false);
                }}
                className="px-3.5 py-2 text-xs font-semibold text-white bg-[#DC2626] hover:bg-[#B91C1C] rounded-lg transition-colors cursor-pointer"
              >
                Confirmar borrado
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-2 text-xs font-medium text-[#121417] bg-white border border-[#E2E5EA] rounded-lg hover:bg-[#F5F6F8] cursor-pointer"
              >
                Cancelar
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Lifetime Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 bg-white border border-[#E2E5EA] rounded-xl p-5 sm:p-6 tabular-nums">
        <div>
          <p className="text-xs text-[#5A6270]">Partidas</p>
          <p className="text-2xl font-bold text-[#121417] mt-1">
            {stats.gamesPlayed}
          </p>
        </div>
        <div>
          <p className="text-xs text-[#5A6270]">Récord puntos</p>
          <p className="text-2xl font-bold text-[#121417] mt-1">
            {stats.bestScore}
          </p>
        </div>
        <div>
          <p className="text-xs text-[#5A6270]">Mejor racha</p>
          <p className="text-2xl font-bold text-[#121417] mt-1">
            {stats.bestStreak}
          </p>
        </div>
        <div>
          <p className="text-xs text-[#5A6270]">Precisión global</p>
          <p className="text-2xl font-bold text-[#121417] mt-1">{accuracy}%</p>
        </div>
        <div>
          <p className="text-xs text-[#5A6270]">Mejor Mezcla Lab</p>
          <p className="text-2xl font-bold text-[#121417] mt-1">
            {stats.bestMixerAccuracy}%
          </p>
        </div>
      </div>

      {/* Discovered Swatches Grid */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-[#121417]">
            Muestras acertadas recientes ({stats.discoveredColors.length})
          </h2>
          <span className="text-xs text-[#5A6270]">
            Pulsa cualquier muestra para copiar su HEX
          </span>
        </div>

        {stats.discoveredColors.length === 0 ? (
          <div className="bg-white border border-[#E2E5EA] rounded-xl p-10 text-center">
            <p className="text-sm text-[#5A6270] mb-4">
              Todavía no has archivado muestras. Acierta colores en cualquier modo
              para coleccionar sus fichas técnicas aquí.
            </p>
            <button
              type="button"
              onClick={onStartGame}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#121417] rounded-lg hover:bg-[#2A2F38] transition-colors cursor-pointer"
            >
              Empezar a jugar
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3.5">
            {stats.discoveredColors.map((item) => {
              const hexVal = item.hex.replace('#', '');
              const r = Number.parseInt(hexVal.slice(0, 2), 16) || 0;
              const g = Number.parseInt(hexVal.slice(2, 4), 16) || 0;
              const b = Number.parseInt(hexVal.slice(4, 6), 16) || 0;
              const ink = getContrastInk({ r, g, b });
              const isCopied = copiedHex === item.hex;

              return (
                <button
                  key={item.hex}
                  type="button"
                  onClick={() => handleCopyHex(item.hex)}
                  className="text-left bg-white border border-[#E2E5EA] rounded-lg overflow-hidden hover:border-[#121417] transition-colors cursor-pointer group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#121417]"
                >
                  <div
                    className="h-24 p-2.5 flex items-start justify-end"
                    style={{ backgroundColor: item.hex, color: ink }}
                  >
                    <span className="opacity-75 group-hover:opacity-100 transition-opacity">
                      {isCopied ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </span>
                  </div>
                  <div className="p-2.5">
                    <p className="text-xs font-semibold text-[#121417] truncate">
                      {item.name}
                    </p>
                    <p className="font-mono text-[11px] text-[#5A6270] tabular-nums mt-0.5">
                      {isCopied ? 'Copiado' : item.hex}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
