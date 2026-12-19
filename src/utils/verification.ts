import type { VerificationBadgeStyle, VerifiedPlayerEntry } from '../types/game';

export interface VerificationStyleMeta {
  id: VerificationBadgeStyle;
  label: string;
  shortLabel: string;
  primaryColor: string;
  secondaryColor: string;
  ringColor: string;
  checkColor: string;
  tagBg: string;
  tagBorder: string;
  tagText: string;
  glowColor: string;
  description: string;
  aliases: string[];
}

export const VERIFICATION_BADGE_STYLES: VerificationStyleMeta[] = [
  {
    id: 'christmas',
    label: 'Navidad Oficial',
    shortLabel: 'Navidad',
    primaryColor: '#B91C1C',
    secondaryColor: '#0F5132',
    ringColor: '#FBBF24',
    checkColor: '#FEF3C7',
    tagBg: '#FEF2F2',
    tagBorder: '#FECACA',
    tagText: '#991B1B',
    glowColor: 'rgba(251, 191, 36, 0.45)',
    description: 'Sello festivo carmesí y oro con estrella navideña.',
    aliases: ['christmas', 'navidad', 'festivo', 'xmas', 'santa', 'estrella'],
  },
  {
    id: 'blue',
    label: 'Verificado',
    shortLabel: 'Verificado',
    primaryColor: '#0284C7',
    secondaryColor: '#0369A1',
    ringColor: '#7DD3FC',
    checkColor: '#FFFFFF',
    tagBg: '#F0F9FF',
    tagBorder: '#BAE6FD',
    tagText: '#0369A1',
    glowColor: 'rgba(56, 189, 248, 0.4)',
    description: 'Insignia clásica azul cielo de cuenta autenticada.',
    aliases: ['blue', 'azul', 'classic', 'clasico', 'default', 'verificado'],
  },
  {
    id: 'gold',
    label: 'Verificado Oro',
    shortLabel: 'Oro',
    primaryColor: '#D97706',
    secondaryColor: '#B45309',
    ringColor: '#FDE68A',
    checkColor: '#FFFBEB',
    tagBg: '#FFFBEB',
    tagBorder: '#FDE68A',
    tagText: '#B45309',
    glowColor: 'rgba(245, 158, 11, 0.45)',
    description: 'Sello dorado premium para jugadores destacados.',
    aliases: ['gold', 'oro', 'dorado', 'vip', 'premium'],
  },
  {
    id: 'emerald',
    label: 'Croma Pro',
    shortLabel: 'Pro',
    primaryColor: '#059669',
    secondaryColor: '#047857',
    ringColor: '#6EE7B7',
    checkColor: '#ECFDF5',
    tagBg: '#ECFDF5',
    tagBorder: '#A7F3D0',
    tagText: '#047857',
    glowColor: 'rgba(16, 185, 129, 0.4)',
    description: 'Emblema esmeralda para maestros del color.',
    aliases: ['emerald', 'esmeralda', 'verde', 'green', 'pro'],
  },
  {
    id: 'crimson',
    label: 'Élite Carmesí',
    shortLabel: 'Élite',
    primaryColor: '#DC2626',
    secondaryColor: '#991B1B',
    ringColor: '#FDA4AF',
    checkColor: '#FFFFFF',
    tagBg: '#FEF2F2',
    tagBorder: '#FECACA',
    tagText: '#B91C1C',
    glowColor: 'rgba(220, 38, 38, 0.4)',
    description: 'Sello rubí intenso para creadores y campeones.',
    aliases: ['crimson', 'rojo', 'red', 'elite', 'rubi', 'ruby'],
  },
  {
    id: 'owner',
    label: 'Oficial Owner',
    shortLabel: 'Owner',
    primaryColor: '#0B1F1A',
    secondaryColor: '#0F5132',
    ringColor: '#FBBF24',
    checkColor: '#FDE68A',
    tagBg: '#0B1F1A',
    tagBorder: '#FBBF24',
    tagText: '#FDE68A',
    glowColor: 'rgba(251, 191, 36, 0.55)',
    description: 'Sello real obsidiana y oro con corona verificada.',
    aliases: ['owner', 'propietario', 'oficial', 'official', 'crown', 'corona'],
  },
];

export const DEFAULT_VERIFICATION_STYLE: VerificationBadgeStyle = 'christmas';

export function getVerificationStyleMeta(
  style: VerificationBadgeStyle | string | undefined
): VerificationStyleMeta {
  return (
    VERIFICATION_BADGE_STYLES.find((item) => item.id === style) ??
    VERIFICATION_BADGE_STYLES[0]
  );
}

export function isValidVerificationStyle(
  raw: string
): raw is VerificationBadgeStyle {
  return VERIFICATION_BADGE_STYLES.some((item) => item.id === raw);
}

export function parseVerificationStyle(raw?: string): VerificationBadgeStyle | null {
  const cleaned = (raw ?? '').trim().toLowerCase();
  if (!cleaned) return null;
  for (const meta of VERIFICATION_BADGE_STYLES) {
    if (meta.id === cleaned || meta.aliases.includes(cleaned)) {
      return meta.id;
    }
  }
  return null;
}

export function normalizeVerificationLabel(
  raw: string | undefined,
  style: VerificationBadgeStyle
): string {
  const cleaned = (raw ?? '').replace(/_/g, ' ').trim().slice(0, 32);
  if (cleaned.length > 0) return cleaned;
  return getVerificationStyleMeta(style).label.slice(0, 32);
}

export function findVerifiedPlayer(
  entries: VerifiedPlayerEntry[],
  lookup: { uid?: string; displayName?: string }
): VerifiedPlayerEntry | undefined {
  if (entries.length === 0) return undefined;
  const uid = lookup.uid?.trim();
  if (uid) {
    const byUid = entries.find((entry) => entry.active && entry.uid === uid);
    if (byUid) return byUid;
  }
  const cleanName = lookup.displayName?.trim().toLowerCase();
  if (cleanName) {
    return entries.find(
      (entry) =>
        entry.active && entry.displayName.trim().toLowerCase() === cleanName
    );
  }
  return undefined;
}
