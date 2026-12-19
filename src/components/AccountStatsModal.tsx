import type { User } from 'firebase/auth';
import {
  Award,
  Bomb,
  Check,
  Copy,
  Crown,
  Flame,
  Lightbulb,
  Shield,
  Sparkles,
  TrendingUp,
  X,
} from 'lucide-react';
import { useState } from 'react';
import type { PlayerStats, VerifiedPlayerEntry } from '../types/game';
import { ACHIEVEMENTS, getUnlockedAchievements } from '../utils/achievements';
import { xpForNextLevel } from '../utils/level';
import { VerificationBadge } from './VerificationBadge';

interface AccountStatsModalProps {
  authUser: User;
  stats: PlayerStats;
  verificationBadge?: VerifiedPlayerEntry | null;
  onClose: () => void;
  onOpenArchive: () => void;
  onSignOut: () => void;
}

export function AccountStatsModal({
  authUser,
  stats,
  verificationBadge = null,
  onClose,
  onOpenArchive,
  onSignOut,
}: AccountStatsModalProps) {
  const neededXp = xpForNextLevel(stats.level);
  const xpPercent = Math.min(
    100,
    Math.round((Math.min(stats.xp, neededXp) / neededXp) * 100)
  );
  const accuracy =
    stats.totalRounds > 0
      ? Math.round((stats.correctRounds / stats.totalRounds) * 100)
      : 0;
  const userLabel = authUser.displayName || authUser.email || 'Jugador';
  const resolvedEmail =
    authUser.email ||
    authUser.providerData?.find((p) => Boolean(p.email))?.email ||
    '';
  const unlockedCount = getUnlockedAchievements(stats).length;
  const [copiedField, setCopiedField] = useState<'email' | 'uid' | null>(null);

  const handleCopy = (field: 'email' | 'uid', value: string) => {
    if (!value) return;
    navigator.clipboard
      ?.writeText(value)
      .then(() => {
        setCopiedField(field);
        window.setTimeout(() => setCopiedField(null), 1600);
      })
      .catch(() => {});
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Estadísticas de tu cuenta"
    >
      <div className="w-full max-w-[560px] bg-white border border-[#E2E5EA] rounded-2xl overflow-hidden shadow-xl animate-croma-fade-up">
        {/* Header */}
        <div className="bg-[#121417] text-white p-6 flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            {authUser.photoURL ? (
              <img
                src={authUser.photoURL}
                alt={userLabel}
                referrerPolicy="no-referrer"
                className={`w-12 h-12 rounded-full object-cover shrink-0 ${
                  stats.vipUnlocked
                    ? 'ring-3 ring-[#FBBC05]'
                    : 'border border-white/20'
                }`}
              />
            ) : (
              <div
                className={`w-12 h-12 rounded-full bg-[#4285F4] text-white font-bold text-lg flex items-center justify-center shrink-0 ${
                  stats.vipUnlocked ? 'ring-3 ring-[#FBBC05]' : ''
                }`}
              >
                {userLabel.charAt(0).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-bold text-white truncate">
                  {userLabel}
                </h2>
                {verificationBadge && (
                  <VerificationBadge
                    badge={verificationBadge}
                    size="sm"
                    showLabel
                    onDark
                  />
                )}
                {stats.vipUnlocked && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold bg-[#FBBC05] text-[#121417] rounded">
                    <Crown className="w-3 h-3" />
                    <span>VIP</span>
                  </span>
                )}
              </div>
              {resolvedEmail && (
                <div className="flex items-center gap-1.5 mt-0.5">
                  <p className="text-xs text-[#A1A7B3] truncate">
                    {resolvedEmail}
                  </p>
                  <button
                    type="button"
                    onClick={() => handleCopy('email', resolvedEmail)}
                    title="Copiar correo"
                    className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-medium text-[#D1D5DB] hover:text-white bg-white/10 hover:bg-white/20 rounded transition-colors shrink-0 cursor-pointer"
                  >
                    {copiedField === 'email' ? (
                      <Check className="w-2.5 h-2.5 text-[#34A853]" />
                    ) : (
                      <Copy className="w-2.5 h-2.5" />
                    )}
                    <span>{copiedField === 'email' ? 'Copiado' : 'Correo'}</span>
                  </button>
                </div>
              )}
              <div className="flex items-center gap-1.5 mt-1">
                <p className="text-[11px] font-mono text-[#8B93A1] truncate">
                  UID: {authUser.uid}
                </p>
                <button
                  type="button"
                  onClick={() => handleCopy('uid', authUser.uid)}
                  title="Copiar UID"
                  className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-medium text-[#D1D5DB] hover:text-white bg-white/10 hover:bg-white/20 rounded transition-colors shrink-0 cursor-pointer"
                >
                  {copiedField === 'uid' ? (
                    <Check className="w-2.5 h-2.5 text-[#34A853]" />
                  ) : (
                    <Copy className="w-2.5 h-2.5" />
                  )}
                  <span>{copiedField === 'uid' ? 'Copiado' : 'UID'}</span>
                </button>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar estadísticas"
            className="p-1.5 rounded-lg text-[#A1A7B3] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {/* Level & XP Bar */}
          <div className="bg-[#F5F6F8] border border-[#E2E5EA] rounded-xl p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#121417]">
                <Award className="w-4 h-4 text-[#4285F4]" />
                <span>Nivel {stats.level}</span>
              </span>
              <span className="font-mono text-xs text-[#5A6270] tabular-nums">
                {stats.xp.toLocaleString('es-ES')} /{' '}
                {neededXp.toLocaleString('es-ES')} XP
              </span>
            </div>
            <div className="h-2.5 w-full bg-[#E2E5EA] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#4285F4] transition-all duration-300"
                style={{ width: `${xpPercent}%` }}
              />
            </div>
          </div>

          {/* Highlighted Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 tabular-nums">
            <div className="p-3.5 rounded-xl bg-white border border-[#E2E5EA]">
              <p className="text-xs text-[#5A6270] flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 text-[#EA4335]" />
                <span>Mejor racha</span>
              </p>
              <p className="text-xl font-bold text-[#121417] mt-1">
                {stats.bestStreak} de racha
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-white border border-[#E2E5EA]">
              <p className="text-xs text-[#5A6270]">Nivel actual</p>
              <p className="text-xl font-bold text-[#121417] mt-1">
                Nivel {stats.level}
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-white border border-[#E2E5EA]">
              <p className="text-xs text-[#5A6270]">Récord puntos</p>
              <p className="text-xl font-bold text-[#121417] mt-1">
                {stats.bestScore.toLocaleString('es-ES')}
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-white border border-[#E2E5EA]">
              <p className="text-xs text-[#5A6270]">Logros</p>
              <p className="text-xl font-bold text-[#121417] mt-1">
                {unlockedCount} / {ACHIEVEMENTS.length}
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-white border border-[#E2E5EA]">
              <p className="text-xs text-[#5A6270]">Precisión</p>
              <p className="text-xl font-bold text-[#121417] mt-1">
                {accuracy}%
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-white border border-[#E2E5EA]">
              <p className="text-xs text-[#5A6270]">Saldo Tienda</p>
              <p className="text-xl font-bold text-[#121417] mt-1">
                {stats.pointsBalance.toLocaleString('es-ES')} pts
              </p>
            </div>
          </div>

          {/* Inventory Summary */}
          <div className="pt-3 border-t border-[#ECEEF2] space-y-2">
            <p className="text-xs font-semibold text-[#5A6270]">
              Objetos de tu cuenta
            </p>
            <div className="flex flex-wrap gap-2 text-xs text-[#121417] tabular-nums">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#F5F6F8] rounded-md">
                <Lightbulb className="w-3.5 h-3.5 text-[#5A6270]" />
                <span>Pistas: {stats.freeHints}</span>
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#F5F6F8] rounded-md">
                <Shield className="w-3.5 h-3.5 text-[#5A6270]" />
                <span>Escudos: {stats.streakShields}</span>
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#F5F6F8] rounded-md">
                <Bomb className="w-3.5 h-3.5 text-[#5A6270]" />
                <span>50/50: {stats.eliminators}</span>
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#F5F6F8] rounded-md">
                <Sparkles className="w-3.5 h-3.5 text-[#5A6270]" />
                <span>Doble XP: {stats.xpBoostCharges}</span>
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#F5F6F8] rounded-md">
                <TrendingUp className="w-3.5 h-3.5 text-[#5A6270]" />
                <span>+50% pts: {stats.pointBoostCharges}</span>
              </span>
            </div>
          </div>

          {/* Footer actions */}
          <div className="pt-3 border-t border-[#ECEEF2] flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                onClose();
                onSignOut();
              }}
              className="text-xs font-medium text-[#DC2626] hover:underline cursor-pointer"
            >
              Cerrar sesión
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenArchive();
                }}
                className="px-4 py-2 text-xs font-medium text-[#121417] bg-[#F5F6F8] hover:bg-[#EAECEF] rounded-lg transition-colors cursor-pointer"
              >
                Ver Archivo completo
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg transition-colors cursor-pointer"
              >
                Listo
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
