import type { User } from 'firebase/auth';
import {
  ArrowDownToLine,
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  Clock,
  Copy,
  Gamepad2,
  Gift,
  LayoutGrid,
  Palette,
  Play,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Shuffle,
  Sliders,
  Volume2,
} from 'lucide-react';
import { useState } from 'react';
import {
  getContrastInk,
  getContrastRatio,
  getSpanishColorName,
  getWcagBadge,
  hslToRgb,
  rgbToHex,
  rgbToHsl,
} from '../utils/colorEngine';
import { downloadIntroVideo } from '../utils/downloadIntroHtml';
import {
  playCorrectSound,
  playVictorySound,
  playWrongSound,
} from '../utils/sound';
import { DownloadAppButton } from './DownloadAppButton';
import { GoogleGLogo } from './GoogleGLogo';

interface IntroViewProps {
  skipIntro: boolean;
  authUser: User | null;
  authBusy: boolean;
  welcomeBonusClaimed?: boolean;
  onClaimWelcomeBonus?: () => void;
  onSignInGoogle: () => void;
  onToggleSkipIntro: (skip: boolean) => void;
  onContinueToSetup: () => void;
  onQuickPlay: () => void;
  onReplayVideoIntro: () => void;
}

interface WelcomeSampleRound {
  code: string;
  name: string;
  rgbLabel: string;
  targetHex: string;
  options: Array<{ hex: string; label: string }>;
}

const WELCOME_SAMPLES: WelcomeSampleRound[] = [
  {
    code: '#2563EB',
    name: 'Azul Cobalto',
    rgbLabel: 'rgb(37, 99, 235)',
    targetHex: '#2563EB',
    options: [
      { hex: '#0EA5E9', label: 'Cian cielo' },
      { hex: '#2563EB', label: 'Azul cobalto' },
      { hex: '#6366F1', label: 'Índigo violeta' },
    ],
  },
  {
    code: '#059669',
    name: 'Verde Esmeralda',
    rgbLabel: 'rgb(5, 150, 105)',
    targetHex: '#059669',
    options: [
      { hex: '#059669', label: 'Verde esmeralda' },
      { hex: '#65A30D', label: 'Verde lima' },
      { hex: '#0D9488', label: 'Turquesa profundo' },
    ],
  },
  {
    code: '#EA4335',
    name: 'Coral Vivo',
    rgbLabel: 'rgb(234, 67, 53)',
    targetHex: '#EA4335',
    options: [
      { hex: '#F59E0B', label: 'Ámbar dorado' },
      { hex: '#DB2777', label: 'Rosa fucsia' },
      { hex: '#EA4335', label: 'Coral vivo' },
    ],
  },
  {
    code: '#9333EA',
    name: 'Violeta Eléctrico',
    rgbLabel: 'rgb(147, 51, 234)',
    targetHex: '#9333EA',
    options: [
      { hex: '#9333EA', label: 'Violeta eléctrico' },
      { hex: '#EC4899', label: 'Magenta suave' },
      { hex: '#3B82F6', label: 'Azul real' },
    ],
  },
  {
    code: '#F59E0B',
    name: 'Ámbar Dorado',
    rgbLabel: 'rgb(245, 158, 11)',
    targetHex: '#F59E0B',
    options: [
      { hex: '#EA580C', label: 'Naranja fuego' },
      { hex: '#F59E0B', label: 'Ámbar dorado' },
      { hex: '#84CC16', label: 'Verde lima vivo' },
    ],
  },
];

const WELCOME_HIGHLIGHTS = [
  {
    number: '01',
    title: '10 modos y Fiebre ×1.5',
    description:
      'Incluye Negativo RGB, Secuencia de Matiz, Temperatura Kelvin, Gradiente, Modo Fiebre y Apuesta ×2.',
    targetStep: 0,
    icon: Palette,
    accent: '#4285F4',
  },
  {
    number: '02',
    title: '7 formatos e Infinito Libre',
    description:
      'Juega Infinito Libre, Relámpago 15s, Maratón 20, Contrareloj 60s o completa Misiones Diarias.',
    targetStep: 2,
    icon: Clock,
    accent: '#FBBC05',
  },
  {
    number: '03',
    title: '18 Minijuegos y 5 Cofres',
    description:
      'Cazador de Globos, Bingo 3×3, Complemento Exprés, Mente Maestra RGB, Ruleta y 8 Temas.',
    targetStep: 3,
    icon: ShoppingBag,
    accent: '#EA4335',
  },
  {
    number: '04',
    title: '18 Logros, Niveles y Nube',
    description:
      'Sube hasta nivel 100, desbloquea 18 insignias y sincroniza tu cuenta con Google.',
    targetStep: 4,
    icon: Award,
    accent: '#34A853',
  },
];

