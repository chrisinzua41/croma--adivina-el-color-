import type {
  ColorFormat,
  ColorSpecimen,
  Difficulty,
  HSL,
  RGB,
  RoundConfig,
} from '../types/game';

export function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

export function rgbToHex({ r, g, b }: RGB): string {
  const toHex = (n: number) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

export function rgbToHsl({ r, g, b }: RGB): HSL {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;

  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (d !== 0) {
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      case bn:
        h = (rn - gn) / d + 4;
        break;
    }
    h /= 6;
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

export function hslToRgb({ h, s, l }: HSL): RGB {
  const hn = ((h % 360) + 360) % 360 / 360;
  const sn = clamp(s, 0, 100) / 100;
  const ln = clamp(l, 0, 100) / 100;

  if (sn === 0) {
    const val = Math.round(ln * 255);
    return { r: val, g: val, b: val };
  }

  const hue2rgb = (p: number, q: number, t: number) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };

  const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn;
  const p = 2 * ln - q;

  return {
    r: Math.round(hue2rgb(p, q, hn + 1 / 3) * 255),
    g: Math.round(hue2rgb(p, q, hn) * 255),
    b: Math.round(hue2rgb(p, q, hn - 1 / 3) * 255),
  };
}

export function formatColorCode(
  rgb: RGB,
  hsl: HSL,
  format: 'hex' | 'rgb' | 'hsl'
): string {
  if (format === 'hex') return rgbToHex(rgb);
  if (format === 'rgb') return `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
  return `hsl(${hsl.h}°, ${hsl.s}%, ${hsl.l}%)`;
}

/**
 * WCAG relative luminance contrast helper so text over any swatch stays legible.
 */
export function getContrastInk({ r, g, b }: RGB): '#121417' | '#FFFFFF' {
  const toLinear = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  const lum = 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
  return lum > 0.34 ? '#121417' : '#FFFFFF';
}

/**
 * Convert sRGB to CIE L*a*b* for perceptually uniform Delta-E calculations.
 */
function rgbToLab({ r, g, b }: RGB): [number, number, number] {
  const toLinear = (c: number) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };

  const rl = toLinear(r);
  const gl = toLinear(g);
  const bl = toLinear(b);

  const x = (rl * 0.4124 + gl * 0.3576 + bl * 0.1805) / 0.95047;
  const y = (rl * 0.2126 + gl * 0.7152 + bl * 0.0722) / 1.0;
  const z = (rl * 0.0193 + gl * 0.1192 + bl * 0.9505) / 1.08883;

  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);

  const fx = f(x);
  const fy = f(y);
  const fz = f(z);

  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}

export function deltaE(c1: RGB, c2: RGB): number {
  const [l1, a1, b1] = rgbToLab(c1);
  const [l2, a2, b2] = rgbToLab(c2);
  return Math.sqrt((l1 - l2) ** 2 + (a1 - a2) ** 2 + (b1 - b2) ** 2);
}

/**
 * Convert perceptual Delta-E between two colors to a 0-100% similarity score
 * for the interactive Color Mixer mode.
 */
export function calculateColorAccuracy(target: RGB, guess: RGB): number {
  const d = deltaE(target, guess);
  // Delta E of 0 => 100%, Delta E >= 65 => 0%
  const raw = Math.max(0, 100 - (d / 62) * 100);
  return Math.round(raw);
}

export function getSpanishColorName(hsl: HSL): string {
  const { h, s, l } = hsl;

  if (s <= 10) {
    if (l >= 90) return 'Blanco tiza';
    if (l >= 72) return 'Gris perla';
    if (l >= 48) return 'Gris pizarra';
    if (l >= 25) return 'Grafito';
    return 'Carbón profundo';
  }

  let base = 'Rojo';
  if (h >= 12 && h < 28) base = 'Naranja';
  else if (h >= 28 && h < 44) base = 'Ámbar';
  else if (h >= 44 && h < 64) base = 'Amarillo';
  else if (h >= 64 && h < 86) base = 'Lima';
  else if (h >= 86 && h < 148) base = 'Verde';
  else if (h >= 148 && h < 176) base = 'Esmeralda';
  else if (h >= 176 && h < 200) base = 'Cian';
  else if (h >= 200 && h < 235) base = 'Azul';
  else if (h >= 235 && h < 262) base = 'Índigo';
  else if (h >= 262 && h < 292) base = 'Violeta';
  else if (h >= 292 && h < 328) base = 'Magenta';
  else if (h >= 328 && h < 348) base = 'Carmesí';

  if (l <= 24) return `${base} oscuro`;
  if (l >= 78 && s <= 55) return `${base} pastel`;
  if (l >= 74) return `${base} claro`;
  if (s <= 35) return `${base} apagado`;
  if (s >= 82 && l >= 42 && l <= 62) return `${base} vibrante`;
  return `${base} medio`;
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateVividBalancedRgb(): RGB {
  // Generate colors across the full gamut while avoiding ultra-muddy near-blacks
  const h = randomInt(0, 359);
  const s = randomInt(22, 94);
  const l = randomInt(24, 78);
  return hslToRgb({ h, s, l });
}

function buildHintText(rgb: RGB, hsl: HSL): string {
  const maxChannel = Math.max(rgb.r, rgb.g, rgb.b);
  const dominant: string[] = [];
  if (rgb.r === maxChannel) dominant.push('Rojo');
  if (rgb.g === maxChannel) dominant.push('Verde');
  if (rgb.b === maxChannel) dominant.push('Azul');

  const temp =
    hsl.h >= 75 && hsl.h <= 265 ? 'Tono frío' : 'Tono cálido';
  const lumLabel =
    hsl.l < 38 ? 'luminosidad baja' : hsl.l > 66 ? 'luminosidad alta' : 'luminosidad media';

  return `${temp} · Canal dominante: ${dominant.join(' / ')} · ${lumLabel}`;
}

export function getOptionCount(difficulty: Difficulty): number {
  if (difficulty === 'easy') return 3;
  if (difficulty === 'normal') return 6;
  return 9;
}

export function generateRound(
  difficulty: Difficulty,
  formatPreference: ColorFormat,
  customTarget?: { rgb: RGB; name?: string }
): RoundConfig {
  const formats: Array<'hex' | 'rgb' | 'hsl'> = ['hex', 'rgb', 'hsl'];
  const activeFormat: 'hex' | 'rgb' | 'hsl' =
    formatPreference === 'mixed'
      ? formats[randomInt(0, formats.length - 1)]
      : formatPreference;

  const targetRgb = customTarget ? customTarget.rgb : generateVividBalancedRgb();
  const targetHsl = rgbToHsl(targetRgb);
  const targetSpecimen: ColorSpecimen = {
    id: `target-${Math.random().toString(36).slice(2, 9)}`,
    rgb: targetRgb,
    hsl: targetHsl,
    hex: rgbToHex(targetRgb),
    name: customTarget?.name || getSpanishColorName(targetHsl),
    formattedCode: formatColorCode(targetRgb, targetHsl, activeFormat),
    isTarget: true,
  };

  const count = getOptionCount(difficulty);
  const options: ColorSpecimen[] = [targetSpecimen];

  // Calibrated perceptual spacing per difficulty
  const minDelta = difficulty === 'easy' ? 28 : difficulty === 'normal' ? 13 : 5.5;
  const maxDelta = difficulty === 'easy' ? 95 : difficulty === 'normal' ? 38 : 17;
  const minBetweenOptions = difficulty === 'easy' ? 18 : difficulty === 'normal' ? 9 : 4.2;

  let attempts = 0;
  while (options.length < count && attempts < 800) {
    attempts++;
    let candidateRgb: RGB;

    if (difficulty === 'easy') {
      candidateRgb = generateVividBalancedRgb();
    } else {
      // Perturb target in HSL space for closer, meaningful chromatic distractors
      const hueJitter = difficulty === 'normal' ? randomInt(-55, 55) : randomInt(-24, 24);
      const satJitter = difficulty === 'normal' ? randomInt(-28, 28) : randomInt(-16, 16);
      const lightJitter = difficulty === 'normal' ? randomInt(-22, 22) : randomInt(-13, 13);

      candidateRgb = hslToRgb({
        h: (targetHsl.h + hueJitter + 360) % 360,
        s: clamp(targetHsl.s + satJitter, 10, 98),
        l: clamp(targetHsl.l + lightJitter, 16, 86),
      });
    }

    const dTarget = deltaE(targetRgb, candidateRgb);
    if (dTarget < minDelta || dTarget > maxDelta) continue;

    const tooCloseToExisting = options.some(
      (opt) => deltaE(opt.rgb, candidateRgb) < minBetweenOptions
    );
    if (tooCloseToExisting) continue;

    const cHsl = rgbToHsl(candidateRgb);
    const cHex = rgbToHex(candidateRgb);
    if (options.some((opt) => opt.hex === cHex)) continue;

    options.push({
      id: `opt-${options.length}-${Math.random().toString(36).slice(2, 7)}`,
      rgb: candidateRgb,
      hsl: cHsl,
      hex: cHex,
      name: getSpanishColorName(cHsl),
      formattedCode: formatColorCode(candidateRgb, cHsl, activeFormat),
      isTarget: false,
    });
  }

  // Fallback fill if tight constraints ran out of iterations
  while (options.length < count) {
    const fallbackRgb = generateVividBalancedRgb();
    const fHsl = rgbToHsl(fallbackRgb);
    const fHex = rgbToHex(fallbackRgb);
    if (options.some((opt) => opt.hex === fHex)) continue;
    options.push({
      id: `opt-fb-${options.length}`,
      rgb: fallbackRgb,
      hsl: fHsl,
      hex: fHex,
      name: getSpanishColorName(fHsl),
      formattedCode: formatColorCode(fallbackRgb, fHsl, activeFormat),
      isTarget: false,
    });
  }

  // Fisher-Yates shuffle
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [options[i], options[j]] = [options[j], options[i]];
  }

  return {
    target: targetSpecimen,
    options,
    activeFormat,
    hintText: buildHintText(targetRgb, targetHsl),
  };
}
