import type { User } from 'firebase/auth';
import {
  Award,
  Check,
  Copy,
  Crown,
  Flame,
  Lock,
  Trash2,
  Trophy,
} from 'lucide-react';
import { useState } from 'react';
import type { PlayerStats } from '../types/game';
import { ACHIEVEMENTS, getUnlockedAchievements } from '../utils/achievements';
import { getContrastInk } from '../utils/colorEngine';
import { xpForNextLevel } from '../utils/level';

interface StatsArchiveViewProps {
  stats: PlayerStats;
  authUser: User | null;
  onResetStats: () => void;
  onStartGame: () => void;
}

export function StatsArchiveView({
  stats,
  authUser,
  onResetStats,
  onStartGame,
}: StatsArchiveViewProps) {
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const accuracy =
    stats.totalRounds > 0
      ? Math.round((stats.correctRounds / stats.totalRounds) * 100)
      : 0;
  const neededXp = xpForNextLevel(stats.level);
  const xpPercent = Math.min(
    100,
    Math.round((Math.min(stats.xp, neededXp) / neededXp) * 100)
  );
  const userLabel =
    authUser?.displayName || authUser?.email || 'Jugador local';
  const unlockedList = getUnlockedAchievements(stats);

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
      <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-[#C6DDD3]">
        <div>
          <p className="text-xs font-semibold text-[#B91C1C] mb-1">
            Edición Navidad · Registro personal y 24 logros
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-[#0B3B2E]">
            Archivo cromático
          </h1>
        </div>

        <div className="flex items-center gap-3">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              disabled={
                stats.gamesPlayed === 0 && stats.discoveredColors.length === 0
              }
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

      {/* Account Level & Streak Profile */}
      <section className="bg-white border border-[#E2E5EA] rounded-xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex items-center gap-3.5">
          {authUser?.photoURL ? (
            <img
              src={authUser.photoURL}
              alt={userLabel}
              referrerPolicy="no-referrer"
              className={`w-12 h-12 rounded-full object-cover shrink-0 ${
                stats.vipUnlocked
                  ? 'ring-3 ring-[#FBBC05]'
                  : 'border border-[#E2E5EA]'
              }`}
            />
          ) : (
            <div
              className={`w-12 h-12 rounded-full bg-[#121417] text-white font-bold text-lg flex items-center justify-center shrink-0 ${
                stats.vipUnlocked ? 'ring-3 ring-[#FBBC05]' : ''
              }`}
            >
              {userLabel.charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-[#121417]">
                {userLabel}
              </h2>
              {stats.vipUnlocked && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold bg-[#FBBC05] text-[#121417] rounded">
                  <Crown className="w-3 h-3" />
                  <span>VIP</span>
                </span>
              )}
            </div>
            <p className="text-xs text-[#5A6270] mt-0.5">
              {authUser
                ? 'Cuenta sincronizada con Google'
                : 'Progreso guardado en este dispositivo'}
            </p>
          </div>
        </div>

        <div className="flex-1 max-w-md space-y-2">
          <div className="flex items-center justify-between text-xs tabular-nums">
            <span className="inline-flex items-center gap-1.5 font-bold text-[#121417]">
              <Award className="w-4 h-4 text-[#4285F4]" />
              <span>Nivel {stats.level}</span>
            </span>
            <span className="inline-flex items-center gap-1 font-semibold text-[#121417]">
              <Flame className="w-3.5 h-3.5 text-[#EA4335]" />
              <span>{stats.bestStreak} de racha</span>
            </span>
            <span className="font-mono text-[#5A6270]">
              {stats.xp} / {neededXp} XP
            </span>
          </div>
          <div className="h-2.5 w-full bg-[#F5F6F8] rounded-full overflow-hidden border border-[#E2E5EA]">
            <div
              className="h-full bg-[#4285F4] transition-all duration-300"
              style={{ width: `${xpPercent}%` }}
            />
          </div>
        </div>
      </section>

      {/* Lifetime Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-6 gap-4 bg-white border border-[#E2E5EA] rounded-xl p-5 sm:p-6 tabular-nums">
        <div>
          <p className="text-xs text-[#5A6270]">Nivel</p>
          <p className="text-2xl font-bold text-[#121417] mt-1">
            {stats.level}
          </p>
        </div>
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

      {/* Achievements Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Trophy className="w-4 h-4 text-[#121417]" />
            <h2 className="text-lg font-semibold text-[#121417]">
              Logros de estudio ({unlockedList.length} / {ACHIEVEMENTS.length})
            </h2>
          </div>
          <span className="text-xs text-[#5A6270]">
            Se desbloquean automáticamente al cumplir metas
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {ACHIEVEMENTS.map((ach) => {
            const unlocked = ach.isUnlocked(stats);
            return (
              <div
                key={ach.id}
                className={`rounded-xl border p-4 space-y-2 transition-colors ${
                  unlocked
                    ? 'bg-white border-[#121417]'
                    : 'bg-[#F5F6F8] border-[#E2E5EA] opacity-75'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                      unlocked
                        ? 'bg-[#121417] text-[#FBBC05]'
                        : 'bg-white border border-[#E2E5EA] text-[#9CA3AF]'
                    }`}
                  >
                    {unlocked ? (
                      <Check className="w-4 h-4" />
                    ) : (
                      <Lock className="w-3.5 h-3.5" />
                    )}
                  </span>
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                      unlocked
                        ? 'bg-[#ECFDF5] text-[#059669]'
                        : 'bg-white text-[#5A6270]'
                    }`}
                  >
                    {unlocked ? 'Completado' : 'Bloqueado'}
                  </span>
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#121417]">
                    {ach.title}
                  </p>
                  <p className="text-xs text-[#5A6270] mt-0.5 leading-snug">
                    {ach.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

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