const INSTRUCTIONS = [
  {
    number: '01',
    title: 'Los 10 modos principales del juego',
    summary:
      'Diez maneras distintas de entrenar tu ojo cromático en cada partida.',
    icon: Palette,
    accent: '#4285F4',
    items: [
      {
        label: 'Código a color, Negativo RGB y Secuencia',
        text: 'Identifica muestras HEX/RGB/HSL, calcula el color inverso (255−R, 255−G, 255−B) o deduce el 4.º tono progresivo.',
      },
      {
        label: 'Gradiente, Mezcla Lab y Contraste WCAG',
        text: 'Calcula mezclas al 25%/50%/75% entre extremos, calibra RGB/HSL o supera retos de brillo y contraste legible.',
      },
      {
        label: 'Armonía, Temperatura y Memoria Visual',
        text: 'Completa colores complementarios (+180°), calibra Kelvin (2700K/7500K) o memoriza un tono en segundos.',
      },
    ],
  },
  {
    number: '02',
    title: 'Cómo leer cada código de color',
    summary:
      'Aprende a interpretar HEX, RGB y HSL para acertar con criterio y sin adivinar.',
    icon: Sliders,
    accent: '#EA4335',
    items: [
      {
        label: 'HEX (#RRGGBB)',
        text: 'Dos dígitos por canal (Rojo, Verde, Azul) de 00 a FF. Por ejemplo, #2563EB es azul intenso.',
      },
      {
        label: 'RGB (0–255)',
        text: 'Indica la mezcla de luz roja, verde y azul. Valores altos similares forman tonos claros o grises.',
      },
      {
        label: 'HSL (Matiz°, S%, L%)',
        text: '0° es rojo, 120° verde y 240° azul; S mide pureza del color y L la claridad.',
      },
    ],
  },
  {
    number: '03',
    title: 'Modo Fiebre, Apuesta ×2 y Relámpago 15s',
    summary:
      'Multiplica tus puntos con rachas de fuego, bonos de reflejo rápido y Rondas Doradas.',
    icon: Clock,
    accent: '#FBBC05',
    items: [
      {
        label: 'Modo Fiebre ×1.5 y Apuesta ×2',
        text: 'Con 5 aciertos seguidos entras en Fiebre ×1.5 y ganas Bono Reflejo al responder rápido. Activa Apuesta ×2 para doblar el premio.',
      },
      {
        label: 'Contrareloj 60s y Relámpago 15s',
        text: 'Suma +2s por acierto en 60s, o compite con solo 15 segundos ganando +3s y ×1.75 pts por cada acierto.',
      },
      {
        label: 'Bono de 900 000 pts',
        text: 'Si superas el mayor tiempo histórico en supervivencia o rondas sin perder, recibes +900 000 puntos extra.',
      },
    ],
  },
  {
    number: '04',
    title: '18 Minijuegos para sumar más puntos',
    summary:
      'Alterna entre 18 retos de agilidad visual y gana puntos, Misiones Diarias y XP.',
    icon: Gamepad2,
    accent: '#34A853',
    items: [
      {
        label: 'Globos, Atrapacolor y Mente Maestra RGB',
        text: 'Explota globos por color, detén el deslizador en el tono exacto o deduce códigos RGB en 6 intentos.',
      },
      {
        label: 'Impostor, Stroop, Parejas y Caza Veloz',
        text: 'Detecta la casilla distinta, ignora el texto en Stroop, empareja códigos o responde bajo presión.',
      },
      {
        label: 'Invertida, Ojo de Águila, Lluvia HEX y más',
        text: 'Calcula negativos RGB, detecta micro-HEX, atrapa códigos al vuelo y cierra tríadas de +120°.',
      },
    ],
  },
  {
    number: '05',
    title: 'Tienda, Ruleta, Rasca y Gana y Logros',
    summary:
      'Gira la Ruleta, rasca el boleto diario, abre la Caja Cósmica y logra 18 insignias.',
    icon: ShoppingBag,
    accent: '#4285F4',
    items: [
      {
        label: 'Ruleta, Rasca y Gana, Cofres y Temas',
        text: 'Reclama la Ruleta y Rasca y Gana diarios, abre la Caja Cósmica y equipa temas como Atardecer Coral.',
      },
      {
        label: '24 Logros, Niveles y Atajos',
        text: 'Sube hasta nivel 100, desbloquea 24 logros y usa 1–9 para elegir, H para pista y Enter para avanzar.',
      },
      {
        label: 'Guardado con Google',
        text: 'Tu progreso se guarda en el navegador y se sincroniza en la nube al iniciar sesión con Google.',
      },
    ],
  },
  {
    number: '06',
    title: 'Reglas de juego limpio (sin trampas)',
    summary:
      'Disfruta del desafío entrenando tu percepción visual de forma honesta.',
    icon: ShieldCheck,
    accent: '#34A853',
    items: [
      {
        label: 'Solo tu percepción',
        text: 'Juega usando únicamente tu vista: no utilices cuentagotas externos ni extensiones capturadoras de color.',
      },
      {
        label: 'Sin inspeccionar el código',
        text: 'Evita abrir herramientas de desarrollador para leer los valores ocultos de cada ronda.',
      },
      {
        label: 'Compite con honestidad',
        text: 'Cada récord, racha y tiempo en el Top vale por tu propio entrenamiento visual sin trampas.',
      },
    ],
  },
];

