import {
  ArrowDownToLine,
  Check,
  Copy,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  Shuffle,
  SkipForward,
  Snowflake,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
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
  playChristmasChimeSound,
  playCorrectSound,
  playWrongSound,
} from '../utils/sound';
import { DownloadAppButton } from './DownloadAppButton';
import {
  HolidayGarlandBar,
  HolidayOverlay,
  getDaysUntilChristmas,
} from './HolidayOverlay';

interface VideoIntroSplashProps {
  onComplete: () => void;
}

const FALLBACK_DURATION_MS = 4800;
const FALLBACK_FADE_OUT_MS = 4450;
const INTRO_VIDEO_SRC = '/assets/aistudio/intro-google-croma__1__6ec7aa37.mp4';

const CHRISTMAS_SWATCHES = [
  { hex: '#B91C1C', name: 'Rojo Acebo', rgb: 'rgb(185, 28, 28)', delay: '0ms' },
  { hex: '#0F5132', name: 'Verde Pino', rgb: 'rgb(15, 81, 50)', delay: '90ms' },
  { hex: '#D97706', name: 'Oro Campana', rgb: 'rgb(217, 119, 6)', delay: '180ms' },
  { hex: '#2563EB', name: 'Azul Polar', rgb: 'rgb(37, 99, 235)', delay: '270ms' },
];

const SPECTRUM_SWATCHES = [
  { hex: '#4285F4', name: 'Azul Google', rgb: 'rgb(66, 133, 244)', delay: '0ms' },
  { hex: '#EA4335', name: 'Rojo Carmín', rgb: 'rgb(234, 67, 53)', delay: '90ms' },
  { hex: '#FBBC05', name: 'Ámbar Solar', rgb: 'rgb(251, 188, 5)', delay: '180ms' },
  { hex: '#34A853', name: 'Verde Esmeralda', rgb: 'rgb(52, 168, 83)', delay: '270ms' },
];

const GOOGLE_LETTERS = [
  { char: 'G', color: '#B91C1C', delay: '220ms' },
  { char: 'o', color: '#0F5132', delay: '290ms' },
  { char: 'o', color: '#D97706', delay: '360ms' },
  { char: 'g', color: '#B91C1C', delay: '430ms' },
  { char: 'l', color: '#0F5132', delay: '500ms' },
  { char: 'e', color: '#D97706', delay: '570ms' },
];

const CROMA_LETTERS = [
  { char: 'c', color: '#121417', delay: '720ms' },
  { char: 'r', color: '#121417', delay: '790ms' },
  { char: 'o', color: '#121417', delay: '860ms' },
  { char: 'm', color: '#121417', delay: '930ms' },
  { char: 'a', color: '#121417', delay: '1000ms' },
];

function hexToRgbTuple(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '');
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

interface SplashMiniChallenge {
  targetHex: string;
  targetName: string;
  options: Array<{ hex: string; name: string }>;
}

function buildMiniChallenge(): SplashMiniChallenge {
  const baseHue = Math.floor(Math.random() * 360);
  const s = 72 + Math.floor(Math.random() * 18);
  const l = 46 + Math.floor(Math.random() * 14);
  const targetRgb = hslToRgb({ h: baseHue, s, l });
  const targetHex = rgbToHex(targetRgb);
  const targetName = getSpanishColorName({ h: baseHue, s, l });

  const d1Hsl = { h: (baseHue + 55) % 360, s, l };
  const d2Hsl = { h: (baseHue + 185) % 360, s, l };
  const d1Hex = rgbToHex(hslToRgb(d1Hsl));
  const d2Hex = rgbToHex(hslToRgb(d2Hsl));

  const options = [
    { hex: targetHex, name: targetName },
    { hex: d1Hex, name: getSpanishColorName(d1Hsl) },
    { hex: d2Hex, name: getSpanishColorName(d2Hsl) },
  ].sort(() => Math.random() - 0.5);

  return { targetHex, targetName, options };
}

