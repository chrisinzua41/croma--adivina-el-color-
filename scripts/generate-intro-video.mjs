import { execFileSync } from 'child_process';
import fs from 'fs';
import path from 'path';

const rootDir = process.cwd();
const tmpDir = path.resolve(rootDir, '.intro-video-tmp');
const outMp4 = path.resolve(rootDir, 'public/intro-google-croma.mp4');

const FONT_BOLD = '/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf';
const FONT_REG = '/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf';
const FONT_MONO = '/usr/share/fonts/truetype/jetbrains-mono/JetBrainsMono-SemiBold.ttf';

fs.mkdirSync(tmpDir, { recursive: true });
fs.mkdirSync(path.dirname(outMp4), { recursive: true });

function measureTextWidth(text, font, size) {
  const out = execFileSync(
    'convert',
    [
      '-background',
      'none',
      '-font',
      font,
      '-pointsize',
      String(size),
      `label:${text}`,
      '-format',
      '%w',
      'info:',
    ],
    { encoding: 'utf8' }
  ).trim();
  return Number(out) || 0;
}

function renderGlyphStripPng(char, font, size, fill, outPath) {
  const w = Math.max(40, measureTextWidth(char, font, size) + 24);
  const h = Math.round(size * 1.45);
  const baseline = Math.round(size * 1.05);
  execFileSync('convert', [
    '-size',
    `${w}x${h}`,
    'xc:none',
    '-font',
    font,
    '-pointsize',
    String(size),
    '-fill',
    fill,
    '-annotate',
    `+12+${baseline}`,
    char,
    outPath,
  ]);
  return { w, h, baseline, padLeft: 12 };
}

const swatches = [
  { hex: '#4285F4', start: 0.05 },
  { hex: '#EA4335', start: 0.14 },
  { hex: '#FBBC05', start: 0.23 },
  { hex: '#34A853', start: 0.32 },
];

// Create crisp rounded swatch PNGs with ImageMagick (160x104, radius 20)
const swatchPngs = swatches.map((s, idx) => {
  const pngPath = path.join(tmpDir, `swatch_${idx}.png`);
  execFileSync('convert', [
    '-size',
    '160x104',
    'xc:none',
    '-fill',
    s.hex,
    '-stroke',
    'rgba(0,0,0,0.10)',
    '-strokewidth',
    '2',
    '-draw',
    'roundrectangle 1,1 158,102 20,20',
    pngPath,
  ]);
  return { ...s, pngPath };
});

// Measure exact kerning layout for Google × croma
const FONT_SIZE = 136;
const X_SIZE = 96;
const GAP = 42;
const GOOGLE_LETTERS = [
  { ch: 'G', color: '#4285F4', start: 0.26 },
  { ch: 'o', color: '#EA4335', start: 0.33 },
  { ch: 'o', color: '#FBBC05', start: 0.40 },
  { ch: 'g', color: '#4285F4', start: 0.47 },
  { ch: 'l', color: '#34A853', start: 0.54 },
  { ch: 'e', color: '#EA4335', start: 0.61 },
];
const CROMA_LETTERS = [
  { ch: 'c', color: '#121417', start: 0.84 },
  { ch: 'r', color: '#121417', start: 0.91 },
  { ch: 'o', color: '#121417', start: 0.98 },
  { ch: 'm', color: '#121417', start: 1.05 },
  { ch: 'a', color: '#121417', start: 1.12 },
];

const googleWord = GOOGLE_LETTERS.map((l) => l.ch).join('');
const cromaWord = CROMA_LETTERS.map((l) => l.ch).join('');

const googlePrefix = [0];
for (let i = 1; i <= googleWord.length; i += 1) {
  googlePrefix.push(measureTextWidth(googleWord.slice(0, i), FONT_BOLD, FONT_SIZE));
}
const cromaPrefix = [0];
for (let i = 1; i <= cromaWord.length; i += 1) {
  cromaPrefix.push(measureTextWidth(cromaWord.slice(0, i), FONT_BOLD, FONT_SIZE));
}

