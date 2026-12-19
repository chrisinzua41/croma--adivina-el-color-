import {
  Bomb,
  CheckCircle2,
  Coins,
  Crown,
  Lightbulb,
  Palette,
  RotateCw,
  Shield,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import type { CSSProperties } from 'react';
import { useEffect, useRef, useState } from 'react';
import { playCrateShakeSound, playVictorySound } from '../utils/sound';

export type CrateTierId =
  | 'crate_basic'
  | 'crate_elite'
  | 'crate_mythic'
  | 'crate_cosmic'
  | 'crate_legendary'
  | 'crate_christmas';

export interface CrateRewardItem {
  label: string;
  value: string;
  tone: 'amber' | 'violet' | 'blue' | 'emerald' | 'red' | 'cyan';
  iconType: 'points' | 'xp' | 'hint' | 'shield' | 'bomb' | 'boost' | 'theme';
  swatchColor?: string;
}

export interface CrateOpenResult {
  openId: string;
  crateId: CrateTierId;
  crateName: string;
  price: number;
  headline: string;
  rarityLabel: string;
  items: CrateRewardItem[];
}

interface CrateOpenModalProps {
  result: CrateOpenResult;
  pointsBalance: number;
  soundEnabled: boolean;
  onOpenAnother: (crateId: CrateTierId) => void;
  onClose: () => void;
}

type AnimationPhase = 'shaking' | 'opening' | 'revealed';

const CRATE_STYLES: Record<
  CrateTierId,
  {
    bodyBg: string;
    lidBg: string;
    trimBg: string;
    claspBg: string;
    glowColor: string;
    borderAccent: string;
    particleColors: string[];
  }
> = {
  crate_basic: {
    bodyBg: '#1F2937',
    lidBg: '#374151',
    trimBg: '#60A5FA',
    claspBg: '#93C5FD',
    glowColor: 'rgba(66, 133, 244, 0.35)',
    borderAccent: 'border-[#3B82F6]/40',
    particleColors: ['#4285F4', '#EA4335', '#FBBC05', '#34A853'],
  },
  crate_elite: {
    bodyBg: '#78350F',
    lidBg: '#B45309',
    trimBg: '#FBBF24',
    claspBg: '#FDE68A',
    glowColor: 'rgba(245, 158, 11, 0.45)',
    borderAccent: 'border-[#F59E0B]/50',
    particleColors: ['#FBBF24', '#F59E0B', '#FDE68A', '#FFFFFF'],
  },
  crate_mythic: {
    bodyBg: '#4C1D95',
    lidBg: '#6D28D9',
    trimBg: '#C084FC',
    claspBg: '#F3E8FF',
    glowColor: 'rgba(168, 85, 247, 0.45)',
    borderAccent: 'border-[#A855F7]/55',
    particleColors: ['#C084FC', '#EC4899', '#38BDF8', '#FBBF24'],
  },
  crate_cosmic: {
    bodyBg: '#0F172A',
    lidBg: '#1E293B',
    trimBg: '#38BDF8',
    claspBg: '#BAE6FD',
    glowColor: 'rgba(56, 189, 248, 0.48)',
    borderAccent: 'border-[#38BDF8]/60',
    particleColors: ['#38BDF8', '#818CF8', '#34D399', '#F472B6'],
  },
  crate_legendary: {
    bodyBg: '#881337',
    lidBg: '#BE123C',
    trimBg: '#FBBF24',
    claspBg: '#FEF3C7',
    glowColor: 'rgba(244, 63, 94, 0.5)',
    borderAccent: 'border-[#FB7185]/60',
    particleColors: ['#FB7185', '#FBBF24', '#FDE68A', '#FFFFFF'],
  },
  crate_christmas: {
    bodyBg: '#0B3B2E',
    lidBg: '#B91C1C',
    trimBg: '#FBBF24',
    claspBg: '#FEF3C7',
    glowColor: 'rgba(185, 28, 28, 0.45)',
    borderAccent: 'border-[#0F5132]/50',
    particleColors: ['#B91C1C', '#0F5132', '#FBBF24', '#FFFFFF', '#38BDF8'],
  },
};

const PARTICLES = [
  { tx: '-74px', ty: '-86px', rot: '-140deg', delay: '0ms', size: 10 },
  { tx: '-42px', ty: '-104px', rot: '120deg', delay: '40ms', size: 8 },
  { tx: '-14px', ty: '-112px', rot: '-90deg', delay: '70ms', size: 11 },
  { tx: '22px', ty: '-108px', rot: '150deg', delay: '30ms', size: 9 },
  { tx: '58px', ty: '-94px', rot: '185deg', delay: '60ms', size: 10 },
  { tx: '82px', ty: '-72px', rot: '-170deg', delay: '90ms', size: 8 },
  { tx: '-64px', ty: '-48px', rot: '95deg', delay: '100ms', size: 7 },
  { tx: '68px', ty: '-46px', rot: '-110deg', delay: '110ms', size: 8 },
];

const ITEM_TONES: Record<
  CrateRewardItem['tone'],
  { cardBg: string; iconColor: string; labelColor: string }
> = {
  amber: {
    cardBg: 'bg-[#FFFBEB] border-[#FDE68A]',
    iconColor: 'text-[#D97706]',
    labelColor: 'text-[#92400E]',
  },
  violet: {
    cardBg: 'bg-[#F5F3FF] border-[#DDD6FE]',
    iconColor: 'text-[#7C3AED]',
    labelColor: 'text-[#5B21B6]',
  },
  blue: {
    cardBg: 'bg-[#EFF6FF] border-[#BFDBFE]',
    iconColor: 'text-[#2563EB]',
    labelColor: 'text-[#1E40AF]',
  },
  emerald: {
    cardBg: 'bg-[#ECFDF5] border-[#A7F3D0]',
    iconColor: 'text-[#059669]',
    labelColor: 'text-[#065F46]',
  },
  red: {
    cardBg: 'bg-[#FEF2F2] border-[#FECACA]',
    iconColor: 'text-[#DC2626]',
    labelColor: 'text-[#991B1B]',
  },
  cyan: {
    cardBg: 'bg-[#ECFEFF] border-[#A5F3FC]',
    iconColor: 'text-[#0891B2]',
    labelColor: 'text-[#155E75]',
  },
};

function renderRewardIcon(type: CrateRewardItem['iconType'], className: string) {
  switch (type) {
    case 'points':
      return <Coins className={className} />;
    case 'xp':
      return <Zap className={className} />;
    case 'hint':
      return <Lightbulb className={className} />;
    case 'shield':
      return <Shield className={className} />;
    case 'bomb':
      return <Bomb className={className} />;
    case 'boost':
      return <Sparkles className={className} />;
    case 'theme':
      return <Palette className={className} />;
  }
}

export function CrateOpenModal({
  result,
  pointsBalance,
  soundEnabled,
  onOpenAnother,
  onClose,
}: CrateOpenModalProps) {
  const [phase, setPhase] = useState<AnimationPhase>('shaking');
  const playedRevealSoundRef = useRef(false);

  const style = CRATE_STYLES[result.crateId];
  const canOpenAnother = pointsBalance >= result.price;

  useEffect(() => {
    setPhase('shaking');
    playedRevealSoundRef.current = false;

    if (soundEnabled) {
      playCrateShakeSound();
    }

    const openTimer = window.setTimeout(() => {
      setPhase('opening');
      if (soundEnabled && !playedRevealSoundRef.current) {
        playedRevealSoundRef.current = true;
        playVictorySound();
      }
    }, 880);

    const revealTimer = window.setTimeout(() => {
      setPhase('revealed');
    }, 1360);

    return () => {
      window.clearTimeout(openTimer);
      window.clearTimeout(revealTimer);
    };
  }, [result.openId, soundEnabled]);

  const handleSkipAnimation = () => {
    if (phase === 'revealed') return;
    if (soundEnabled && !playedRevealSoundRef.current) {
      playedRevealSoundRef.current = true;
      playVictorySound();
    }
    setPhase('revealed');
  };

  const isLidOpen = phase === 'opening' || phase === 'revealed';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="crate-open-title"
      className="fixed inset-0 z-[75] flex items-center justify-center bg-black/65 backdrop-blur-[3px] p-4"
    >
      <div
        className={`w-full max-w-[490px] bg-white border-2 ${style.borderAccent} rounded-2xl p-6 sm:p-7 text-center space-y-5 shadow-2xl relative overflow-hidden`}
      >
        {phase === 'revealed' && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar resultados de la caja"
            className="absolute top-3.5 right-3.5 p-1.5 rounded-lg text-[#5A6270] hover:text-[#121417] hover:bg-[#F5F6F8] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        {/* Animated Chest / Crate Stage */}
        <div className="pt-3 pb-1 flex flex-col items-center justify-center relative">
          {/* Glow Aura */}
          <div
            aria-hidden="true"
            className={`w-36 h-36 rounded-full blur-2xl absolute transition-opacity duration-500 ${
              isLidOpen ? 'animate-crate-burst opacity-90' : 'opacity-55'
            }`}
            style={{ backgroundColor: style.glowColor }}
          />

          {/* Burst Particles when opening/revealed */}
          {isLidOpen && (
            <div
              aria-hidden="true"
              className="absolute inset-0 flex items-center justify-center pointer-events-none"
            >
              {PARTICLES.map((p, idx) => (
                <span
                  key={idx}
                  className="absolute rounded-sm animate-crate-particle"
                  style={
                    {
                      width: `${p.size}px`,
                      height: `${p.size}px`,
                      backgroundColor:
                        style.particleColors[idx % style.particleColors.length],
                      animationDelay: p.delay,
                      '--tx': p.tx,
                      '--ty': p.ty,
                      '--rot': p.rot,
                    } as CSSProperties
                  }
                />
              ))}
            </div>
          )}

          {/* Custom 2-part Animated Crate (Lid + Base) */}
          <div
            className={`relative z-10 flex flex-col items-center ${
              phase === 'shaking' ? 'animate-crate-shake' : ''
            }`}
          >
            {/* Crate Lid */}
            <div
              className={`w-28 h-8 rounded-t-xl border-2 border-black/25 relative shadow-md transition-transform ${
                isLidOpen ? 'animate-crate-lid-open' : ''
              }`}
              style={{ backgroundColor: style.lidBg }}
            >
              <div
                className="absolute inset-x-0 bottom-0 h-2"
                style={{ backgroundColor: style.trimBg }}
              />
              {/* Center Crown / Badge on Lid */}
              <div
                className="w-6 h-5 rounded-md border border-black/20 absolute left-1/2 -translate-x-1/2 -bottom-2.5 flex items-center justify-center shadow-xs"
                style={{ backgroundColor: style.claspBg }}
              >
                <Crown className="w-3.5 h-3.5 text-[#121417]" />
              </div>
            </div>

            {/* Crate Base */}
            <div
              className="w-28 h-16 rounded-b-xl border-2 border-t-0 border-black/25 relative shadow-lg flex items-center justify-center overflow-hidden"
              style={{ backgroundColor: style.bodyBg }}
            >
              {/* Inner light when lid opens */}
              {isLidOpen && (
                <div
                  className="absolute inset-x-2 top-0 h-4 rounded-b-full blur-[2px] opacity-90"
                  style={{ backgroundColor: style.claspBg }}
                />
              )}
              <div
                className="w-2.5 h-full opacity-90"
                style={{ backgroundColor: style.trimBg }}
              />
              <div className="absolute inset-0 flex items-center justify-center">
                {phase === 'revealed' ? (
                  <CheckCircle2 className="w-7 h-7 text-white drop-shadow" />
                ) : (
                  <Sparkles className="w-6 h-6 text-white/90" />
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Phase Copy & Reward Reveal */}
        {phase !== 'revealed' ? (
          <div className="space-y-4">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-[#5A6270]">
                {result.crateName}
              </p>
              <h2
                id="crate-open-title"
                className="text-2xl font-bold tracking-tight text-[#121417]"
              >
                {phase === 'shaking'
                  ? 'Abriendo tu caja...'
                  : '¡Revelando contenido!'}
              </h2>
            </div>

            <button
              type="button"
              onClick={handleSkipAnimation}
              className="px-4 py-2 text-xs font-semibold text-[#5A6270] hover:text-[#121417] bg-[#F5F6F8] hover:bg-[#EAECEF] rounded-lg transition-colors cursor-pointer"
            >
              Mostrar resultado ahora
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-[#059669]">
                {result.crateName} · {result.rarityLabel}
              </p>
              <h2
                id="crate-open-title"
                className="text-2xl font-bold tracking-tight text-[#121417]"
              >
                {result.headline}
              </h2>
              <p className="text-xs text-[#5A6270]">
                Contenido encontrado dentro de la caja:
              </p>
            </div>

            {/* Structured list of every reward inside the box */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-left">
              {result.items.map((item, idx) => {
                const tone = ITEM_TONES[item.tone];
                return (
                  <div
                    key={`${item.label}-${idx}`}
                    className={`p-3 rounded-xl border flex items-center gap-3 animate-crate-reward ${tone.cardBg} ${
                      result.items.length === 1 ? 'sm:col-span-2' : ''
                    }`}
                    style={{ animationDelay: `${idx * 75}ms` }}
                  >
                    {item.swatchColor ? (
                      <span
                        className="w-8 h-8 rounded-lg border border-black/15 shrink-0"
                        style={{ backgroundColor: item.swatchColor }}
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-lg bg-white/80 border border-black/10 flex items-center justify-center shrink-0">
                        {renderRewardIcon(
                          item.iconType,
                          `w-4 h-4 ${tone.iconColor}`
                        )}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className={`text-[11px] font-medium ${tone.labelColor}`}>
                        {item.label}
                      </p>
                      <p className="text-sm font-bold font-mono text-[#121417] tabular-nums truncate">
                        {item.value}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-2 border-t border-[#ECEEF2] space-y-3">
              <p className="text-xs text-[#5A6270] tabular-nums">
                Saldo actualizado:{' '}
                <strong className="text-[#121417]">
                  {pointsBalance.toLocaleString('es-ES')} pts
                </strong>
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                <button
                  type="button"
                  disabled={!canOpenAnother}
                  onClick={() => onOpenAnother(result.crateId)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 text-xs font-semibold text-[#121417] bg-[#F5F6F8] hover:bg-[#EAECEF] border border-[#E2E5EA] rounded-xl transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  <span>
                    Abrir otra ({result.price.toLocaleString('es-ES')} pts)
                  </span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-2.5 px-4 text-sm font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-xl transition-colors cursor-pointer"
                >
                  ¡Genial, guardar!
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