export function VideoIntroSplash({ onComplete }: VideoIntroSplashProps) {
  const isFileProtocol =
    typeof window !== 'undefined' && window.location.protocol === 'file:';

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const finishedRef = useRef(false);
  const [useCssFallback, setUseCssFallback] = useState(isFileProtocol);
  const [exiting, setExiting] = useState(false);
  const [pausedOnIntro, setPausedOnIntro] = useState(false);
  const [muted, setMuted] = useState(true);
  const [loopIntro, setLoopIntro] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<0.75 | 1 | 1.25>(1);
  const [videoProgress, setVideoProgress] = useState(0);
  const [videoDurationSec, setVideoDurationSec] = useState(0);
  const [videoCurrentSec, setVideoCurrentSec] = useState(0);
  const [fallbackRemainingSec, setFallbackRemainingSec] = useState(5);
  const [videoBusy, setVideoBusy] = useState(false);
  const [introDownloaded, setIntroDownloaded] = useState(false);
  const [copiedSwatchHex, setCopiedSwatchHex] = useState(false);
  const [selectedSwatchIdx, setSelectedSwatchIdx] = useState<number>(0);
  const [paletteMode, setPaletteMode] = useState<'christmas' | 'google'>('christmas');
  const [snowEnabled, setSnowEnabled] = useState(true);
  const christmasCountdown = useMemo(() => getDaysUntilChristmas(), []);
  const [customRandomSwatch, setCustomRandomSwatch] = useState<{
    hex: string;
    name: string;
    rgb: string;
  } | null>(null);
  const [miniChallenge, setMiniChallenge] = useState<SplashMiniChallenge>(() =>
    buildMiniChallenge()
  );
  const [miniPick, setMiniPick] = useState<string | null>(null);

  const finishIntro = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setExiting(true);
    window.setTimeout(() => {
      onComplete();
    }, 160);
  };

  // Allow Enter, Space, or Escape to enter the game immediately
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === 'BUTTON' || tag === 'INPUT') return;
        e.preventDefault();
        finishIntro();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  // Sync video play/pause, mute, loop, speed + watchdog so video never hangs on load
  useEffect(() => {
    if (useCssFallback) return;
    const video = videoRef.current;
    if (!video) {
      setUseCssFallback(true);
      return;
    }

    video.muted = muted;
    video.loop = loopIntro;
    video.playbackRate = playbackSpeed;

    if (pausedOnIntro) {
      video.pause();
      return;
    }

    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        setUseCssFallback(true);
      });
    }

    const stallWatchdog = window.setTimeout(() => {
      const current = videoRef.current;
      if (
        !current ||
        (current.readyState === 0 && current.currentTime < 0.05)
      ) {
        setUseCssFallback(true);
      }
    }, 2600);

    return () => window.clearTimeout(stallWatchdog);
  }, [pausedOnIntro, muted, loopIntro, playbackSpeed, useCssFallback]);

  // Fallback timer when offline file:// or video unavailable/stalled
  useEffect(() => {
    if (!useCssFallback || pausedOnIntro) return;

    setFallbackRemainingSec(Math.ceil(FALLBACK_DURATION_MS / 1000));
    const countdownInterval = window.setInterval(() => {
      setFallbackRemainingSec((prev) => Math.max(1, prev - 1));
    }, 1000);

    if (loopIntro) {
      return () => {
        window.clearInterval(countdownInterval);
      };
    }

    const fadeTimer = window.setTimeout(() => {
      setExiting(true);
    }, FALLBACK_FADE_OUT_MS);

    const completeTimer = window.setTimeout(() => {
      if (!finishedRef.current) {
        finishedRef.current = true;
        onComplete();
      }
    }, FALLBACK_DURATION_MS);

    return () => {
      window.clearInterval(countdownInterval);
      window.clearTimeout(fadeTimer);
      window.clearTimeout(completeTimer);
    };
  }, [onComplete, pausedOnIntro, useCssFallback, loopIntro]);

  const handleTogglePause = () => {
    setPausedOnIntro((prev) => !prev);
  };

  const handleToggleSound = () => {
    setMuted((prev) => {
      const nextMuted = !prev;
      if (!nextMuted) {
        playChristmasChimeSound();
        const video = videoRef.current;
        if (video && video.currentTime > 2.2) {
          video.currentTime = 0;
        }
        setPausedOnIntro(false);
      }
      return nextMuted;
    });
  };

  const handleReplayVideo = () => {
    setPausedOnIntro(false);
    setVideoProgress(0);
    setVideoCurrentSec(0);
    if (!useCssFallback && videoRef.current) {
      videoRef.current.currentTime = 0;
      void videoRef.current.play().catch(() => {});
      if (!muted) playChristmasChimeSound();
    } else {
      playChristmasChimeSound();
    }
  };

  const handleDownloadIntro = async () => {
    setPausedOnIntro(true);
    setVideoBusy(true);
    try {
      await downloadIntroVideo();
      setIntroDownloaded(true);
      window.setTimeout(() => setIntroDownloaded(false), 2500);
    } finally {
      setVideoBusy(false);
    }
  };

  const handleSelectSwatch = (idx: number) => {
    setSelectedSwatchIdx(idx);
    setCustomRandomSwatch(null);
    setPausedOnIntro(true);
    playCorrectSound(idx + 1);
  };

  const handleRandomColor = () => {
    setPausedOnIntro(true);
    const hsl = {
      h: Math.floor(Math.random() * 360),
      s: 66 + Math.floor(Math.random() * 26),
      l: 42 + Math.floor(Math.random() * 18),
    };
    const rgb = hslToRgb(hsl);
    setCustomRandomSwatch({
      hex: rgbToHex(rgb),
      name: getSpanishColorName(hsl),
      rgb: `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`,
    });
    playCorrectSound(4);
  };

  const handlePickMiniChallenge = (hex: string) => {
    setPausedOnIntro(true);
    setMiniPick(hex);
    if (hex === miniChallenge.targetHex) {
      playCorrectSound(3);
    } else {
      playWrongSound();
    }
  };

  const handleNewMiniChallenge = () => {
    setPausedOnIntro(true);
    setMiniChallenge(buildMiniChallenge());
    setMiniPick(null);
  };

  const visibleSwatches =
    paletteMode === 'christmas' ? CHRISTMAS_SWATCHES : SPECTRUM_SWATCHES;

  const activeSwatch = useMemo(() => {
    if (customRandomSwatch) return customRandomSwatch;
    return visibleSwatches[selectedSwatchIdx] ?? visibleSwatches[0];
  }, [customRandomSwatch, selectedSwatchIdx, visibleSwatches]);

  const activeSwatchRgb = hexToRgbTuple(activeSwatch.hex);
  const activeSwatchInk = getContrastInk(activeSwatchRgb);
  const activeSwatchHsl = rgbToHsl(activeSwatchRgb);
  const contrastOnWhite = getContrastRatio(activeSwatchRgb, {
    r: 255,
    g: 255,
    b: 255,
  });

  const handleCopyActiveHex = () => {
    navigator.clipboard?.writeText(activeSwatch.hex).catch(() => {});
    setCopiedSwatchHex(true);
    window.setTimeout(() => setCopiedSwatchHex(false), 1600);
  };

  return (
    <div
      className={`fixed inset-0 z-50 bg-[#F4F8F6] overflow-y-auto transition-opacity duration-200 ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      role="dialog"
      aria-modal="true"
      aria-label="Intro oficial de bienvenida Google × croma · Edición Navidad"
    >
      <div className="sticky top-0 z-30">
        <HolidayGarlandBar count={22} />
      </div>
      <HolidayOverlay enabled={snowEnabled} zIndexClass="z-10" />

      <div className="relative z-20 min-h-full flex flex-col items-center justify-center p-4 sm:p-6 pb-28">
        <div className="w-full max-w-[1120px] flex flex-col items-center gap-5 select-none text-center animate-croma-fade-up">
          {/* Top Festive Studio Header Strip */}
          <div className="w-full max-w-[960px] flex flex-wrap items-center justify-between gap-3 px-1">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#0F5132]">
              <Snowflake className="w-4 h-4 text-[#B91C1C]" />
              <span className="text-[#121417]">Google × croma</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#B91C1C]">Edición Navidad</span>
              <span aria-hidden="true" className="hidden sm:inline">·</span>
              <span className="hidden sm:inline text-[#0F5132] tabular-nums">
                {christmasCountdown.label}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSnowEnabled((prev) => !prev)}
                aria-pressed={snowEnabled}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                  snowEnabled
                    ? 'bg-[#0F5132] text-white border-[#0F5132]'
                    : 'bg-white text-[#5A6270] hover:text-[#121417] border-[#D6E2DC]'
                }`}
              >
                <Snowflake className="w-3.5 h-3.5" />
                <span>{snowEnabled ? 'Nieve ON' : 'Nieve'}</span>
              </button>

              <button
                type="button"
                onClick={handleReplayVideo}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-[#0B3B2E] bg-white hover:bg-[#ECFDF5] border border-[#C6DDD3] rounded-lg transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Repetir</span>
              </button>

              {!useCssFallback && (
                <div className="inline-flex items-center bg-white border border-[#C6DDD3] rounded-lg p-0.5 text-[11px] font-mono">
                  {([0.75, 1, 1.25] as const).map((rate) => (
                    <button
                      key={rate}
                      type="button"
                      onClick={() => setPlaybackSpeed(rate)}
                      className={`px-2 py-1 rounded-md font-semibold transition-colors cursor-pointer tabular-nums ${
                        playbackSpeed === rate
                          ? 'bg-[#B91C1C] text-white'
                          : 'text-[#5A6270] hover:text-[#121417]'
                      }`}
                    >
                      {rate}×
                    </button>
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={() => setLoopIntro((prev) => !prev)}
                aria-pressed={loopIntro}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                  loopIntro
                    ? 'bg-[#B91C1C] text-white border-[#B91C1C]'
                    : 'bg-white text-[#5A6270] hover:text-[#121417] border-[#C6DDD3]'
                }`}
                title="Repetir en bucle sin salir automáticamente"
              >
                <Repeat className="w-3.5 h-3.5" />
                <span>{loopIntro ? 'Bucle ON' : 'Bucle'}</span>
              </button>
            </div>
          </div>

          {!useCssFallback ? (
            <div className="relative w-full max-w-[1040px] aspect-video max-h-[64vh] bg-white rounded-2xl overflow-hidden border-2 border-[#0F5132]/30 shadow-[0_20px_55px_rgba(11,59,46,0.14)] flex flex-col">
              {/* Festive Christmas Candy Accent Bar */}
              <div className="h-2 w-full shrink-0 holiday-stripe" aria-hidden="true" />

              <div className="relative flex-1 bg-white overflow-hidden">
                <video
                  ref={videoRef}
                  src={INTRO_VIDEO_SRC}
                  autoPlay
                  muted={muted}
                  loop={loopIntro}
                  playsInline
                  preload="auto"
                  onError={() => setUseCssFallback(true)}
                  onStalled={() => {
                    if ((videoRef.current?.readyState ?? 0) === 0) {
                      setUseCssFallback(true);
                    }
                  }}
                  onLoadedMetadata={() => {
                    const video = videoRef.current;
                    if (video && Number.isFinite(video.duration)) {
                      setVideoDurationSec(video.duration);
                    }
                  }}
                  onTimeUpdate={() => {
                    const video = videoRef.current;
                    if (video && video.duration > 0) {
                      setVideoCurrentSec(video.currentTime);
                      setVideoProgress(
                        Math.min(100, (video.currentTime / video.duration) * 100)
                      );
                    }
                  }}
                  onEnded={() => {
                    if (!pausedOnIntro && !loopIntro) {
                      finishIntro();
                    }
                  }}
                  className="w-full h-full object-contain bg-white"
                />

                {/* Overlay Play / Pause indicator button & Floating Audio Trigger */}
                <div className="absolute inset-x-3 bottom-3 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
                  <div className="inline-flex items-center gap-2 pointer-events-auto">
                    <button
                      type="button"
                      onClick={handleTogglePause}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#121417]/85 hover:bg-[#121417] text-white text-xs font-semibold backdrop-blur-xs transition-colors cursor-pointer"
                    >
                      {pausedOnIntro ? (
                        <Play className="w-3.5 h-3.5" />
                      ) : (
                        <Pause className="w-3.5 h-3.5" />
                      )}
                      <span>{pausedOnIntro ? 'Reanudar' : 'Pausar'}</span>
                    </button>

                    {videoDurationSec > 0 && (
                      <span className="px-2.5 py-1.5 rounded-lg bg-white/90 border border-[#E2E5EA] font-mono text-[11px] font-semibold text-[#121417] tabular-nums">
                        {videoCurrentSec.toFixed(1)}s /{' '}
                        {videoDurationSec.toFixed(1)}s
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={handleToggleSound}
                    className={`pointer-events-auto inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                      muted
                        ? 'bg-[#121417] text-white border-[#121417] hover:bg-[#2A2F38]'
                        : 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0] hover:bg-[#D1FAE5]'
                    }`}
                  >
                    {muted ? (
                      <VolumeX className="w-3.5 h-3.5" />
                    ) : (
                      <Volume2 className="w-3.5 h-3.5" />
                    )}
                    <span>{muted ? 'Activar sonido' : 'Sonido activo'}</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="w-full max-w-[1000px] bg-white rounded-2xl border-2 border-[#0F5132]/30 shadow-[0_20px_55px_rgba(11,59,46,0.12)] overflow-hidden">
              <div className="h-2 w-full holiday-stripe" aria-hidden="true" />

              <div className="flex flex-col items-center gap-7 py-10 px-6 sm:px-10">
                <div
                  className="grid grid-cols-4 gap-3 sm:gap-4 w-full max-w-[480px]"
                  aria-hidden="true"
                >
                  {CHRISTMAS_SWATCHES.map((swatch) => (
                    <div
                      key={swatch.hex}
                      className="animate-croma-prism space-y-1.5"
                      style={{ animationDelay: swatch.delay }}
                    >
                      <div
                        className="h-16 sm:h-20 rounded-xl border border-black/10 shadow-xs"
                        style={{ backgroundColor: swatch.hex }}
                      />
                      <p className="font-mono text-[10px] sm:text-xs font-medium text-[#5A6270] tabular-nums">
                        {swatch.hex}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="space-y-4">
                  <div
                    className="flex flex-wrap items-baseline justify-center gap-x-5 sm:gap-x-7 gap-y-2 font-semibold tracking-[-0.035em] leading-none"
                    style={{
                      fontFamily:
                        '"Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif',
                      fontSize: 'clamp(3.25rem, 10vw, 6.25rem)',
                    }}
                    aria-label="Google y croma"
                  >
                    <span className="inline-flex items-baseline">
                      {GOOGLE_LETTERS.map((letter, idx) => (
                        <span
                          key={idx}
                          className="inline-block animate-croma-letter"
                          style={{
                            color: letter.color,
                            animationDelay: letter.delay,
                          }}
                        >
                          {letter.char}
                        </span>
                      ))}
                    </span>

                    <span
                      className="text-[#9AA0A6] font-medium animate-croma-connector"
                      style={{ fontSize: '0.72em' }}
                      aria-hidden="true"
                    >
                      ×
                    </span>

                    <span
                      className="inline-flex items-baseline font-bold"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {CROMA_LETTERS.map((letter, idx) => (
                        <span
                          key={idx}
                          className="inline-block animate-croma-letter"
                          style={{
                            color: letter.color,
                            animationDelay: letter.delay,
                          }}
                        >
                          {letter.char}
                        </span>
                      ))}
                    </span>
                  </div>

                  <div className="space-y-1.5 animate-croma-fade-up-late">
                    <p className="text-base sm:text-lg font-semibold tracking-wide text-[#5A6270]">
                      Creado por <span className="text-[#121417]">Chris</span>
                    </p>
                    <p className="text-xs sm:text-sm text-[#6B7280]">
                      Entrena tu precisión cromática en HEX, RGB y HSL
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Interactive Holiday Spectrum Explorer + Mini Challenge */}
          <div className="w-full max-w-[960px] bg-white border border-[#C6DDD3] rounded-xl p-4 space-y-3.5 text-left shadow-xs">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
              <div className="md:col-span-7 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="inline-flex items-center p-0.5 bg-[#F4F8F6] border border-[#C6DDD3] rounded-lg text-[11px] font-semibold">
                      <button
                        type="button"
                        onClick={() => {
                          setPaletteMode('christmas');
                          setCustomRandomSwatch(null);
                          setSelectedSwatchIdx(0);
                        }}
                        className={`px-2 py-1 rounded-md transition-colors cursor-pointer ${
                          paletteMode === 'christmas'
                            ? 'bg-[#B91C1C] text-white'
                            : 'text-[#0F5132] hover:bg-white'
                        }`}
                      >
                        Navidad
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setPaletteMode('google');
                          setCustomRandomSwatch(null);
                          setSelectedSwatchIdx(0);
                        }}
                        className={`px-2 py-1 rounded-md transition-colors cursor-pointer ${
                          paletteMode === 'google'
                            ? 'bg-[#0F5132] text-white'
                            : 'text-[#0F5132] hover:bg-white'
                        }`}
                      >
                        Google
                      </button>
                    </div>
                    {visibleSwatches.map((sw, idx) => {
                      const isSelected =
                        !customRandomSwatch && idx === selectedSwatchIdx;
                      return (
                        <button
                          key={sw.hex}
                          type="button"
                          onClick={() => handleSelectSwatch(idx)}
                          aria-label={`Explorar ${sw.name}`}
                          className={`w-8 h-8 rounded-lg border transition-transform cursor-pointer ${
                            isSelected
                              ? 'scale-110 ring-2 ring-[#B91C1C] border-white'
                              : 'border-black/15 hover:scale-105'
                          }`}
                          style={{ backgroundColor: sw.hex }}
                        />
                      );
                    })}
                    <button
                      type="button"
                      onClick={handleRandomColor}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-[#0B3B2E] bg-[#F4F8F6] hover:bg-[#E6F1EC] border border-[#C6DDD3] rounded-lg transition-colors cursor-pointer"
                    >
                      <Shuffle className="w-3 h-3" />
                      <span>Aleatorio</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <div
                      className="px-2.5 py-1 rounded-md font-mono text-[11px] font-semibold tabular-nums border border-black/10"
                      style={{
                        backgroundColor: activeSwatch.hex,
                        color: activeSwatchInk,
                      }}
                    >
                      {activeSwatch.name}
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyActiveHex}
                      aria-label="Copiar código HEX"
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white hover:bg-[#EAECEF] border border-[#E2E5EA] text-[11px] font-mono font-semibold text-[#121417] transition-colors cursor-pointer"
                    >
                      {copiedSwatchHex ? (
                        <Check className="w-3 h-3 text-[#059669]" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                      <span>{copiedSwatchHex ? 'Copiado' : 'Copiar'}</span>
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#5A6270] tabular-nums">
                  <span>
                    {activeSwatch.hex} · {activeSwatch.rgb}
                  </span>
                  <span>
                    hsl({activeSwatchHsl.h}°, {activeSwatchHsl.s}%,{' '}
                    {activeSwatchHsl.l}%) · WCAG {contrastOnWhite}:1 (
                    {getWcagBadge(contrastOnWhite)})
                  </span>
                </div>

                {/* Live hue spectrum bar */}
                <div
                  className="h-2 w-full rounded-full border border-black/10"
                  style={{
                    background:
                      'linear-gradient(to right, #ef4444, #f59e0b, #10b981, #06b6d4, #3b82f6, #8b5cf6, #ec4899, #ef4444)',
                  }}
                />
              </div>

              {/* Interactive 3-swatch Mini-Reto Cromático */}
              <div className="md:col-span-5 bg-white border border-[#E2E5EA] rounded-lg p-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#121417]">
                    <Sparkles className="w-3 h-3 text-[#4285F4]" />
                    <span>Mini-reto: {miniChallenge.targetHex}</span>
                  </span>
                  <button
                    type="button"
                    onClick={handleNewMiniChallenge}
                    className="text-[11px] font-medium text-[#5A6270] hover:text-[#121417] underline cursor-pointer"
                  >
                    Otro
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {miniChallenge.options.map((opt) => {
                    const chosen = miniPick === opt.hex;
                    const right = opt.hex === miniChallenge.targetHex;
                    return (
                      <button
                        key={opt.hex}
                        type="button"
                        onClick={() => handlePickMiniChallenge(opt.hex)}
                        aria-label={opt.name}
                        className={`h-9 rounded-md border transition-transform cursor-pointer ${
                          miniPick
                            ? right
                              ? 'ring-2 ring-[#059669] border-white scale-105'
                              : chosen
                              ? 'ring-2 ring-[#DC2626] opacity-70 border-white'
                              : 'opacity-45 border-black/10'
                            : 'border-black/15 hover:scale-105'
                        }`}
                        style={{ backgroundColor: opt.hex }}
                      />
                    );
                  })}
                </div>
                <p className="text-[11px] text-[#5A6270]">
                  {miniPick === null
                    ? 'Elige el cuadro que coincide con el código HEX.'
                    : miniPick === miniChallenge.targetHex
                    ? `¡Exacto! Era ${miniChallenge.targetName}.`
                    : `Era ${miniChallenge.targetName} (${miniChallenge.targetHex}).`}
                </p>
              </div>
            </div>

            <p className="text-[11px] sm:text-xs text-[#5A6270] pt-2 border-t border-[#E2E5EA] flex flex-wrap items-center justify-between gap-2">
              <span className="font-medium text-[#121417]">
                10 modos · 7 formatos · 21 minijuegos · Fiebre ×1.5 · 6 Cofres · 11 Temas · 24 logros
              </span>
              <span>Toca cualquier color para pausar e inspeccionar</span>
            </p>
          </div>

          {/* Direct download & sound bar */}
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={handleToggleSound}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-medium text-[#121417] bg-[#F5F6F8] hover:bg-[#EAECEF] border border-[#E2E5EA] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {muted ? (
                <VolumeX className="w-3.5 h-3.5 text-[#5A6270]" />
              ) : (
                <Volume2 className="w-3.5 h-3.5 text-[#059669]" />
              )}
              <span>{muted ? 'Activar sonido' : 'Sonido activo'}</span>
            </button>

            <button
              type="button"
              onClick={() => void handleDownloadIntro()}
              disabled={videoBusy}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-55"
            >
              {introDownloaded ? (
                <Check className="w-3.5 h-3.5 text-[#34A853]" />
              ) : (
                <ArrowDownToLine className="w-3.5 h-3.5" />
              )}
              <span>
                {videoBusy
                  ? 'Preparando video...'
                  : introDownloaded
                  ? 'Video descargado'
                  : 'Descargar video (.mp4)'}
              </span>
            </button>

            <DownloadAppButton />
          </div>
        </div>
      </div>

      {/* Bottom festive progress bar & pause/skip controls */}
      <div className="fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-xs border-t border-[#C6DDD3] px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex-1 min-w-[180px] max-w-[380px] space-y-1.5">
          <div className="h-1.5 w-full rounded-full bg-[#E6F1EC] overflow-hidden">
            {useCssFallback ? (
              pausedOnIntro || loopIntro ? (
                <div className="h-full w-full bg-[#0F5132]" />
              ) : (
                <div className="h-full w-full bg-[#B91C1C] animate-croma-progress" />
              )
            ) : (
              <div
                className="h-full bg-[#B91C1C] transition-[width] duration-100"
                style={{ width: `${videoProgress}%` }}
              />
            )}
          </div>
          <p className="text-[11px] font-medium text-[#0B3B2E] tabular-nums">
            {pausedOnIntro
              ? 'Intro en pausa — pulsa Continuar al juego cuando estés listo'
              : loopIntro
              ? 'Modo repetición activo — pulsa Continuar al juego cuando quieras empezar'
              : useCssFallback
              ? `Entrando al juego en ${fallbackRemainingSec}s · ${christmasCountdown.label}`
              : `Intro Edición Navidad · ${christmasCountdown.label} · Creado por Chris`}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleTogglePause}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-medium text-[#0B3B2E] hover:text-[#121417] bg-[#F4F8F6] hover:bg-[#E6F1EC] border border-[#C6DDD3] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {pausedOnIntro ? (
              <Play className="w-3.5 h-3.5" />
            ) : (
              <Pause className="w-3.5 h-3.5" />
            )}
            <span>{pausedOnIntro ? 'Reanudar' : 'Pausar'}</span>
          </button>
          <button
            type="button"
            onClick={finishIntro}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-[#B91C1C] hover:bg-[#991B1B] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>
              {pausedOnIntro || loopIntro ? 'Continuar al juego' : 'Saltar intro'}
            </span>
            <SkipForward className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