const googleWidth = googlePrefix[googleWord.length];
const xGlyphWidth = measureTextWidth('×', FONT_REG, X_SIZE);
const cromaWidth = cromaPrefix[cromaWord.length];
const totalWidth = googleWidth + GAP + xGlyphWidth + GAP + cromaWidth;
const wordStartX = Math.round((1920 - totalWidth) / 2);
const wordBaselineY = 612;

const glyphOverlays = [];

GOOGLE_LETTERS.forEach((item, idx) => {
  const pngPath = path.join(tmpDir, `g_${idx}.png`);
  const metrics = renderGlyphStripPng(
    item.ch,
    FONT_BOLD,
    FONT_SIZE,
    item.color,
    pngPath
  );
  glyphOverlays.push({
    pngPath,
    x: wordStartX + googlePrefix[idx] - metrics.padLeft,
    y: wordBaselineY - metrics.baseline,
    start: item.start,
  });
});

// Connector ×
{
  const pngPath = path.join(tmpDir, 'x_conn.png');
  const metrics = renderGlyphStripPng('×', FONT_REG, X_SIZE, '#9AA0A6', pngPath);
  glyphOverlays.push({
    pngPath,
    x: wordStartX + googleWidth + GAP - metrics.padLeft,
    y: wordBaselineY - 12 - metrics.baseline,
    start: 0.72,
  });
}

const cromaStartX = wordStartX + googleWidth + GAP + xGlyphWidth + GAP;
CROMA_LETTERS.forEach((item, idx) => {
  const pngPath = path.join(tmpDir, `c_${idx}.png`);
  const metrics = renderGlyphStripPng(
    item.ch,
    FONT_BOLD,
    FONT_SIZE,
    item.color,
    pngPath
  );
  glyphOverlays.push({
    pngPath,
    x: cromaStartX + cromaPrefix[idx] - metrics.padLeft,
    y: wordBaselineY - metrics.baseline,
    start: item.start,
  });
});

// Total duration: 4.5s at 60fps, 1920x1080
const duration = 4.5;
const inputs = [
  '-f',
  'lavfi',
  '-i',
  `color=c=white:s=1920x1080:r=60:d=${duration}`,
];

for (const s of swatchPngs) {
  inputs.push('-loop', '1', '-t', String(duration), '-i', s.pngPath);
}
for (const g of glyphOverlays) {
  inputs.push('-loop', '1', '-t', String(duration), '-i', g.pngPath);
}

const audioInputIdx = 1 + swatchPngs.length + glyphOverlays.length;
// Warm 3-note studio chime synced to intro reveal (C5=523.25, E5=659.25, G5=783.99)
inputs.push(
  '-f',
  'lavfi',
  '-i',
  `aevalsrc=0.12*sin(2*PI*523.25*t)*exp(-2.8*max(0\\,t-0.15))*gte(t\\,0.15)+0.11*sin(2*PI*659.25*t)*exp(-2.5*max(0\\,t-0.48))*gte(t\\,0.48)+0.13*sin(2*PI*783.99*t)*exp(-1.9*max(0\\,t-0.84))*gte(t\\,0.84):s=44100:d=${duration}`
);

// Position 4 swatches centered: total width = 4*160 + 3*24 = 712 -> startX = 604
const swatchPositions = swatchPngs.map((s, idx) => ({
  ...s,
  x: 604 + idx * 184,
  baseY: 270,
  inputIdx: idx + 1,
}));

const filterParts = [];
let lastLabel = '[0:v]';

