import type { User } from 'firebase/auth';
import {
  Award,
  Clock,
  Crown,
  Flame,
  LogOut,
  ShoppingBag,
  Snowflake,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { GoogleGLogo } from './GoogleGLogo';
import { getDaysUntilChristmas } from './HolidayOverlay';

interface StudioStatusBarProps {
  pointsBalance: number;
  level: number;
  bestStreak: number;
  vipUnlocked: boolean;
  snowEnabled?: boolean;
  onToggleSnow?: () => void;
  authUser: User | null;
  authBusy: boolean;
  onOpenShop: () => void;
  onOpenAccountStats: () => void;
  onSignInGoogle: () => void;
  onSignOut: () => void;
}

export function StudioStatusBar({
  pointsBalance,
  level,
  bestStreak,
  vipUnlocked,
  snowEnabled = true,
  onToggleSnow,
  authUser,
  authBusy,
  onOpenShop,
  onOpenAccountStats,
  onSignInGoogle,
  onSignOut,
}: StudioStatusBarProps) {
  const [now, setNow] = useState(() => new Date());
  const christmasCountdown = useMemo(() => getDaysUntilChristmas(), []);

  useEffect(() => {
    const id = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const timeString = now.toLocaleTimeString('es-ES', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  const dateString = now.toLocaleDateString('es-ES', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });

  const userLabel =
    authUser?.displayName || authUser?.email || 'Jugador conectado';

  return (
    <div className="bg-white border-b border-[#C6DDD3]">
      <div className="max-w-[1140px] mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-3 text-xs text-[#3F594E] tabular-nums">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2">
            <Clock className="w-3.5 h-3.5 text-[#0F5132]" />
            <span className="font-mono font-semibold text-[#121417]">
              {timeString}
            </span>
            <span aria-hidden="true">·</span>
            <span className="capitalize">{dateString}</span>
          </div>
          <span aria-hidden="true" className="hidden sm:inline">
            ·
          </span>
          <span className="inline-flex items-center gap-1 font-semibold text-[#B91C1C]">
            <Snowflake className="w-3.5 h-3.5 text-[#B91C1C]" />
            <span>{christmasCountdown.label}</span>
          </span>
          <span aria-hidden="true" className="hidden sm:inline">
            ·
          </span>
          <span className="inline-flex items-center gap-1 font-semibold text-[#0F5132]">
            <Award className="w-3.5 h-3.5 text-[#D97706]" />
            <span>Nivel {level}</span>
          </span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1 font-medium text-[#121417]">
            <Flame className="w-3.5 h-3.5 text-[#B91C1C]" />
            <span>{bestStreak} de racha</span>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
          {onToggleSnow && (
            <button
              type="button"
              onClick={onToggleSnow}
              aria-pressed={snowEnabled}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold border transition-colors cursor-pointer ${
                snowEnabled
                  ? 'bg-[#0F5132] text-white border-[#0F5132]'
                  : 'bg-[#F4F8F6] text-[#3F594E] border-[#C6DDD3] hover:bg-[#E6F1EC]'
              }`}
              title="Activar o desactivar la nieve"
            >
              <Snowflake className="w-3 h-3" />
              <span>{snowEnabled ? 'Nieve ON' : 'Nieve'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onOpenShop}
            className="inline-flex items-center gap-1.5 font-medium text-[#0B3B2E] hover:underline underline-offset-2 cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-[#B91C1C]" />
            <span>Saldo: {pointsBalance.toLocaleString('es-ES')} puntos</span>
          </button>

          {authUser ? (
            <div className="inline-flex items-center gap-2 pl-2 border-l border-[#E2E5EA]">
              <button
                type="button"
                onClick={onOpenAccountStats}
                className="inline-flex items-center gap-2 px-2 py-1 rounded-md hover:bg-[#F5F6F8] transition-colors cursor-pointer"
                title="Ver estadísticas de tu cuenta"
              >
                {authUser.photoURL ? (
                  <img
                    src={authUser.photoURL}
                    alt={userLabel}
                    referrerPolicy="no-referrer"
                    className={`w-5 h-5 rounded-full object-cover ${
                      vipUnlocked
                        ? 'ring-2 ring-[#FBBC05]'
                        : 'border border-[#E2E5EA]'
                    }`}
                  />
                ) : (
                  <span
                    className={`w-5 h-5 rounded-full bg-[#4285F4] text-white text-[10px] font-bold flex items-center justify-center ${
                      vipUnlocked ? 'ring-2 ring-[#FBBC05]' : ''
                    }`}
                  >
                    {userLabel.charAt(0).toUpperCase()}
                  </span>
                )}
                {vipUnlocked && (
                  <Crown className="w-3.5 h-3.5 text-[#D97706] shrink-0" />
                )}
                <span className="font-medium text-[#121417] max-w-[130px] truncate">
                  {userLabel}
                </span>
                <span className="text-[11px] font-mono font-semibold text-[#4285F4]">
                  Nv.{level}
                </span>
              </button>
              <button
                type="button"
                onClick={onSignOut}
                disabled={authBusy}
                className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-[#5A6270] hover:text-[#121417] bg-[#F5F6F8] hover:bg-[#EAECEF] rounded-md transition-colors cursor-pointer disabled:opacity-50"
                title="Cerrar sesión"
              >
                <LogOut className="w-3 h-3" />
                <span>Salir</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onSignInGoogle}
              disabled={authBusy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#121417] bg-[#F5F6F8] hover:bg-[#EAECEF] border border-[#E2E5EA] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
            >
              <GoogleGLogo className="w-3.5 h-3.5 shrink-0" />
              <span>
                {authBusy ? 'Conectando...' : 'Iniciar sesión con Google'}
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
