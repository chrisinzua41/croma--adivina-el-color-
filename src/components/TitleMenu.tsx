import { ArrowRight, RefreshCw } from 'lucide-react';
import { useState } from 'react';
import type {
  ColorFormat,
  Difficulty,
  GameMode,
  MatchType,
  PlayerStats,
} from '../types/game';
import {
  formatColorCode,
  getContrastInk,
  getSpanishColorName,
  hslToRgb,
  rgbToHex,
  rgbToHsl,
} from '../utils/colorEngine';

interface TitleMenuProps {
  mode: GameMode;
  difficulty: Difficulty;
  format: ColorFormat;
  matchType: MatchType;
  roundsPerMatch: number;
  stats: PlayerStats;
  onChangeMode: (m: GameMode) => void;
  onChangeDifficulty: (d: Difficulty) => void;
  onChangeFormat: (f: ColorFormat) => void;
  onChangeMatchType: (t: MatchType) => void;
  onStartGame: () => void;
}

const INITIAL_STUDIO_SPECIMENS = [
  { r: 37, g: 99, b: 235 },
  { r: 16, g: 138, b: 98 },
  { r: 217, g: 70, b: 63 },
  { r: 124, g: 58, b: 237 },
  { r: 217, g: 119, b: 6 },
];

export function TitleMenu({
  mode,
  difficulty,
  format,
  matchType,
  roundsPerMatch,
  stats,
  onChangeMode,
  onChangeDifficulty,
  onChangeFormat,
  onChangeMatchType,
  onStartGame,
}: TitleMenuProps) {
  const [specimens, setSpecimens] = useState(INITIAL_STUDIO_SPECIMENS);
  const [specimenIdx, setSpecimenIdx] = useState(0);
  const currentRgb = specimens[specimenIdx];
  const currentHsl = rgbToHsl(currentRgb);
  const currentHex = rgbToHex(currentRgb);
  const currentName = getSpanishColorName(currentHsl);
  const ink = getContrastInk(currentRgb);

  const accuracyRate =
    stats.totalRounds > 0
      ? Math.round((stats.correctRounds / stats.totalRounds) * 100)
      : 0;

  const modes: Array<{ id: GameMode; label: string; desc: string }> = [
    {
      id: 'classic',
      label: 'Código a color',
      desc: 'Lee un código cromático y selecciona la muestra exacta.',
    },
    {
      id: 'reverse',
      label: 'Color a código',
      desc: 'Observa el espécimen de estudio e identifica su código.',
    },
    {
      id: 'mixer',
      label: 'Mezcla Lab',
      desc: 'Calibra los canales RGB o HSL para igualar el color objetivo.',
    },
  ];

  const difficulties: Array<{ id: Difficulty; label: string }> = [
    { id: 'easy', label: 'Fácil' },
    { id: 'normal', label: 'Normal' },
    { id: 'expert', label: 'Experto' },
  ];

  const formats: Array<{ id: ColorFormat; label: string }> = [
    { id: 'hex', label: 'HEX' },
    { id: 'rgb', label: 'RGB' },
    { id: 'hsl', label: 'HSL' },
    { id: 'mixed', label: 'Mixto' },
  ];

  const matchTypes: Array<{ id: MatchType; label: string }> = [
    { id: 'rounds10', label: `${roundsPerMatch} rondas` },
    { id: 'survival', label: 'Supervivencia' },
  ];

  const cycleSpecimen = () => {
    setSpecimenIdx((prev) => (prev + 1) % specimens.length);
  };

  const randomizeSpecimen = () => {
    const h = Math.floor(Math.random() * 360);
    const rgb = hslToRgb({ h, s: 72, l: 50 });
    const nextIdx = (specimenIdx + 1) % specimens.length;
    setSpecimens((prev) => prev.map((item, idx) => (idx === nextIdx ? rgb : item)));
    setSpecimenIdx(nextIdx);
  };

  return (
    <main className="max-w-[1140px] mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
        {/* Left column: Hero headline + Match configuration */}
        <div className="lg:col-span-7 flex flex-col justify-between">
          <div>
            <p className="text-xs font-medium text-[#5A6270] mb-3">
              Estudio de percepción cromática
            </p>
            <h1
              className="text-4xl sm:text-5xl font-bold tracking-tight text-[#121417] leading-[1.08] mb-4"
              style={{ textWrap: 'balance' }}
            >
              Entrena tu ojo para leer el color exacto
            </h1>
            <p className="text-base text-[#4B5563] leading-relaxed max-w-xl mb-8">
              Pon a prueba tu agudeza visual descifrando valores HEX, RGB y HSL, o
              mezclando canales en el laboratorio hasta alcanzar una coincidencia
              perceptual exacta.
            </p>

            {/* Configuration Panel */}
            <div className="bg-white border border-[#E2E5EA] rounded-xl p-5 sm:p-6 space-y-5">
              {/* Modo de juego */}
              <div>
                <span className="block text-xs font-semibold text-[#5A6270] mb-2">
                  Modo de juego
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {modes.map((m) => {
                    const active = mode === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => onChangeMode(m.id)}
                        className={`text-left p-3 rounded-lg border transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#121417] ${
                          active
                            ? 'bg-[#121417] text-white border-[#121417]'
                            : 'bg-[#F5F6F8] text-[#121417] border-transparent hover:border-[#CBD2DC]'
                        }`}
                      >
                        <span className="block text-sm font-semibold whitespace-nowrap">
                          {m.label}
                        </span>
                        <span
                          className={`block text-xs mt-1 leading-snug ${
                            active ? 'text-[#D1D5DB]' : 'text-[#5A6270]'
                          }`}
                        >
                          {m.desc}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Dificultad + Formato + Duración */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
                <div>
                  <span className="block text-xs font-semibold text-[#5A6270] mb-2">
                    Dificultad
                  </span>
                  <div className="flex items-center p-1 bg-[#F5F6F8] rounded-lg">
                    {difficulties.map((d) => {
                      const active = difficulty === d.id;
                      return (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() => onChangeDifficulty(d.id)}
                          className={`flex-1 py-2 px-2 text-xs font-semibold rounded-md transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                            active
                              ? 'bg-white text-[#121417] shadow-xs'
                              : 'text-[#5A6270] hover:text-[#121417]'
                          }`}
                        >
                          {d.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-semibold text-[#5A6270] mb-2">
                    {mode === 'mixer' ? 'Espacio de color' : 'Formato'}
                  </span>
                  <div className="flex items-center p-1 bg-[#F5F6F8] rounded-lg">
                    {formats.map((f) => {
                      // In mixer mode, 'mixed' alternates RGB/HSL per round
                      const active = format === f.id;
                      return (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => onChangeFormat(f.id)}
                          className={`flex-1 py-2 px-1.5 text-xs font-semibold rounded-md transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                            active
                              ? 'bg-white text-[#121417] shadow-xs'
                              : 'text-[#5A6270] hover:text-[#121417]'
                          }`}
                        >
                          {f.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-semibold text-[#5A6270] mb-2">
                    Partida
                  </span>
                  <div className="flex items-center p-1 bg-[#F5F6F8] rounded-lg">
                    {matchTypes.map((t) => {
                      const active = matchType === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => onChangeMatchType(t.id)}
                          className={`flex-1 py-2 px-2 text-xs font-semibold rounded-md transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                            active
                              ? 'bg-white text-[#121417] shadow-xs'
                              : 'text-[#5A6270] hover:text-[#121417]'
                          }`}
                        >
                          {t.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Start CTA */}
              <div className="pt-2 flex flex-wrap items-center justify-between gap-4 border-t border-[#ECEEF2]">
                <div className="text-xs text-[#5A6270] tabular-nums">
                  {mode === 'mixer'
                    ? difficulty === 'easy'
                      ? 'Meta: 75% de similitud mínima'
                      : difficulty === 'normal'
                      ? 'Meta: 84% de similitud mínima'
                      : 'Meta: 91% de similitud mínima'
                    : difficulty === 'easy'
                    ? '3 muestras · Contraste amplio'
                    : difficulty === 'normal'
                    ? '6 muestras · Matices cercanos'
                    : '9 muestras · Precisión de estudio'}
                </div>
                <button
                  type="button"
                  onClick={onStartGame}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#121417] rounded-lg hover:bg-[#2A2F38] active:scale-[0.98] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#121417]"
                >
                  <span>Comenzar partida</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right column: Interactive Studio Swatch Specimen Card */}
        <div className="lg:col-span-5 flex flex-col">
          <div className="flex-1 bg-white border border-[#E2E5EA] rounded-xl p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-[#5A6270]">
                  Muestra interactiva · N.º {String(specimenIdx + 1).padStart(2, '0')}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    if (specimenIdx === specimens.length - 1) {
                      randomizeSpecimen();
                    } else {
                      cycleSpecimen();
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#121417] bg-[#F5F6F8] hover:bg-[#EAECEF] rounded-md transition-colors cursor-pointer"
                  aria-label="Cambiar muestra de color"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Otro tono</span>
                </button>
              </div>

              {/* Pure Color Field */}
              <button
                type="button"
                onClick={cycleSpecimen}
                className="w-full h-56 sm:h-64 rounded-lg border border-black/10 p-5 flex flex-col justify-between text-left transition-colors duration-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#121417]"
                style={{ backgroundColor: currentHex, color: ink }}
                aria-label={`Muestra de color ${currentName} ${currentHex}, pulsa para rotar`}
              >
                <span className="text-xs font-medium opacity-80">
                  Espécimen de calibración
                </span>
                <div>
                  <p className="text-2xl font-bold tracking-tight" style={{ fontFamily: 'var(--font-display)' }}>
                    {currentName}
                  </p>
                  <p className="font-mono text-sm mt-1 tabular-nums opacity-90">
                    {currentHex}
                  </p>
                </div>
              </button>
            </div>

            {/* Technical Specs of Current Swatch */}
            <div className="mt-5 pt-4 border-t border-[#ECEEF2] space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#5A6270]">HEX</span>
                <span className="font-mono font-medium text-[#121417] tabular-nums">
                  {currentHex}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#5A6270]">RGB</span>
                <span className="font-mono font-medium text-[#121417] tabular-nums">
                  {formatColorCode(currentRgb, currentHsl, 'rgb')}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#5A6270]">HSL</span>
                <span className="font-mono font-medium text-[#121417] tabular-nums">
                  {formatColorCode(currentRgb, currentHsl, 'hsl')}
                </span>
              </div>
            </div>

            {/* Personal Bests Strip (Unboxed metadata) */}
            <div className="mt-5 pt-4 border-t border-[#ECEEF2] flex flex-wrap items-center justify-between gap-2 text-xs text-[#5A6270] tabular-nums">
              <span>Récord: {stats.bestScore} pts</span>
              <span aria-hidden="true">·</span>
              <span>Mejor racha: {stats.bestStreak}</span>
              <span aria-hidden="true">·</span>
              <span>Precisión: {accuracyRate}%</span>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