export function IntroView({
  skipIntro,
  authUser,
  authBusy,
  welcomeBonusClaimed = false,
  onClaimWelcomeBonus,
  onSignInGoogle,
  onToggleSkipIntro,
  onContinueToSetup,
  onQuickPlay,
  onReplayVideoIntro,
}: IntroViewProps) {
  const [step, setStep] = useState<'welcome' | 'instructions'>('welcome');
  const [instructionIdx, setInstructionIdx] = useState(0);
  const [showAllAtOnce, setShowAllAtOnce] = useState(false);
  const [videoBusy, setVideoBusy] = useState(false);
  const [introDownloaded, setIntroDownloaded] = useState(false);

  // Interactive welcome laboratory state
  const [labTab, setLabTab] = useState<'quiz' | 'mixer' | 'palette'>('quiz');
  const [sampleIdx, setSampleIdx] = useState(0);
  const [pickedHex, setPickedHex] = useState<string | null>(null);
  const [warmUpWins, setWarmUpWins] = useState(0);
  const [audioTested, setAudioTested] = useState(false);

  // Express RGB mixer sandbox state
  const [mixR, setMixR] = useState(66);
  const [mixG, setMixG] = useState(133);
  const [mixB, setMixB] = useState(244);

  // Harmonic palette explorer state
  const [baseHue, setBaseHue] = useState(217);
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  const activeSample = WELCOME_SAMPLES[sampleIdx];
  const sampleMatched = pickedHex === activeSample.targetHex;

  const mixRgb = { r: mixR, g: mixG, b: mixB };
  const mixHex = rgbToHex(mixRgb);
  const mixHsl = rgbToHsl(mixRgb);
  const mixName = getSpanishColorName(mixHsl);
  const mixInk = getContrastInk(mixRgb);
  const ratioWhite = getContrastRatio(mixRgb, { r: 255, g: 255, b: 255 });
  const ratioDark = getContrastRatio(mixRgb, { r: 18, g: 20, b: 23 });

  const harmonySwatches = [
    { label: 'Base', deg: 0 },
    { label: 'Análogo +30°', deg: 30 },
    { label: 'Triádico +120°', deg: 120 },
    { label: 'Complementario +180°', deg: 180 },
    { label: 'Triádico -120°', deg: 240 },
    { label: 'Análogo -30°', deg: 330 },
  ].map((item) => {
    const hsl = { h: (baseHue + item.deg) % 360, s: 76, l: 52 };
    const rgb = hslToRgb(hsl);
    return {
      ...item,
      hex: rgbToHex(rgb),
      name: getSpanishColorName(hsl),
      ink: getContrastInk(rgb),
    };
  });

  const handleCopyHex = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
      setCopiedHex(hex);
      playCorrectSound(2);
      window.setTimeout(() => setCopiedHex(null), 1500);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handlePickSample = (hex: string) => {
    const firstPickForRound = pickedHex === null;
    setPickedHex(hex);
    if (hex === activeSample.targetHex) {
      playCorrectSound(warmUpWins + 1);
      if (firstPickForRound) {
        setWarmUpWins((prev) => prev + 1);
      }
    } else {
      playWrongSound();
    }
  };

  const handleNextSample = () => {
    setPickedHex(null);
    setSampleIdx((prev) => (prev + 1) % WELCOME_SAMPLES.length);
  };

  const handleTestAudio = () => {
    playVictorySound();
    setAudioTested(true);
    window.setTimeout(() => setAudioTested(false), 2000);
  };

  if (step === 'welcome') {
    return (
      <main className="max-w-[1160px] mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
        {/* Hero 2-column presentation */}
        <section className="bg-white border-2 border-[#0F5132]/25 rounded-2xl overflow-hidden shadow-xs">
          <div className="h-2 holiday-stripe" aria-hidden="true" />

          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch divide-y lg:divide-y-0 lg:divide-x divide-[#D6E2DC]">
            {/* Left column: Welcome presentation */}
            <div className="lg:col-span-7 p-6 sm:p-9 flex flex-col justify-between gap-7">
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-3.5 px-5 py-2.5 rounded-xl bg-[#F4F8F6] border border-[#C6DDD3]">
                    <div className="inline-flex items-center gap-2.5 animate-croma-google">
                      <GoogleGLogo className="w-7 h-7 shrink-0" />
                      <span className="text-base font-semibold text-[#121417]">
                        Google
                      </span>
                    </div>
                    <span
                      className="text-base text-[#B91C1C] font-semibold animate-croma-connector"
                      aria-hidden="true"
                    >
                      ×
                    </span>
                    <span
                      className="text-xl font-bold tracking-tight text-[#0F5132] animate-croma-brand"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      croma
                    </span>
                  </div>

                  <p className="text-xs font-semibold text-[#0F5132] animate-croma-fade-up">
                    Creado por <span className="text-[#B91C1C]">Chris</span>
                  </p>
                </div>

                <div className="space-y-3 animate-croma-fade-up">
                  <p className="text-xs font-semibold text-[#B91C1C]">
                    Presentación oficial · Edición Navidad
                  </p>
                  <h1
                    className="text-3xl sm:text-5xl font-bold tracking-tight text-[#121417] leading-[1.08]"
                    style={{ textWrap: 'balance' }}
                  >
                    ¡Feliz Navidad! Te damos la bienvenida a{' '}
                    <span className="inline-flex">
                      <span className="text-[#B91C1C]">c</span>
                      <span className="text-[#0F5132]">r</span>
                      <span className="text-[#D97706]">o</span>
                      <span className="text-[#B91C1C]">m</span>
                      <span className="text-[#0F5132]">a</span>
                      <span className="text-[#121417]">.uy</span>
                    </span>
                  </h1>
                  <p className="text-sm sm:text-base text-[#4B5563] leading-relaxed max-w-xl">
                    Afina tu vista para reconocer códigos{' '}
                    <strong className="text-[#121417]">HEX, RGB y HSL</strong>{' '}
                    sin adivinar. Incluye 10 modos (con Negativo RGB), 7
                    formatos (con Infinito Libre), 21 minijuegos, 6 cofres, 11
                    temas y 24 logros.
                  </p>

                  {/* Compact Difficulty Preview Strip */}
                  <div className="grid grid-cols-3 gap-2 pt-1 max-w-xl">
                    <div className="rounded-lg bg-[#F5F6F8] border border-[#E2E5EA] px-3 py-2">
                      <p className="text-[11px] font-bold text-[#059669]">Fácil</p>
                      <p className="text-[11px] text-[#5A6270] tabular-nums">
                        3 muestras · Contraste amplio
                      </p>
                    </div>
                    <div className="rounded-lg bg-[#F5F6F8] border border-[#E2E5EA] px-3 py-2">
                      <p className="text-[11px] font-bold text-[#2563EB]">Normal</p>
                      <p className="text-[11px] text-[#5A6270] tabular-nums">
                        6 muestras · Matices cercanos
                      </p>
                    </div>
                    <div className="rounded-lg bg-[#F5F6F8] border border-[#E2E5EA] px-3 py-2">
                      <p className="text-[11px] font-bold text-[#DC2626]">Experto</p>
                      <p className="text-[11px] text-[#5A6270] tabular-nums">
                        9 muestras · Precisión estudio
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4 animate-croma-fade-up-late">
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setInstructionIdx(0);
                      setShowAllAtOnce(false);
                      setStep('instructions');
                    }}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#4285F4] hover:bg-[#3367D6] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Ver presentación (6 pasos)</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={onQuickPlay}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Play className="w-4 h-4" />
                    <span>Jugar ahora</span>
                  </button>

                  <button
                    type="button"
                    onClick={onReplayVideoIntro}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-3 text-xs font-semibold text-[#5A6270] hover:text-[#121417] bg-[#F5F6F8] hover:bg-[#EAECEF] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Repetir intro</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleTestAudio}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-3 text-xs font-semibold text-[#121417] bg-white hover:bg-[#F5F6F8] border border-[#E2E5EA] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5 text-[#4285F4]" />
                    <span>{audioTested ? 'Audio OK' : 'Probar audio'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={async () => {
                      setVideoBusy(true);
                      try {
                        await downloadIntroVideo();
                        setIntroDownloaded(true);
                        window.setTimeout(() => setIntroDownloaded(false), 2500);
                      } finally {
                        setVideoBusy(false);
                      }
                    }}
                    disabled={videoBusy}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-3 text-xs font-semibold text-[#121417] bg-white hover:bg-[#F5F6F8] border border-[#E2E5EA] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-55"
                  >
                    {introDownloaded ? (
                      <Check className="w-3.5 h-3.5 text-[#059669]" />
                    ) : (
                      <ArrowDownToLine className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {videoBusy
                        ? 'Preparando...'
                        : introDownloaded
                        ? 'Video descargado'
                        : 'Descargar video (.mp4)'}
                    </span>
                  </button>

                  <DownloadAppButton />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#ECEEF2]">
                  {authUser ? (
                    <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#059669]">
                      <Check className="w-4 h-4 shrink-0" />
                      <span>
                        Conectado como {authUser.displayName || authUser.email}
                      </span>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={onSignInGoogle}
                      disabled={authBusy}
                      className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-[#121417] bg-[#F5F6F8] hover:bg-[#EAECEF] border border-[#E2E5EA] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                    >
                      <GoogleGLogo className="w-4 h-4 shrink-0" />
                      <span>
                        {authBusy
                          ? 'Conectando...'
                          : 'Iniciar sesión con Google'}
                      </span>
                    </button>
                  )}

                  <label className="inline-flex items-center gap-2 text-xs text-[#5A6270] cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={skipIntro}
                      onChange={(e) => onToggleSkipIntro(e.target.checked)}
                      className="w-3.5 h-3.5 rounded border-[#CBD2DC] accent-[#4285F4] cursor-pointer"
                    />
                    <span>Omitir bienvenida la próxima vez</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Right column: 3-tab Interactive Welcome Laboratory */}
            <div className="lg:col-span-5 bg-[#F5F6F8] p-6 sm:p-7 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex rounded-lg bg-[#E9ECF1] p-1">
                    <button
                      type="button"
                      onClick={() => setLabTab('quiz')}
                      className={`px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        labTab === 'quiz'
                          ? 'bg-white text-[#121417] shadow-xs'
                          : 'text-[#5A6270] hover:text-[#121417]'
                      }`}
                    >
                      Prueba
                    </button>
                    <button
                      type="button"
                      onClick={() => setLabTab('mixer')}
                      className={`px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        labTab === 'mixer'
                          ? 'bg-white text-[#121417] shadow-xs'
                          : 'text-[#5A6270] hover:text-[#121417]'
                      }`}
                    >
                      Mezclador
                    </button>
                    <button
                      type="button"
                      onClick={() => setLabTab('palette')}
                      className={`px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        labTab === 'palette'
                          ? 'bg-white text-[#121417] shadow-xs'
                          : 'text-[#5A6270] hover:text-[#121417]'
                      }`}
                    >
                      Paleta
                    </button>
                  </div>

                  <span className="font-mono text-xs text-[#5A6270] tabular-nums">
                    {labTab === 'quiz'
                      ? `${sampleIdx + 1}/${WELCOME_SAMPLES.length} · ${warmUpWins} aciertos`
                      : labTab === 'mixer'
                      ? mixHex
                      : `${baseHue}°`}
                  </span>
                </div>

                {labTab === 'quiz' ? (
                  <div className="bg-white border border-[#E2E5EA] rounded-xl p-5 space-y-4">
                    <div className="flex items-baseline justify-between gap-3">
                      <div>
                        <p className="text-xs text-[#5A6270]">Código objetivo</p>
                        <p className="font-mono text-2xl sm:text-3xl font-bold text-[#121417] tracking-tight tabular-nums">
                          {activeSample.code}
                        </p>
                      </div>
                      <p className="font-mono text-xs text-[#5A6270] tabular-nums">
                        {activeSample.rgbLabel}
                      </p>
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                      {activeSample.options.map((opt) => {
                        const isSelected = pickedHex === opt.hex;
                        const isTarget = opt.hex === activeSample.targetHex;
                        return (
                          <button
                            key={opt.hex}
                            type="button"
                            onClick={() => handlePickSample(opt.hex)}
                            aria-label={`Elegir ${opt.label}`}
                            className={`group rounded-xl border p-2 text-left transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#121417] ${
                              isSelected
                                ? isTarget
                                  ? 'border-[#059669] bg-[#ECFDF5] scale-[1.02]'
                                  : 'border-[#DC2626] bg-[#FEF2F2]'
                                : 'border-[#E2E5EA] bg-white hover:-translate-y-0.5'
                            }`}
                          >
                            <div
                              className="w-full h-20 rounded-lg border border-black/10"
                              style={{ backgroundColor: opt.hex }}
                            />
                            <p className="mt-2 text-[11px] font-medium text-[#121417] truncate">
                              {pickedHex ? opt.label : 'Elegir tono'}
                            </p>
                          </button>
                        );
                      })}
                    </div>

                    {pickedHex ? (
                      <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#ECEEF2]">
                        <p
                          className={`text-xs font-semibold ${
                            sampleMatched ? 'text-[#059669]' : 'text-[#B45309]'
                          }`}
                        >
                          {sampleMatched
                            ? `¡Exacto! Acertaste ${activeSample.name}.`
                            : `Casi — el color correcto es ${activeSample.name}.`}
                        </p>
                        <button
                          type="button"
                          onClick={handleNextSample}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#121417] bg-[#F5F6F8] hover:bg-[#EAECEF] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <span>Otro color</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <p className="text-xs text-[#5A6270] pt-1">
                        Pista: observa qué canal domina en HEX (Rojo · Verde · Azul).
                      </p>
                    )}
                  </div>
                ) : labTab === 'mixer' ? (
                  <div className="bg-white border border-[#E2E5EA] rounded-xl p-5 space-y-4">
                    <div
                      className="rounded-xl p-4 border border-black/10 flex items-center justify-between gap-3"
                      style={{ backgroundColor: mixHex, color: mixInk }}
                    >
                      <div>
                        <p className="text-xs opacity-80">Vista previa en vivo</p>
                        <p className="text-base font-bold">{mixName}</p>
                      </div>
                      <div className="text-right font-mono text-xs tabular-nums">
                        <p className="font-bold">{mixHex}</p>
                        <p className="opacity-85">
                          hsl({mixHsl.h}°, {mixHsl.s}%, {mixHsl.l}%)
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2.5 text-xs">
                      <label className="flex items-center gap-3">
                        <span className="w-12 font-mono font-semibold text-[#DC2626] tabular-nums">
                          R {mixR}
                        </span>
                        <input
                          type="range"
                          min={0}
                          max={255}
                          value={mixR}
                          onChange={(e) => setMixR(Number(e.target.value))}
                          className="flex-1 accent-[#DC2626] cursor-pointer"
                        />
                      </label>
                      <label className="flex items-center gap-3">
                        <span className="w-12 font-mono font-semibold text-[#059669] tabular-nums">
                          G {mixG}
                        </span>
                        <input
                          type="range"
                          min={0}
                          max={255}
                          value={mixG}
                          onChange={(e) => setMixG(Number(e.target.value))}
                          className="flex-1 accent-[#059669] cursor-pointer"
                        />
                      </label>
                      <label className="flex items-center gap-3">
                        <span className="w-12 font-mono font-semibold text-[#2563EB] tabular-nums">
                          B {mixB}
                        </span>
                        <input
                          type="range"
                          min={0}
                          max={255}
                          value={mixB}
                          onChange={(e) => setMixB(Number(e.target.value))}
                          className="flex-1 accent-[#2563EB] cursor-pointer"
                        />
                      </label>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#ECEEF2] text-[11px] font-mono text-[#5A6270] tabular-nums">
                      <div>
                        vs Blanco: <strong className="text-[#121417]">{ratioWhite}:1</strong> ({getWcagBadge(ratioWhite)})
                      </div>
                      <div className="text-right">
                        vs Negro: <strong className="text-[#121417]">{ratioDark}:1</strong> ({getWcagBadge(ratioDark)})
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-white border border-[#E2E5EA] rounded-xl p-5 space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold text-[#121417]">
                          Paleta Armónica en vivo
                        </p>
                        <p className="text-[11px] text-[#5A6270]">
                          Mueve el ángulo o toca una ficha para copiar su HEX.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setBaseHue(Math.floor(Math.random() * 360));
                          playCorrectSound(3);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-[#121417] bg-[#F5F6F8] hover:bg-[#EAECEF] border border-[#E2E5EA] rounded-lg cursor-pointer"
                      >
                        <Shuffle className="w-3 h-3" />
                        <span>Aleatorio</span>
                      </button>
                    </div>

                    <input
                      type="range"
                      min={0}
                      max={359}
                      value={baseHue}
                      onChange={(e) => setBaseHue(Number(e.target.value))}
                      aria-label="Ángulo de matiz base"
                      className="w-full h-2.5 rounded-full cursor-pointer appearance-none"
                      style={{
                        background:
                          'linear-gradient(to right, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #ff00ff, #ff0000)',
                      }}
                    />

                    <div className="grid grid-cols-3 gap-2.5">
                      {harmonySwatches.map((sw) => (
                        <button
                          key={sw.label}
                          type="button"
                          onClick={() => void handleCopyHex(sw.hex)}
                          className="rounded-lg border border-black/10 p-2.5 text-left transition-transform hover:scale-[1.03] cursor-pointer"
                          style={{ backgroundColor: sw.hex, color: sw.ink }}
                        >
                          <div className="flex items-center justify-between gap-1 text-[10px] font-semibold opacity-85">
                            <span className="truncate">{sw.label}</span>
                            {copiedHex === sw.hex ? (
                              <Check className="w-3 h-3 shrink-0" />
                            ) : (
                              <Copy className="w-3 h-3 shrink-0 opacity-70" />
                            )}
                          </div>
                          <p className="font-mono text-xs font-bold mt-2 tabular-nums">
                            {copiedHex === sw.hex ? 'Copiado' : sw.hex}
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* One-time interactive welcome bonus */}
                {onClaimWelcomeBonus && (
                  <div className="bg-white border border-[#E2E5EA] rounded-xl px-4 py-3 flex items-center justify-between gap-3">
                    <div className="text-xs">
                      <p className="font-semibold text-[#121417]">
                        Bono de bienvenida
                      </p>
                      <p className="text-[#5A6270]">
                        {welcomeBonusClaimed
                          ? 'Ya acreditado en tu saldo (+150 pts).'
                          : warmUpWins >= 2
                          ? '¡Prueba superada! Ya puedes reclamar.'
                          : `Acierta 2 muestras arriba (${warmUpWins}/2) para activar.`}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={welcomeBonusClaimed || warmUpWins < 2}
                      onClick={onClaimWelcomeBonus}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                        welcomeBonusClaimed
                          ? 'bg-[#ECFDF5] text-[#059669] cursor-default'
                          : warmUpWins >= 2
                          ? 'bg-[#121417] hover:bg-[#2A2F38] text-white cursor-pointer'
                          : 'bg-[#ECEEF2] text-[#9AA0A6] cursor-not-allowed'
                      }`}
                    >
                      {welcomeBonusClaimed ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Reclamado</span>
                        </>
                      ) : (
                        <>
                          <Gift className="w-3.5 h-3.5" />
                          <span>+150 pts</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between gap-2 text-xs text-[#5A6270]">
                <span>Sin anuncios · Guardado automático</span>
                <button
                  type="button"
                  onClick={onContinueToSetup}
                  className="font-semibold text-[#121417] hover:underline cursor-pointer"
                >
                  Ir directo al menú →
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 4-column game pillars strip */}
        <section
          aria-label="Qué incluye croma"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          {WELCOME_HIGHLIGHTS.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.number}
                type="button"
                onClick={() => {
                  setInstructionIdx(card.targetStep);
                  setShowAllAtOnce(false);
                  setStep('instructions');
                }}
                className="bg-white border border-[#E2E5EA] hover:border-[#121417] rounded-xl p-5 text-left flex flex-col justify-between gap-3 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-white shrink-0"
                    style={{ backgroundColor: card.accent }}
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  <span className="font-mono text-xs font-semibold text-[#5A6270] tabular-nums">
                    {card.number}
                  </span>
                </div>
                <div className="space-y-1">
                  <h2 className="text-sm font-bold text-[#121417]">
                    {card.title}
                  </h2>
                  <p className="text-xs text-[#5A6270] leading-relaxed">
                    {card.description}
                  </p>
                </div>
              </button>
            );
          })}
        </section>
      </main>
    );
  }

  const currentCard = INSTRUCTIONS[instructionIdx];
  const CurrentIcon = currentCard.icon;
  const isLastInstruction = instructionIdx === INSTRUCTIONS.length - 1;

  const handleNextInstruction = () => {
    if (showAllAtOnce || isLastInstruction) {
      onContinueToSetup();
      return;
    }
    setInstructionIdx((prev) => prev + 1);
  };

  const handlePrevInstruction = () => {
    if (showAllAtOnce) {
      setShowAllAtOnce(false);
      return;
    }
    if (instructionIdx === 0) {
      setStep('welcome');
      return;
    }
    setInstructionIdx((prev) => prev - 1);
  };

  return (
    <main className="max-w-[960px] mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
      {/* Header for separated Instructions step */}
      <div className="bg-white border border-[#E2E5EA] rounded-2xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-[#5A6270]">
            <GoogleGLogo className="w-4 h-4 shrink-0" />
            <span>Google × croma.uy · Creado por Chris</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#121417] tabular-nums">
            {showAllAtOnce
              ? 'Las 6 instrucciones del juego (sin trampas)'
              : `Instrucción ${instructionIdx + 1} de ${INSTRUCTIONS.length}`}
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAllAtOnce((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#121417] bg-[#F5F6F8] hover:bg-[#EAECEF] border border-[#E2E5EA] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>{showAllAtOnce ? 'Ver una por una' : 'Ver las 6 juntas'}</span>
          </button>
          <button
            type="button"
            onClick={handlePrevInstruction}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#5A6270] hover:text-[#121417] bg-[#F5F6F8] hover:bg-[#EAECEF] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Atrás</span>
          </button>
        </div>
      </div>

      {/* Step selector strip (01 - 06) */}
      {!showAllAtOnce && (
        <div
          className="grid grid-cols-6 gap-2"
          role="tablist"
          aria-label="Pasos de instrucciones"
        >
          {INSTRUCTIONS.map((item, idx) => {
            const active = idx === instructionIdx;
            const visited = idx < instructionIdx;
            return (
              <button
                key={item.number}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setInstructionIdx(idx)}
                className={`py-2.5 px-2 rounded-xl border text-center transition-colors cursor-pointer tabular-nums ${
                  active
                    ? 'bg-white border-[#121417] text-[#121417] font-bold shadow-xs'
                    : visited
                    ? 'bg-white border-[#D1D5DB] text-[#121417] font-medium'
                    : 'bg-[#ECEEF2] border-transparent text-[#5A6270] hover:text-[#121417]'
                }`}
              >
                <span className="block font-mono text-xs">{item.number}</span>
                <span className="hidden sm:block text-[11px] truncate mt-0.5">
                  {item.title.split(',')[0]}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Single stepped instruction card OR all 6 cards */}
      {showAllAtOnce ? (
        <section
          aria-label="Instrucciones del juego"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 animate-croma-fade-up"
        >
          {INSTRUCTIONS.map((card) => {
            const Icon = card.icon;
            return (
              <article
                key={card.number}
                className="bg-white border border-[#E2E5EA] rounded-xl p-5 flex flex-col gap-3.5"
              >
                <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#ECEEF2]">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-white shrink-0"
                      style={{ backgroundColor: card.accent }}
                    >
                      <Icon className="w-4 h-4" />
                    </span>
                    <h2 className="text-sm font-bold text-[#121417] leading-snug">
                      {card.title}
                    </h2>
                  </div>
                  <span className="font-mono text-xs font-semibold text-[#5A6270] tabular-nums shrink-0">
                    {card.number}
                  </span>
                </div>

                <ul className="space-y-2 text-xs sm:text-sm text-[#4B5563] leading-relaxed">
                  {card.items.map((item) => (
                    <li key={item.label}>
                      <strong className="text-[#121417]">{item.label}:</strong>{' '}
                      {item.text}
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </section>
      ) : (
        <section
          key={currentCard.number}
          aria-label={`Instrucción ${currentCard.number}`}
          className="bg-white border border-[#E2E5EA] rounded-2xl overflow-hidden animate-croma-fade-up"
        >
          <div
            className="h-1.5 w-full"
            style={{ backgroundColor: currentCard.accent }}
            aria-hidden="true"
          />
          <div className="p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#ECEEF2]">
              <div className="flex items-center gap-3.5">
                <span
                  className="w-11 h-11 rounded-xl flex items-center justify-center text-white shrink-0"
                  style={{ backgroundColor: currentCard.accent }}
                >
                  <CurrentIcon className="w-5 h-5" />
                </span>
                <div>
                  <p className="font-mono text-xs font-semibold text-[#5A6270] tabular-nums">
                    Instrucción {currentCard.number} / 06
                  </p>
                  <h2 className="text-2xl font-bold text-[#121417] tracking-tight">
                    {currentCard.title}
                  </h2>
                </div>
              </div>
            </div>

            <p className="text-sm sm:text-base text-[#4B5563]">
              {currentCard.summary}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {currentCard.items.map((item) => (
                <div
                  key={item.label}
                  className="bg-[#F5F6F8] border border-[#E2E5EA] rounded-xl p-4 space-y-1.5"
                >
                  <h3 className="text-sm font-bold text-[#121417]">
                    {item.label}
                  </h3>
                  <p className="text-sm text-[#4B5563] leading-relaxed">
                    {item.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Bottom preference & Next / Play actions */}
      <div className="bg-white border border-[#E2E5EA] rounded-xl px-5 py-4 flex flex-wrap items-center justify-between gap-4">
        <label className="inline-flex items-center gap-2.5 text-sm text-[#4B5563] cursor-pointer select-none">
          <input
            type="checkbox"
            checked={skipIntro}
            onChange={(e) => onToggleSkipIntro(e.target.checked)}
            className="w-4 h-4 rounded border-[#CBD2DC] accent-[#4285F4] cursor-pointer"
          />
          <span>No volver a mostrar esta introducción al inicio</span>
        </label>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onQuickPlay}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#121417] bg-[#F5F6F8] hover:bg-[#EAECEF] border border-[#E2E5EA] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Saltar al juego</span>
          </button>

          <button
            type="button"
            onClick={handleNextInstruction}
            className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-[#4285F4] hover:bg-[#3367D6] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>
              {showAllAtOnce || isLastInstruction
                ? 'Next · Comenzar'
                : `Next (${instructionIdx + 2}/6)`}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </main>
  );
}
