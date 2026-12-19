import { useMemo } from 'react';
import type { CSSProperties } from 'react';

interface CelebrationBurstProps {
  /** Changes each time a new celebration should fire */
  burstKey: string;
  /** Primary target color hex included in the confetti burst */
  targetHex: string;
  /** Earned points shown in the floating score popup */
  pointsEarned: number;
  /** Short playful Spanish praise callout (e.g. "¡Reflejo relámpago!") */
  callout: string;
  /** Visual intensity tier */
  intensity?: 'normal' | 'super' | 'legendary';
}

interface ConfettiPiece {
  id: number;
  color: string;
  cx: number;
  cy: number;
  rot: number;
  delay: number;
  duration: number;
  width: number;
  height: number;
  radius: string;
}

function seededUnit(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export function CelebrationBurst({
  burstKey,
  targetHex,
  pointsEarned,
  callout,
  intensity = 'normal',
}: CelebrationBurstProps) {
  const pieces = useMemo<ConfettiPiece[]>(() => {
    const count =
      intensity === 'legendary' ? 34 : intensity === 'super' ? 26 : 18;
    const seedOffset = Array.from(burstKey).reduce(
      (acc, ch) => acc + ch.charCodeAt(0) * 17,
      0
    );
    const palette = [
      targetHex,
      targetHex,
      '#FBBF24',
      '#DC2626',
      '#10B981',
      '#FFFFFF',
    ];

    return Array.from({ length: count }, (_, idx) => {
      const r1 = seededUnit(seedOffset + idx * 3.1);
      const r2 = seededUnit(seedOffset + idx * 5.7);
      const r3 = seededUnit(seedOffset + idx * 7.3);
      const r4 = seededUnit(seedOffset + idx * 11.9);

      const angle = -Math.PI + r1 * Math.PI; // Fan upward arc
      const spread =
        (intensity === 'legendary' ? 195 : intensity === 'super' ? 160 : 130) *
        (0.45 + r2 * 0.75);
      const cx = Math.round(Math.cos(angle) * spread * 1.15);
      const cy = Math.round(Math.sin(angle) * spread * 0.9 - 35);
      const shapeRoll = idx % 3;

      return {
        id: idx,
        color: palette[idx % palette.length],
        cx,
        cy,
        rot: Math.round((r3 > 0.5 ? 1 : -1) * (180 + r4 * 320)),
        delay: Math.round(r4 * 110),
        duration: Math.round(820 + r2 * 420),
        width: shapeRoll === 0 ? 10 : shapeRoll === 1 ? 8 : 7,
        height: shapeRoll === 0 ? 6 : shapeRoll === 1 ? 8 : 7,
        radius: shapeRoll === 2 ? '9999px' : '2px',
      };
    });
  }, [burstKey, targetHex, intensity]);

  const badgeToneClass =
    intensity === 'legendary'
      ? 'bg-[#121417] text-[#FDE047] border-2 border-[#F59E0B] shadow-[0_14px_34px_rgba(245,158,11,0.35)]'
      : intensity === 'super'
      ? 'bg-[#121417] text-[#FDBA74] border-2 border-[#FB923C] shadow-[0_12px_28px_rgba(249,115,22,0.28)]'
      : 'bg-[#121417] text-white border border-[#34D399]/70 shadow-[0_10px_24px_rgba(16,185,129,0.22)]';

  return (
    <div
      key={burstKey}
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-[28%] z-40 flex justify-center overflow-visible"
    >
      <div className="relative">
        {/* Confetti burst pieces */}
        {pieces.map((p) => {
          const style: CSSProperties = {
            backgroundColor: p.color,
            width: `${p.width}px`,
            height: `${p.height}px`,
            borderRadius: p.radius,
            boxShadow:
              p.color === '#FFFFFF'
                ? '0 0 0 1px rgba(18,20,23,0.18)'
                : undefined,
            ['--cx' as string]: `${p.cx}px`,
            ['--cy' as string]: `${p.cy}px`,
            ['--crot' as string]: `${p.rot}deg`,
            ['--cdelay' as string]: `${p.delay}ms`,
            ['--cdur' as string]: `${p.duration}ms`,
          };
          return (
            <span
              key={p.id}
              className="animate-confetti-piece absolute left-1/2 top-1/2 -ml-1 -mt-1 opacity-0"
              style={style}
            />
          );
        })}

        {/* Floating score + Spanish praise popup */}
        <div
          className={`animate-score-float absolute left-1/2 top-0 rounded-2xl px-4 py-2 text-center whitespace-nowrap ${badgeToneClass}`}
        >
          <p className="font-mono text-lg font-extrabold leading-none tabular-nums">
            +{pointsEarned} pts
          </p>
          <p className="mt-1 text-[11px] font-bold tracking-wide text-white/95">
            {callout}
          </p>
        </div>
      </div>
    </div>
  );
}
