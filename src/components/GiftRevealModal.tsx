import {
  CheckCircle2,
  Crown,
  Gift,
  Lightbulb,
  Radar,
  Shield,
  Sparkles,
  Unlock,
  X,
  Zap,
} from 'lucide-react';
import { useState } from 'react';
import type { ActivePlayerGift } from '../types/game';

type DisplayGiftPayload = ActivePlayerGift & {
  xpBoostCharges?: number;
  pointBoostCharges?: number;
};

interface GiftRevealModalProps {
  gift: DisplayGiftPayload;
  senderLabel?: string;
  headerLabel?: string;
  onClaimGift: (gift: ActivePlayerGift) => Promise<boolean>;
  onClose: () => void;
}

export function GiftRevealModal({
  gift,
  senderLabel,
  headerLabel,
  onClaimGift,
  onClose,
}: GiftRevealModalProps) {
  const [lockedSnapshot, setLockedSnapshot] = useState<DisplayGiftPayload>(gift);
  const [opened, setOpened] = useState(false);
  const [claiming, setClaiming] = useState(false);
  const [openingAnim, setOpeningAnim] = useState(false);
  const [claimError, setClaimError] = useState<string | null>(null);

  const activeGift = opened ? lockedSnapshot : gift;

  const handleOpenGift = async () => {
    if (claiming || opened || openingAnim) return;
    setClaiming(true);
    setClaimError(null);
    const snapshot = { ...gift };
    try {
      const ok = await onClaimGift(snapshot);
      if (ok) {
        setLockedSnapshot(snapshot);
        setOpeningAnim(true);
        window.setTimeout(() => {
          setOpeningAnim(false);
          setOpened(true);
        }, 720);
      } else {
        setClaimError('No se pudo abrir el regalo. Inténtalo de nuevo.');
      }
    } catch {
      setClaimError('No se pudo abrir el regalo. Inténtalo de nuevo.');
    } finally {
      setClaiming(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="gift-modal-title"
      className="fixed inset-0 z-[65] flex items-center justify-center bg-black/60 backdrop-blur-[3px] p-4"
    >
      <div className="w-full max-w-[460px] bg-white border-2 border-[#EC4899]/60 rounded-2xl p-6 sm:p-7 text-center space-y-5 shadow-2xl relative overflow-hidden">
        <div
          aria-hidden="true"
          className="h-1.5 w-full absolute top-0 left-0 bg-gradient-to-r from-[#EC4899] via-[#F59E0B] to-[#3B82F6]"
        />

        {opened && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar regalo"
            className="absolute top-3.5 right-3.5 p-1.5 rounded-lg text-[#5A6270] hover:text-[#121417] hover:bg-[#F5F6F8] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        {!opened ? (
          <>
            <div className="pt-2 flex flex-col items-center gap-3">
              <div className="relative">
                <div
                  className={`w-24 h-24 rounded-2xl bg-gradient-to-br from-[#FDF2F8] via-[#FCE7F3] to-[#FEF3C7] border-2 border-[#F472B6] flex items-center justify-center shadow-lg ${
                    openingAnim ? 'animate-crate-shake' : 'animate-bounce'
                  }`}
                >
                  <Gift className="w-12 h-12 text-[#DB2777]" />
                </div>
                <span className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-[#F59E0B] text-white flex items-center justify-center shadow">
                  <Sparkles className="w-4 h-4" />
                </span>
              </div>

              <div className="space-y-1">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#DB2777]">
                  {headerLabel ??
                    (senderLabel
                      ? `Regalo de ${senderLabel}`
                      : `Regalo #${activeGift.giftSeq} del propietario`)}
                </p>
                <h2
                  id="gift-modal-title"
                  className="text-2xl font-bold tracking-tight text-[#121417]"
                >
                  {openingAnim ? 'Abriendo caja regalo...' : '¡Tienes un regalo!'}
                </h2>
              </div>
            </div>

            <div className="bg-[#FDF2F8] border border-[#FBCFE8] rounded-xl p-4 text-sm text-[#831843] leading-relaxed">
              &ldquo;{activeGift.message}&rdquo;
            </div>

            {claimError && (
              <p className="text-xs font-medium text-[#DC2626]">{claimError}</p>
            )}

            <button
              type="button"
              onClick={() => void handleOpenGift()}
              disabled={claiming || openingAnim}
              className="w-full py-3 px-5 inline-flex items-center justify-center gap-2 text-sm font-bold text-white bg-gradient-to-r from-[#DB2777] to-[#EC4899] hover:from-[#BE185D] hover:to-[#DB2777] rounded-xl shadow-md transition-all active:scale-[0.98] cursor-pointer disabled:opacity-60"
            >
              <Gift className="w-4 h-4" />
              <span>
                {openingAnim
                  ? 'Abriendo regalo...'
                  : claiming
                  ? 'Preparando...'
                  : 'Abrir regalo'}
              </span>
            </button>
          </>
        ) : (
          <>
            <div className="pt-1 flex flex-col items-center gap-2.5">
              <div className="w-14 h-14 rounded-2xl bg-[#ECFDF5] border border-[#A7F3D0] text-[#059669] flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#059669]">
                  Recompensa entregada
                </p>
                <h2
                  id="gift-modal-title"
                  className="text-2xl font-bold tracking-tight text-[#121417]"
                >
                  ¡Regalo abierto!
                </h2>
              </div>
            </div>

            <p className="text-xs text-[#5A6270] italic">
              &ldquo;{activeGift.message}&rdquo;
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-left">
              {activeGift.points > 0 && (
                <div className="p-3 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] flex items-center gap-2.5">
                  <Sparkles className="w-4 h-4 text-[#D97706] shrink-0" />
                  <div>
                    <p className="text-[11px] text-[#92400E]">Puntos</p>
                    <p className="text-sm font-bold font-mono text-[#121417] tabular-nums">
                      +{activeGift.points.toLocaleString('es-ES')} pts
                    </p>
                  </div>
                </div>
              )}

              {activeGift.xp > 0 && (
                <div className="p-3 rounded-xl bg-[#F5F3FF] border border-[#DDD6FE] flex items-center gap-2.5">
                  <Zap className="w-4 h-4 text-[#7C3AED] shrink-0" />
                  <div>
                    <p className="text-[11px] text-[#5B21B6]">Experiencia</p>
                    <p className="text-sm font-bold font-mono text-[#121417] tabular-nums">
                      +{activeGift.xp.toLocaleString('es-ES')} XP
                    </p>
                  </div>
                </div>
              )}

              {activeGift.freeHints > 0 && (
                <div className="p-3 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] flex items-center gap-2.5">
                  <Lightbulb className="w-4 h-4 text-[#2563EB] shrink-0" />
                  <div>
                    <p className="text-[11px] text-[#1E40AF]">Pistas gratis</p>
                    <p className="text-sm font-bold font-mono text-[#121417]">
                      ×{activeGift.freeHints}
                    </p>
                  </div>
                </div>
              )}

              {activeGift.streakShields > 0 && (
                <div className="p-3 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] flex items-center gap-2.5">
                  <Shield className="w-4 h-4 text-[#059669] shrink-0" />
                  <div>
                    <p className="text-[11px] text-[#065F46]">Escudos</p>
                    <p className="text-sm font-bold font-mono text-[#121417]">
                      ×{activeGift.streakShields}
                    </p>
                  </div>
                </div>
              )}

              {activeGift.eliminators > 0 && (
                <div className="p-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] flex items-center gap-2.5">
                  <Zap className="w-4 h-4 text-[#DC2626] shrink-0" />
                  <div>
                    <p className="text-[11px] text-[#991B1B]">Eliminadores</p>
                    <p className="text-sm font-bold font-mono text-[#121417]">
                      ×{activeGift.eliminators}
                    </p>
                  </div>
                </div>
              )}

              {(activeGift.xpBoostCharges ?? 0) > 0 && (
                <div className="p-3 rounded-xl bg-[#F5F3FF] border border-[#DDD6FE] flex items-center gap-2.5">
                  <Sparkles className="w-4 h-4 text-[#7C3AED] shrink-0" />
                  <div>
                    <p className="text-[11px] text-[#5B21B6]">Doble XP</p>
                    <p className="text-sm font-bold font-mono text-[#121417]">
                      ×{activeGift.xpBoostCharges}
                    </p>
                  </div>
                </div>
              )}

              {(activeGift.pointBoostCharges ?? 0) > 0 && (
                <div className="p-3 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] flex items-center gap-2.5">
                  <Zap className="w-4 h-4 text-[#059669] shrink-0" />
                  <div>
                    <p className="text-[11px] text-[#065F46]">+50% Puntos</p>
                    <p className="text-sm font-bold font-mono text-[#121417]">
                      ×{activeGift.pointBoostCharges}
                    </p>
                  </div>
                </div>
              )}

              {activeGift.unlockVip && (
                <div className="p-3 rounded-xl bg-[#FFFBEB] border border-[#FCD34D] flex items-center gap-2.5">
                  <Crown className="w-4 h-4 text-[#D97706] shrink-0" />
                  <div>
                    <p className="text-[11px] text-[#92400E]">Especial</p>
                    <p className="text-sm font-bold text-[#121417]">
                      VIP activado
                    </p>
                  </div>
                </div>
              )}

              {activeGift.unlockLiveDelta && (
                <div className="p-3 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] flex items-center gap-2.5">
                  <Radar className="w-4 h-4 text-[#2563EB] shrink-0" />
                  <div>
                    <p className="text-[11px] text-[#1E40AF]">Mejora</p>
                    <p className="text-sm font-bold text-[#121417]">
                      Medidor ΔE
                    </p>
                  </div>
                </div>
              )}

              {activeGift.unlockAdmin && (
                <div className="p-3 rounded-xl bg-[#F5F6F8] border border-[#E2E5EA] flex items-center gap-2.5">
                  <Unlock className="w-4 h-4 text-[#121417] shrink-0" />
                  <div>
                    <p className="text-[11px] text-[#5A6270]">Desbloqueo</p>
                    <p className="text-sm font-bold text-[#121417]">
                      Admin Panel
                    </p>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-xl transition-colors cursor-pointer"
            >
              ¡Genial, continuar!
            </button>
          </>
        )}
      </div>
    </div>
  );
}
