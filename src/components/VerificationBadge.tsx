import { useId } from 'react';
import type { VerificationBadgeStyle, VerifiedPlayerEntry } from '../types/game';
import { getVerificationStyleMeta } from '../utils/verification';

export type VerificationBadgeSize = 'xs' | 'sm' | 'md' | 'lg';

interface VerificationBadgeProps {
  badge?: Pick<VerifiedPlayerEntry, 'style' | 'label'> | null;
  styleVariant?: VerificationBadgeStyle;
  label?: string;
  size?: VerificationBadgeSize;
  showLabel?: boolean;
  onDark?: boolean;
  className?: string;
}

const SIZE_PX: Record<VerificationBadgeSize, number> = {
  xs: 14,
  sm: 16,
  md: 19,
  lg: 26,
};

const LABEL_CLASSES: Record<VerificationBadgeSize, string> = {
  xs: 'text-[9px] px-1.5 py-0.5 gap-1',
  sm: 'text-[10px] px-1.5 py-0.5 gap-1',
  md: 'text-[11px] px-2 py-0.5 gap-1.5',
  lg: 'text-xs px-2.5 py-1 gap-1.5',
};

/**
 * Custom 12-petal scalloped verification seal path centered at (12, 12).
 */
const ROSETTE_PATH =
  'M12 1.25L14.35 3.15L17.37 2.84L18.49 5.65L21.33 6.72L20.99 9.74L22.92 12L20.99 14.26L21.33 17.28L18.49 18.35L17.37 21.16L14.35 20.85L12 22.75L9.65 20.85L6.63 21.16L5.51 18.35L2.67 17.28L3.01 14.26L1.08 12L3.01 9.74L2.67 6.72L5.51 5.65L6.63 2.84L9.65 3.15L12 1.25Z';

export function VerificationSealSvg({
  styleVariant = 'christmas',
  size = 'sm',
  title,
}: {
  styleVariant?: VerificationBadgeStyle;
  size?: VerificationBadgeSize;
  title?: string;
}) {
  const reactId = useId();
  const gradId = `croma_verify_${reactId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const meta = getVerificationStyleMeta(styleVariant);
  const px = SIZE_PX[size];

  return (
    <svg
      width={px}
      height={px}
      viewBox="0 0 24 24"
      fill="none"
      role="img"
      aria-label={title || meta.label}
      className="shrink-0 inline-block select-none"
      style={{
        filter: `drop-shadow(0 1px 3px ${meta.glowColor})`,
      }}
    >
      {title && <title>{title}</title>}
      <defs>
        <linearGradient id={gradId} x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={meta.primaryColor} />
          <stop offset="100%" stopColor={meta.secondaryColor} />
        </linearGradient>
      </defs>

      {/* Outer scalloped seal */}
      <path
        d={ROSETTE_PATH}
        fill={`url(#${gradId})`}
        stroke={meta.ringColor}
        strokeWidth="1.15"
        strokeLinejoin="round"
      />

      {/* Inner highlight ring */}
      <circle
        cx="12"
        cy="12"
        r="7.1"
        stroke={meta.ringColor}
        strokeOpacity="0.42"
        strokeWidth="0.75"
      />

      {/* Festive top sparkle for christmas style */}
      {meta.id === 'christmas' && (
        <path
          d="M12 3.7L12.55 5.15L14 5.7L12.55 6.25L12 7.7L11.45 6.25L10 5.7L11.45 5.15L12 3.7Z"
          fill="#FDE68A"
        />
      )}

      {/* Owner crown motif */}
      {meta.id === 'owner' && (
        <path
          d="M8.1 9.2L9.4 6.8L12 8.4L14.6 6.8L15.9 9.2H8.1Z"
          fill="#FBBF24"
        />
      )}

      {/* Crisp checkmark */}
      <path
        d={
          meta.id === 'owner'
            ? 'M8.4 13.7L10.8 16.1L15.8 11.1'
            : meta.id === 'christmas'
            ? 'M8.3 13.1L10.75 15.55L15.9 10.4'
            : 'M8.1 12.2L10.75 14.85L16.1 9.5'
        }
        stroke={meta.checkColor}
        strokeWidth={size === 'lg' ? 2.4 : 2.55}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function VerificationBadge({
  badge,
  styleVariant,
  label,
  size = 'sm',
  showLabel = false,
  onDark = false,
  className = '',
}: VerificationBadgeProps) {
  const resolvedStyle = badge?.style ?? styleVariant;
  if (!resolvedStyle) return null;

  const meta = getVerificationStyleMeta(resolvedStyle);
  const resolvedLabel = (badge?.label ?? label ?? meta.label).trim() || meta.label;
  const tooltip = `${resolvedLabel} · Insignia verificada`;

  if (!showLabel) {
    return (
      <span
        className={`inline-flex items-center justify-center shrink-0 ${className}`}
        title={tooltip}
      >
        <VerificationSealSvg
          styleVariant={meta.id}
          size={size}
          title={tooltip}
        />
      </span>
    );
  }

  return (
    <span
      title={tooltip}
      className={`inline-flex items-center font-bold rounded-full border leading-none whitespace-nowrap shrink-0 ${LABEL_CLASSES[size]} ${className}`}
      style={{
        backgroundColor: onDark && meta.id !== 'owner' ? 'rgba(255,255,255,0.14)' : meta.tagBg,
        borderColor: onDark ? meta.ringColor : meta.tagBorder,
        color: onDark ? meta.ringColor : meta.tagText,
      }}
    >
      <VerificationSealSvg styleVariant={meta.id} size={size === 'lg' ? 'sm' : 'xs'} />
      <span>{resolvedLabel}</span>
    </span>
  );
}