// 1. Staggered swatch rise with gentle overshoot settle
swatchPositions.forEach((s, idx) => {
  const fLabel = `sw${idx}`;
  const outLabel = `vs${idx + 1}`;
  filterParts.push(
    `[${s.inputIdx}:v]format=rgba,fade=t=in:st=${s.start}:d=0.26:alpha=1[${fLabel}]`
  );
  // 28px rise with subtle -6px bounce
  const yExpr = `${s.baseY}+28*pow(max(0\\,1-(t-${s.start})/0.38)\\,2)-7*sin(PI*min(1\\,max(0\\,(t-${s.start})/0.45)))*lt(t\\,${(s.start + 0.45).toFixed(2)})`;
  filterParts.push(
    `${lastLabel}[${fLabel}]overlay=x=${s.x}:y='${yExpr}':shortest=1[${outLabel}]`
  );
  lastLabel = `[${outLabel}]`;
});

// 2. HEX labels under each swatch
swatchPositions.forEach((s, idx) => {
  const outLabel = `vh${idx}`;
  const alphaExpr = `min(1\\,max(0\\,(t-${(s.start + 0.12).toFixed(2)})/0.28))`;
  const textX = s.x + 80;
  filterParts.push(
    `${lastLabel}drawtext=fontfile='${FONT_MONO}':text='${s.hex}':fontsize=20:fontcolor=0x5A6270:x=${textX}-text_w/2:y=394:alpha='${alphaExpr}'[${outLabel}]`
  );
  lastLabel = `[${outLabel}]`;
});

// 3. Letter-by-letter pop wave for Google × croma
glyphOverlays.forEach((g, idx) => {
  const inputIdx = 1 + swatchPngs.length + idx;
  const fLabel = `gl${idx}`;
  const outLabel = `vg${idx}`;
  filterParts.push(
    `[${inputIdx}:v]format=rgba,fade=t=in:st=${g.start.toFixed(2)}:d=0.20:alpha=1[${fLabel}]`
  );
  const yExpr = `${g.y}+30*pow(max(0\\,1-(t-${g.start.toFixed(2)})/0.30)\\,2)-6*sin(PI*min(1\\,max(0\\,(t-${g.start.toFixed(2)})/0.36)))*lt(t\\,${(g.start + 0.36).toFixed(2)})`;
  filterParts.push(
    `${lastLabel}[${fLabel}]overlay=x=${g.x}:y='${yExpr}':shortest=1[${outLabel}]`
  );
  lastLabel = `[${outLabel}]`;
});

// 4. "Creado por Chris", subtitle, and smooth fade out at end
const filterComplex = [
  ...filterParts,
  `${lastLabel}drawtext=fontfile='${FONT_BOLD}':text='Creado por Chris':fontsize=36:fontcolor=0x121417:x=(w-text_w)/2:y='705+max(0\\,18*(1-min(1\\,(t-1.22)/0.40)))':alpha='min(1\\,max(0\\,(t-1.22)/0.35))'[vcred]`,
  `[vcred]drawtext=fontfile='${FONT_REG}':text='Entrena tu precisión cromática en HEX, RGB y HSL':fontsize=24:fontcolor=0x5A6270:x=(w-text_w)/2:y='762+max(0\\,14*(1-min(1\\,(t-1.38)/0.40)))':alpha='min(1\\,max(0\\,(t-1.38)/0.35))'[vsub]`,
  `[vsub]fade=t=out:st=4.15:d=0.35:color=white[vout]`,
].join(';');

try {
  execFileSync(
    'ffmpeg',
    [
      '-y',
      ...inputs,
      '-filter_complex',
      filterComplex,
      '-map',
      '[vout]',
      '-map',
      `${audioInputIdx}:a`,
      '-c:v',
      'libx264',
      '-profile:v',
      'high',
      '-level',
      '4.0',
      '-pix_fmt',
      'yuv420p',
      '-r',
      '60',
      '-crf',
      '18',
      '-preset',
      'medium',
      '-c:a',
      'aac',
      '-b:a',
      '128k',
      '-movflags',
      '+faststart',
      '-t',
      String(duration),
      outMp4,
    ],
    { stdio: 'pipe' }
  );
  const stats = fs.statSync(outMp4);
  console.log(`Generated ${outMp4} (${stats.size} bytes)`);
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
