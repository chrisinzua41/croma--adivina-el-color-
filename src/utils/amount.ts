export const MAX_SAFE_AMOUNT = Number.MAX_SAFE_INTEGER;

export interface AmountPreset {
  token: string;
  label: string;
  value: number;
  hint: string;
}

export const AMOUNT_SCALE_PRESETS: AmountPreset[] = [
  { token: '1', label: '1', value: 1, hint: '+1' },
  { token: '10', label: '10', value: 10, hint: '+10' },
  { token: '100', label: '100', value: 100, hint: '+100' },
  { token: '1k', label: '1k', value: 1_000, hint: '1 000' },
  { token: '10k', label: '10k', value: 10_000, hint: '10 000' },
  { token: '100k', label: '100k', value: 100_000, hint: '100 000' },
  { token: '1M', label: '1M', value: 1_000_000, hint: '1 000 000' },
  { token: '10M', label: '10M', value: 10_000_000, hint: '10 000 000' },
  { token: '100M', label: '100M', value: 100_000_000, hint: '100 000 000' },
  { token: '1B', label: '1B', value: 1_000_000_000, hint: '1 000 000 000' },
  { token: '10B', label: '10B', value: 10_000_000_000, hint: '10 000 000 000' },
  { token: '100B', label: '100B', value: 100_000_000_000, hint: '100 000 000 000' },
  { token: '1T', label: '1T', value: 1_000_000_000_000, hint: '1 billón' },
  { token: '10T', label: '10T', value: 10_000_000_000_000, hint: '10 billones' },
  { token: '100T', label: '100T', value: 100_000_000_000_000, hint: '100 billones' },
  { token: '1Qa', label: '1Qa', value: 1_000_000_000_000_000, hint: '1 mil billones' },
  { token: 'inf', label: '∞', value: MAX_SAFE_AMOUNT, hint: 'Máximo seguro (casi infinito)' },
];

export const QUICK_ADMIN_SCALE_PRESETS: AmountPreset[] = [
  { token: '1', label: '1', value: 1, hint: '1' },
  { token: '10', label: '10', value: 10, hint: '10' },
  { token: '100', label: '100', value: 100, hint: '100' },
  { token: '1k', label: '1k', value: 1_000, hint: '1 000' },
  { token: '10k', label: '10k', value: 10_000, hint: '10 000' },
  { token: '100k', label: '100k', value: 100_000, hint: '100 000' },
  { token: '1M', label: '1M', value: 1_000_000, hint: '1 000 000' },
  { token: '10M', label: '10M', value: 10_000_000, hint: '10 000 000' },
  { token: '100M', label: '100M', value: 100_000_000, hint: '100 000 000' },
  { token: '1B', label: '1B', value: 1_000_000_000, hint: '1 000 000 000' },
  { token: '1T', label: '1T', value: 1_000_000_000_000, hint: '1 billón' },
  { token: 'inf', label: '∞', value: MAX_SAFE_AMOUNT, hint: 'Máximo' },
];

const SUFFIX_MULTIPLIERS: Record<string, number> = {
  k: 1e3,
  mil: 1e3,
  m: 1e6,
  mm: 1e6,
  b: 1e9,
  t: 1e12,
  qa: 1e15,
  qi: 1e18,
};

/**
 * Parses flexible numeric input including shorthand suffixes (1k, 10M, 100M, 1B, 1T, 1Qa, inf, ∞)
 * and clamps safely to [-MAX_SAFE_AMOUNT, MAX_SAFE_AMOUNT] so math and Firestore stay exact.
 */
export function parseFlexibleAmount(raw: string): number | null {
  if (typeof raw !== 'string') return null;
  const cleaned = raw.trim().toLowerCase().replace(/[\s_]+/g, '');
  if (!cleaned) return null;

  if (
    cleaned === 'inf' ||
    cleaned === 'infinito' ||
    cleaned === 'infinity' ||
    cleaned === 'max' ||
    cleaned === '∞'
  ) {
    return MAX_SAFE_AMOUNT;
  }

  // Match optional sign, number (supports 1.5, 1,5, or 1,000,000), optional suffix
  const match = cleaned.match(/^([+-]?)([0-9.,]+)(mil|mm|qa|qi|k|m|b|t)?$/);
  if (!match) return null;

  const sign = match[1] === '-' ? -1 : 1;
  let numStr = match[2];
  const suffix = match[3] || '';

  // Normalize comma/dot: if suffix is present treat single comma as decimal separator;
  // otherwise treat commas as thousands separators when matching standard grouping.
  if (suffix) {
    numStr = numStr.replace(/,/g, '.');
  } else if (/^\d{1,3}(,\d{3})+$/.test(numStr)) {
    numStr = numStr.replace(/,/g, '');
  } else if (/^\d{1,3}(\.\d{3})+$/.test(numStr) && !numStr.includes(',')) {
    numStr = numStr.replace(/\./g, '');
  } else {
    numStr = numStr.replace(/,/g, '.');
  }

  const base = Number(numStr);
  if (!Number.isFinite(base)) return null;

  const mult = suffix ? SUFFIX_MULTIPLIERS[suffix] ?? 1 : 1;
  const result = base * mult * sign;
  if (!Number.isFinite(result)) {
    return sign < 0 ? -MAX_SAFE_AMOUNT : MAX_SAFE_AMOUNT;
  }
  const rounded = Math.round(result);
  if (rounded > MAX_SAFE_AMOUNT) return MAX_SAFE_AMOUNT;
  if (rounded < -MAX_SAFE_AMOUNT) return -MAX_SAFE_AMOUNT;
  return rounded;
}

export function safeAddAmount(current: number, delta: number): number {
  const sum = current + delta;
  if (!Number.isFinite(sum) || sum >= MAX_SAFE_AMOUNT) return MAX_SAFE_AMOUNT;
  if (sum <= 0) return 0;
  return Math.round(sum);
}

export function formatShortAmount(value: number): string {
  const abs = Math.abs(value);
  if (abs >= MAX_SAFE_AMOUNT * 0.99) return '∞';
  if (abs >= 1e15) return `${(value / 1e15).toFixed(abs % 1e15 === 0 ? 0 : 1)}Qa`;
  if (abs >= 1e12) return `${(value / 1e12).toFixed(abs % 1e12 === 0 ? 0 : 1)}T`;
  if (abs >= 1e9) return `${(value / 1e9).toFixed(abs % 1e9 === 0 ? 0 : 1)}B`;
  if (abs >= 1e6) return `${(value / 1e6).toFixed(abs % 1e6 === 0 ? 0 : 1)}M`;
  if (abs >= 1e3) return `${(value / 1e3).toFixed(abs % 1e3 === 0 ? 0 : 1)}k`;
  return String(Math.round(value));
}
