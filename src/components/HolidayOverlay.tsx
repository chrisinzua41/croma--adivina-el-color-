import type { CSSProperties } from 'react';

interface SnowFlakeSpec {
  id: number;
  left: string;
  size: number;
  duration: string;
  delay: string;
  drift: string;
  opacity: number;
  glyph: string;
  color: string;
}

const SNOW_FLAKES: SnowFlakeSpec[] = [
  { id: 0, left: '3%', size: 12, duration: '11.5s', delay: '-1.2s', drift: '26px', opacity: 0.55, glyph: '❄', color: '#93C5FD' },
  { id: 1, left: '8%', size: 8, duration: '9.8s', delay: '-5.4s', drift: '-18px', opacity: 0.45, glyph: '•', color: '#CBD5E1' },
  { id: 2, left: '14%', size: 14, duration: '14.2s', delay: '-3.1s', drift: '32px', opacity: 0.5, glyph: '❅', color: '#7DD3FC' },
  { id: 3, left: '21%', size: 7, duration: '8.9s', delay: '-6.8s', drift: '14px', opacity: 0.42, glyph: '•', color: '#94A3B8' },
  { id: 4, left: '28%', size: 11, duration: '12.6s', delay: '-2.0s', drift: '-24px', opacity: 0.48, glyph: '❄', color: '#93C5FD' },
  { id: 5, left: '36%', size: 9, duration: '10.4s', delay: '-7.5s', drift: '20px', opacity: 0.36, glyph: '•', color: '#CBD5E1' },
  { id: 6, left: '44%', size: 13, duration: '15.0s', delay: '-4.2s', drift: '-22px', opacity: 0.35, glyph: '❆', color: '#93C5FD' },
  { id: 7, left: '53%', size: 8, duration: '11.1s', delay: '-8.3s', drift: '28px', opacity: 0.35, glyph: '•', color: '#94A3B8' },
  { id: 8, left: '62%', size: 12, duration: '13.4s', delay: '-1.9s', drift: '-30px', opacity: 0.42, glyph: '❄', color: '#7DD3FC' },
  { id: 9, left: '71%', size: 9, duration: '9.5s', delay: '-4.9s', drift: '18px', opacity: 0.44, glyph: '•', color: '#CBD5E1' },
  { id: 10, left: '78%', size: 14, duration: '14.6s', delay: '-6.1s', drift: '-26px', opacity: 0.52, glyph: '❅', color: '#93C5FD' },
  { id: 11, left: '84%', size: 8, duration: '10.8s', delay: '-2.7s', drift: '22px', opacity: 0.48, glyph: '•', color: '#94A3B8' },
  { id: 12, left: '90%', size: 13, duration: '12.2s', delay: '-7.0s', drift: '-20px', opacity: 0.56, glyph: '❄', color: '#7DD3FC' },
  { id: 13, left: '96%', size: 10, duration: '11.7s', delay: '-3.8s', drift: '-14px', opacity: 0.5, glyph: '❆', color: '#93C5FD' },
];

const LIGHT_COLORS = ['#B91C1C', '#D97706', '#0F5132', '#2563EB', '#DC2626', '#F59E0B', '#15803D'];

export function HolidayGarlandBar({ count = 18 }: { count?: number }) {
  return (
    <div
      className="relative w-full h-3.5 bg-[#0B3B2E] flex items-center justify-around px-3 overflow-hidden select-none pointer-events-none"
      aria-hidden="true"
    >
      <div className="absolute inset-x-0 top-1 h-px bg-white/25" />
      {Array.from({ length: count }).map((_, idx) => {
        const color = LIGHT_COLORS[idx % LIGHT_COLORS.length];
        return (
          <span
            key={idx}
            className="w-2 h-2 rounded-full animate-croma-twinkle shrink-0"
            style={{
              backgroundColor: color,
              animationDelay: `${(idx * 0.18).toFixed(2)}s`,
              boxShadow: `0 0 6px ${color}`,
            }}
          />
        );
      })}
    </div>
  );
}

export function getDaysUntilChristmas(): { days: number; label: string } {
  const now = new Date();
  const year = now.getFullYear();
  let christmas = new Date(year, 11, 25);
  const todayMidnight = new Date(year, now.getMonth(), now.getDate());
  if (todayMidnight.getTime() === christmas.getTime()) {
    return { days: 0, label: '¡Feliz Navidad!' };
  }
  if (todayMidnight > christmas) {
    christmas = new Date(year + 1, 11, 25);
  }
  const diffDays = Math.ceil(
    (christmas.getTime() - todayMidnight.getTime()) / (1000 * 60 * 60 * 24)
  );
  if (diffDays === 1) {
    return { days: 1, label: '¡Mañana es Navidad!' };
  }
  return { days: diffDays, label: `${diffDays} días para Navidad` };
}

export function HolidayOverlay({
  enabled,
  zIndexClass = 'z-20',
  density = 'normal',
}: {
  enabled: boolean;
  zIndexClass?: string;
  density?: 'normal' | 'subtle';
}) {
  if (!enabled) return null;

  const flakes =
    density === 'subtle' ? SNOW_FLAKES.filter((_, i) => i % 2 === 0) : SNOW_FLAKES;

  return (
    <div
      className={`fixed inset-0 pointer-events-none overflow-hidden ${zIndexClass}`}
      aria-hidden="true"
    >
      {flakes.map((flake) => {
        const style: CSSProperties = {
          left: flake.left,
          top: '-24px',
          fontSize: `${flake.size}px`,
          color: flake.color,
          animationDuration: flake.duration,
          animationDelay: flake.delay,
          ['--snow-drift' as string]: flake.drift,
          ['--snow-opacity' as string]: String(
            density === 'subtle' ? flake.opacity * 0.65 : flake.opacity
          ),
        };
        return (
          <span
            key={flake.id}
            className="absolute animate-croma-snow select-none leading-none"
            style={style}
          >
            {flake.glyph}
          </span>
        );
      })}
    </div>
  );
}
