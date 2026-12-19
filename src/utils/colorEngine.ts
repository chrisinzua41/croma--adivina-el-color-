import type {
  ColorFormat,
  ColorSpecimen,
  ContrastInfo,
  Difficulty,
  GameMode,
  GradientInfo,
  HSL,
  HarmonyInfo,
  InverseInfo,
  RGB,
  RoundConfig,
  SequenceInfo,
  TemperatureInfo,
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
export function getRelativeLuminance({ r, g, b }: RGB): number {
  const toLinear = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

export function getContrastRatio(c1: RGB, c2: RGB): number {
  const l1 = getRelativeLuminance(c1);
  const l2 = getRelativeLuminance(c2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Math.round(((lighter + 0.05) / (darker + 0.05)) * 100) / 100;
}

export function getWcagBadge(ratio: number): 'AAA' | 'AA' | 'AA Grande' | 'Bajo' {
  if (ratio >= 7) return 'AAA';
  if (ratio >= 4.5) return 'AA';
  if (ratio >= 3) return 'AA Grande';
  return 'Bajo';
}

export function getContrastInk(rgb: RGB): '#121417' | '#FFFFFF' {
  return getRelativeLuminance(rgb) > 0.34 ? '#121417' : '#FFFFFF';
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

export function getDailyColorSpecimen(): {
  dateKey: string;
  rgb: RGB;
  hsl: HSL;
  hex: string;
  name: string;
} {
  const now = new Date();
  const dateKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
    2,
    '0'
  )}-${String(now.getDate()).padStart(2, '0')}`;
  let seed = 0;
  for (let i = 0; i < dateKey.length; i += 1) {
    seed = (seed * 31 + dateKey.charCodeAt(i)) % 1000003;
  }
  const h = (seed * 137) % 360;
  const s = 48 + ((seed * 29) % 42);
  const l = 38 + ((seed * 17) % 28);
  const hsl: HSL = { h, s, l };
  const rgb = hslToRgb(hsl);
  return {
    dateKey,
    rgb,
    hsl,
    hex: rgbToHex(rgb),
    name: getSpanishColorName(hsl),
  };
}

function generateVividBalancedRgb(): RGB {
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

  const temp = hsl.h >= 75 && hsl.h <= 265 ? 'Tono frío' : 'Tono cálido';
  const lumLabel =
    hsl.l < 38
      ? 'luminosidad baja'
      : hsl.l > 66
      ? 'luminosidad alta'
      : 'luminosidad media';

  return `${temp} · Canal dominante: ${dominant.join(' / ')} · ${lumLabel}`;
}

export function getOptionCount(difficulty: Difficulty): number {
  if (difficulty === 'easy') return 3;
  if (difficulty === 'normal') return 6;
  return 9;
}

const HARMONY_RULES = [
  {
    ruleLabel: 'Complementario (+180°)',
    ruleDesc: 'El color opuesto exacto en la rueda cromática (+180° de matiz).',
    hueShift: 180,
  },
  {
    ruleLabel: 'Análogo cálido (+35°)',
    ruleDesc: 'Tono vecino cercano (+35° en sentido horario en la rueda).',
    hueShift: 35,
  },
  {
    ruleLabel: 'Triádico (+120°)',
    ruleDesc: 'Vértice del triángulo equilátero cromático (+120° de matiz).',
    hueShift: 120,
  },
  {
    ruleLabel: 'Complementario dividido (+150°)',
    ruleDesc: 'Tono adyacente al opuesto directo (+150° en la rueda cromática).',
    hueShift: 150,
  },
] as const;

export function generateRound(
  difficulty: Difficulty,
  formatPreference: ColorFormat,
  customTarget?: { rgb: RGB; name?: string },
  gameMode: GameMode = 'classic'
): RoundConfig {
  const formats: Array<'hex' | 'rgb' | 'hsl'> = ['hex', 'rgb', 'hsl'];
  const activeFormat: 'hex' | 'rgb' | 'hsl' =
    formatPreference === 'mixed'
      ? formats[randomInt(0, formats.length - 1)]
      : formatPreference;

  let harmonyInfo: HarmonyInfo | undefined;
  let contrastInfo: ContrastInfo | undefined;
  let gradientInfo: GradientInfo | undefined;
  let temperatureInfo: TemperatureInfo | undefined;
  let sequenceInfo: SequenceInfo | undefined;
  let inverseInfo: InverseInfo | undefined;
  let targetRgb: RGB;

  if (gameMode === 'harmony') {
    const baseHsl: HSL = customTarget
      ? rgbToHsl(customTarget.rgb)
      : {
          h: randomInt(0, 359),
          s: randomInt(58, 92),
          l: randomInt(38, 64),
        };
    const baseRgb = customTarget ? customTarget.rgb : hslToRgb(baseHsl);
    const rule = HARMONY_RULES[randomInt(0, HARMONY_RULES.length - 1)];
    const targetHsl: HSL = {
      h: (baseHsl.h + rule.hueShift) % 360,
      s: baseHsl.s,
      l: baseHsl.l,
    };
    targetRgb = hslToRgb(targetHsl);

    const baseSpecimen: ColorSpecimen = {
      id: `base-${Math.random().toString(36).slice(2, 9)}`,
      rgb: baseRgb,
      hsl: baseHsl,
      hex: rgbToHex(baseRgb),
      name: customTarget?.name || getSpanishColorName(baseHsl),
      formattedCode: formatColorCode(baseRgb, baseHsl, activeFormat),
      isTarget: false,
    };

    harmonyInfo = {
      base: baseSpecimen,
      ruleLabel: rule.ruleLabel,
      ruleDesc: rule.ruleDesc,
      hueShift: rule.hueShift,
    };
  } else if (gameMode === 'contrast') {
    const challengeKind = randomInt(0, 3);
    const baseHue = customTarget ? rgbToHsl(customTarget.rgb).h : randomInt(0, 359);
    let baseHsl: HSL;
    let targetHsl: HSL;
    let taskLabel = '';
    let taskDesc = '';

    if (challengeKind === 0) {
      baseHsl = customTarget
        ? rgbToHsl(customTarget.rgb)
        : { h: baseHue, s: randomInt(48, 86), l: randomInt(22, 46) };
      targetHsl = {
        h: baseHsl.h,
        s: baseHsl.s,
        l: clamp(baseHsl.l + 28, 45, 88),
      };
      taskLabel = 'Brillo +28%';
      taskDesc = 'Encuentra el mismo matiz exactamente un +28% más luminoso.';
    } else if (challengeKind === 1) {
      baseHsl = customTarget
        ? rgbToHsl(customTarget.rgb)
        : { h: baseHue, s: randomInt(48, 86), l: randomInt(54, 78) };
      targetHsl = {
        h: baseHsl.h,
        s: baseHsl.s,
        l: clamp(baseHsl.l - 28, 14, 54),
      };
      taskLabel = 'Sombra -28%';
      taskDesc = 'Identifica el mismo tono un 28% más oscuro y profundo.';
    } else if (challengeKind === 2) {
      baseHsl = customTarget
        ? rgbToHsl(customTarget.rgb)
        : { h: baseHue, s: randomInt(16, 40), l: randomInt(42, 58) };
      targetHsl = {
        h: baseHsl.h,
        s: clamp(baseHsl.s + 42, 60, 96),
        l: baseHsl.l,
      };
      taskLabel = 'Pureza +42%';
      taskDesc = 'Elige la versión con saturación pura (+42% S) manteniendo luminosidad.';
    } else {
      const darkBase = randomInt(0, 1) === 0;
      baseHsl = customTarget
        ? rgbToHsl(customTarget.rgb)
        : {
            h: baseHue,
            s: randomInt(42, 82),
            l: darkBase ? randomInt(16, 26) : randomInt(76, 86),
          };
      targetHsl = {
        h: baseHsl.h,
        s: clamp(baseHsl.s - 8, 28, 85),
        l: getRelativeLuminance(hslToRgb(baseHsl)) > 0.34 ? 18 : 88,
      };
      taskLabel = 'Contraste WCAG AA+';
      taskDesc = 'Encuentra el par legible de alto contraste (≥ 4.5:1) sobre el color base.';
    }

    const baseRgb = customTarget ? customTarget.rgb : hslToRgb(baseHsl);
    targetRgb = hslToRgb(targetHsl);
    const ratio = getContrastRatio(baseRgb, targetRgb);

    const baseSpecimen: ColorSpecimen = {
      id: `cbase-${Math.random().toString(36).slice(2, 9)}`,
      rgb: baseRgb,
      hsl: baseHsl,
      hex: rgbToHex(baseRgb),
      name: customTarget?.name || getSpanishColorName(baseHsl),
      formattedCode: formatColorCode(baseRgb, baseHsl, activeFormat),
      isTarget: false,
    };

    contrastInfo = {
      base: baseSpecimen,
      taskLabel,
      taskDesc,
      targetRatio: ratio,
    };
  } else if (gameMode === 'gradient') {
    const startHsl: HSL = customTarget
      ? rgbToHsl(customTarget.rgb)
      : { h: randomInt(0, 359), s: randomInt(62, 92), l: randomInt(34, 62) };
    const startRgb = customTarget ? customTarget.rgb : hslToRgb(startHsl);
    const hueSpan = randomInt(85, 165) * (randomInt(0, 1) === 0 ? 1 : -1);
    const endHsl: HSL = {
      h: (startHsl.h + hueSpan + 360) % 360,
      s: clamp(startHsl.s + randomInt(-12, 12), 45, 95),
      l: clamp(startHsl.l + randomInt(-14, 14), 28, 72),
    };
    const endRgb = hslToRgb(endHsl);
    const ratios: Array<25 | 50 | 75> = [25, 50, 75];
    const mixPercent = ratios[randomInt(0, ratios.length - 1)];
    const t = mixPercent / 100;
    targetRgb = {
      r: Math.round(startRgb.r + (endRgb.r - startRgb.r) * t),
      g: Math.round(startRgb.g + (endRgb.g - startRgb.g) * t),
      b: Math.round(startRgb.b + (endRgb.b - startRgb.b) * t),
    };

    const startSpecimen: ColorSpecimen = {
      id: `gstart-${Math.random().toString(36).slice(2, 9)}`,
      rgb: startRgb,
      hsl: startHsl,
      hex: rgbToHex(startRgb),
      name: customTarget?.name || getSpanishColorName(startHsl),
      formattedCode: formatColorCode(startRgb, startHsl, activeFormat),
      isTarget: false,
    };
    const endSpecimen: ColorSpecimen = {
      id: `gend-${Math.random().toString(36).slice(2, 9)}`,
      rgb: endRgb,
      hsl: endHsl,
      hex: rgbToHex(endRgb),
      name: getSpanishColorName(endHsl),
      formattedCode: formatColorCode(endRgb, endHsl, activeFormat),
      isTarget: false,
    };
    gradientInfo = {
      start: startSpecimen,
      end: endSpecimen,
      mixPercent,
    };
  } else if (gameMode === 'temperature') {
    const tempChoice = randomInt(0, 2);
    const baseHsl: HSL = customTarget
      ? rgbToHsl(customTarget.rgb)
      : tempChoice === 0
      ? { h: randomInt(165, 245), s: randomInt(48, 82), l: randomInt(40, 62) }
      : tempChoice === 1
      ? { h: randomInt(10, 52), s: randomInt(54, 88), l: randomInt(42, 64) }
      : { h: randomInt(0, 359), s: randomInt(58, 90), l: randomInt(42, 60) };
    const baseRgb = customTarget ? customTarget.rgb : hslToRgb(baseHsl);

    let targetHsl: HSL;
    let taskLabel = '';
    let taskDesc = '';
    let kelvinLabel = '';

    if (tempChoice === 0) {
      targetHsl = {
        h: randomInt(22, 42),
        s: clamp(baseHsl.s + 8, 56, 92),
        l: clamp(baseHsl.l + 4, 42, 68),
      };
      taskLabel = 'Cálido 2700K';
      taskDesc =
        'Lleva la escena hacia luz cálida dorada/ámbar (2700K) manteniendo brillo equilibrado.';
      kelvinLabel = '2700K · Ámbar cálido';
    } else if (tempChoice === 1) {
      targetHsl = {
        h: randomInt(195, 224),
        s: clamp(baseHsl.s + 6, 54, 92),
        l: clamp(baseHsl.l - 2, 38, 66),
      };
      taskLabel = 'Frío 7500K';
      taskDesc =
        'Desplaza el matiz hacia luz fría azulada/cielo de día nublado (7500K).';
      kelvinLabel = '7500K · Azul frío';
    } else {
      targetHsl = {
        h: (baseHsl.h + 180) % 360,
        s: clamp(Math.round(baseHsl.s * 0.48), 18, 46),
        l: clamp(baseHsl.l, 38, 64),
      };
      taskLabel = 'Balance Neutro 5000K';
      taskDesc =
        'Encuentra el contrapeso térmico opuesto con saturación moderada para neutralizar (5000K).';
      kelvinLabel = '5000K · Equilibrio neutro';
    }

    targetRgb = hslToRgb(targetHsl);
    const baseSpecimen: ColorSpecimen = {
      id: `tbase-${Math.random().toString(36).slice(2, 9)}`,
      rgb: baseRgb,
      hsl: baseHsl,
      hex: rgbToHex(baseRgb),
      name: customTarget?.name || getSpanishColorName(baseHsl),
      formattedCode: formatColorCode(baseRgb, baseHsl, activeFormat),
      isTarget: false,
    };

    temperatureInfo = {
      base: baseSpecimen,
      taskLabel,
      taskDesc,
      kelvinLabel,
    };
  } else if (gameMode === 'sequence') {
    const seqType = randomInt(0, 2);
    const startHsl: HSL = customTarget
      ? rgbToHsl(customTarget.rgb)
      : seqType === 0
      ? { h: randomInt(0, 359), s: randomInt(64, 90), l: randomInt(44, 58) }
      : seqType === 1
      ? { h: randomInt(0, 359), s: randomInt(58, 88), l: randomInt(20, 30) }
      : { h: randomInt(0, 359), s: randomInt(16, 28), l: randomInt(44, 58) };

    const hueStep = seqType === 0 ? (randomInt(0, 1) === 0 ? 35 : -35) : 0;
    const lightStep = seqType === 1 ? 16 : 0;
    const satStep = seqType === 2 ? 20 : 0;

    const makeStep = (idx: number): ColorSpecimen => {
      const h: HSL = {
        h: (startHsl.h + hueStep * idx + 360) % 360,
        s: clamp(startHsl.s + satStep * idx, 14, 96),
        l: clamp(startHsl.l + lightStep * idx, 18, 86),
      };
      const rgb = hslToRgb(h);
      return {
        id: `seq-${idx}-${Math.random().toString(36).slice(2, 8)}`,
        rgb,
        hsl: h,
        hex: rgbToHex(rgb),
        name: getSpanishColorName(h),
        formattedCode: formatColorCode(rgb, h, activeFormat),
        isTarget: idx === 3,
      };
    };

    const steps = [makeStep(0), makeStep(1), makeStep(2)];
    const targetStep = makeStep(3);
    targetRgb = targetStep.rgb;

    const patternLabel =
      seqType === 0
        ? `Giro de matiz (${hueStep > 0 ? '+35°' : '-35°'} / paso)`
        : seqType === 1
        ? 'Escala de claridad (+16% L / paso)'
        : 'Escala de pureza (+20% S / paso)';
    const patternDesc =
      seqType === 0
        ? 'Cada ficha rota su ángulo cromático de forma constante. Deduce el 4.º tono de la serie.'
        : seqType === 1
        ? 'Cada ficha aclara su luminosidad un +16% manteniendo el mismo matiz base.'
        : 'Cada ficha gana +20% de saturación pura desde el primer tono hasta el cuarto.';

    sequenceInfo = {
      steps,
      patternLabel,
      patternDesc,
    };
  } else if (gameMode === 'inverse') {
    const baseRgb = customTarget ? customTarget.rgb : generateVividBalancedRgb();
    const baseHsl = rgbToHsl(baseRgb);
    targetRgb = {
      r: 255 - baseRgb.r,
      g: 255 - baseRgb.g,
      b: 255 - baseRgb.b,
    };

    const baseSpecimen: ColorSpecimen = {
      id: `invbase-${Math.random().toString(36).slice(2, 9)}`,
      rgb: baseRgb,
      hsl: baseHsl,
      hex: rgbToHex(baseRgb),
      name: customTarget?.name || getSpanishColorName(baseHsl),
      formattedCode: formatColorCode(baseRgb, baseHsl, activeFormat),
      isTarget: false,
    };

    inverseInfo = {
      base: baseSpecimen,
    };
  } else {
    targetRgb = customTarget ? customTarget.rgb : generateVividBalancedRgb();
  }

  const targetHsl = rgbToHsl(targetRgb);
  const targetSpecimen: ColorSpecimen = {
    id: `target-${Math.random().toString(36).slice(2, 9)}`,
    rgb: targetRgb,
    hsl: targetHsl,
    hex: rgbToHex(targetRgb),
    name:
      gameMode !== 'harmony' &&
      gameMode !== 'contrast' &&
      gameMode !== 'gradient' &&
      gameMode !== 'temperature' &&
      gameMode !== 'sequence' &&
      gameMode !== 'inverse' &&
      customTarget?.name
        ? customTarget.name
        : getSpanishColorName(targetHsl),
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
      const hueJitter =
        difficulty === 'normal' ? randomInt(-55, 55) : randomInt(-24, 24);
      const satJitter =
        difficulty === 'normal' ? randomInt(-28, 28) : randomInt(-16, 16);
      const lightJitter =
        difficulty === 'normal' ? randomInt(-22, 22) : randomInt(-13, 13);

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
    hintText:
      gameMode === 'harmony' && harmonyInfo
        ? `${harmonyInfo.ruleLabel} · Matiz objetivo: ${targetHsl.h}° (${targetSpecimen.name})`
        : gameMode === 'contrast' && contrastInfo
        ? `${contrastInfo.taskLabel} · Luminosidad ${targetHsl.l}% · Ratio ${contrastInfo.targetRatio}:1`
        : gameMode === 'gradient' && gradientInfo
        ? `Mezcla al ${gradientInfo.mixPercent}% · ${targetSpecimen.name} (${targetSpecimen.hex})`
        : gameMode === 'temperature' && temperatureInfo
        ? `${temperatureInfo.kelvinLabel} · ${targetSpecimen.name} (${targetHsl.h}°)`
        : gameMode === 'sequence' && sequenceInfo
        ? `${sequenceInfo.patternLabel} · Objetivo: ${targetSpecimen.name} (${targetSpecimen.hex})`
        : gameMode === 'inverse' && inverseInfo
        ? `Negativo RGB (${targetRgb.r}, ${targetRgb.g}, ${targetRgb.b}) · ${targetSpecimen.name} (${targetSpecimen.hex})`
        : buildHintText(targetRgb, targetHsl),
    harmony: harmonyInfo,
    contrast: contrastInfo,
    gradient: gradientInfo,
    temperature: temperatureInfo,
    sequence: sequenceInfo,
    inverse: inverseInfo,
  };
}
