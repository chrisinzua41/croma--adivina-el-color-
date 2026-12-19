import {
  ArrowLeft,
  Brain,
  Check,
  CircleDot,
  Code2,
  Compass,
  Contrast,
  Crosshair,
  Eye,
  Gift,
  Grid2X2,
  Layers,
  Palette,
  Play,
  RotateCcw,
  Scale,
  Sliders,
  Sun,
  Target,
  Timer,
  Zap,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  calculateColorAccuracy,
  clamp,
  getContrastInk,
  getRelativeLuminance,
  hslToRgb,
  rgbToHex,
} from '../utils/colorEngine';
import {
  playCorrectSound,
  playPopSound,
  playVictorySound,
  playWrongSound,
} from '../utils/sound';

type ActiveMiniGame =
  | 'hub'
  | 'impostor'
  | 'stroop'
  | 'simon'
  | 'gradient'
  | 'memory'
  | 'speed'
  | 'express_mix'
  | 'brightness'
  | 'hex_rain'
  | 'harmony_trio'
  | 'inverted'
  | 'eagle'
  | 'balloon_pop'
  | 'color_reflex'
  | 'colorle'
  | 'complement'
  | 'saturation'
  | 'chroma_bingo'
  | 'christmas_gifts'
  | 'hue_slider'
  | 'contrast_duel';

interface MiniGamesViewProps {
  soundEnabled: boolean;
  onEarnPoints: (points: number) => void;
  onOpenShop: () => void;
}

export function MiniGamesView({
  soundEnabled,
  onEarnPoints,
  onOpenShop,
}: MiniGamesViewProps) {
  const [activeGame, setActiveGame] = useState<ActiveMiniGame>('hub');

  return (
    <main className="max-w-[1040px] mx-auto px-4 sm:px-6 py-8 sm:py-12">
      {activeGame === 'hub' && (
        <div className="space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-[#C6DDD3]">
            <div>
              <p className="text-xs font-semibold text-[#B91C1C] mb-1">
                Edición Navidad · 21 minijuegos para sumar puntos de Tienda
              </p>
              <h1 className="text-3xl font-bold tracking-tight text-[#0B3B2E]">
                Minijuegos
              </h1>
            </div>

            <button
              type="button"
              onClick={onOpenShop}
              className="px-4 py-2 text-xs font-semibold text-[#0B3B2E] bg-white border border-[#C6DDD3] hover:bg-[#ECFDF5] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Canjear puntos en la Tienda
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
            <div className="bg-white border border-[#E2E5EA] rounded-xl p-6 flex flex-col justify-between gap-5">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs text-[#5A6270]">
                  <Eye className="w-4 h-4 text-[#121417]" />
                  <span>45 segundos · Agudeza visual</span>
                </div>
                <h2 className="text-xl font-bold text-[#121417]">
                  El Impostor
                </h2>
                <p className="text-sm text-[#4B5563] leading-relaxed">
                  Encuentra el único cuadro con un matiz distinto en la
                  cuadrícula. Cada nivel reduce la diferencia y amplía el
                  tablero.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveGame('impostor')}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg transition-colors cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Jugar El Impostor</span>
              </button>
            </div>

            <div className="bg-white border border-[#E2E5EA] rounded-xl p-6 flex flex-col justify-between gap-5">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs text-[#5A6270]">
                  <Zap className="w-4 h-4 text-[#121417]" />
                  <span>30 segundos · Reflejos</span>
                </div>
                <h2 className="text-xl font-bold text-[#121417]">
                  Efecto Stroop
                </h2>
                <p className="text-sm text-[#4B5563] leading-relaxed">
                  Pulsa el color real de la tinta en que está escrita la palabra,
                  sin dejarte engañar por lo que lees.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveGame('stroop')}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg transition-colors cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Jugar Efecto Stroop</span>
              </button>
            </div>

            <div className="bg-white border border-[#E2E5EA] rounded-xl p-6 flex flex-col justify-between gap-5">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs text-[#5A6270]">
                  <Grid2X2 className="w-4 h-4 text-[#121417]" />
                  <span>Por niveles · Memoria</span>
                </div>
                <h2 className="text-xl font-bold text-[#121417]">
                  Secuencia Croma
                </h2>
                <p className="text-sm text-[#4B5563] leading-relaxed">
                  Observa y escucha la secuencia de paneles de color y repítela
                  en el mismo orden para multiplicar tus puntos.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveGame('simon')}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg transition-colors cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Jugar Secuencia Croma</span>
              </button>
            </div>

            <div className="bg-white border border-[#E2E5EA] rounded-xl p-6 flex flex-col justify-between gap-5">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs text-[#5A6270]">
                  <Palette className="w-4 h-4 text-[#121417]" />
                  <span>Sin límite · Precisión</span>
                </div>
                <h2 className="text-xl font-bold text-[#121417]">
                  Ordena el Degradado
                </h2>
                <p className="text-sm text-[#4B5563] leading-relaxed">
                  Intercambia las fichas centrales hasta completar una
                  transición perfecta entre el color inicial y el final.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveGame('gradient')}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg transition-colors cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Jugar Degradado</span>
              </button>
            </div>

            <div className="bg-white border border-[#E2E5EA] rounded-xl p-6 flex flex-col justify-between gap-5">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs text-[#5A6270]">
                  <Layers className="w-4 h-4 text-[#121417]" />
                  <span>6 parejas · Retención</span>
                </div>
                <h2 className="text-xl font-bold text-[#121417]">
                  Memoria Croma
                </h2>
                <p className="text-sm text-[#4B5563] leading-relaxed">
                  Encuentra las 6 parejas de colores ocultas en el tablero en la
                  menor cantidad de movimientos posible.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveGame('memory')}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg transition-colors cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Jugar Memoria Croma</span>
              </button>
            </div>

            <div className="bg-white border border-[#E2E5EA] rounded-xl p-6 flex flex-col justify-between gap-5">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs text-[#5A6270]">
                  <Timer className="w-4 h-4 text-[#121417]" />
                  <span>25 segundos · Velocidad</span>
                </div>
                <h2 className="text-xl font-bold text-[#121417]">
                  Caza Veloz
                </h2>
                <p className="text-sm text-[#4B5563] leading-relaxed">
                  Contrarreloj de reflejos: identifica el tono idéntico al
                  objetivo entre 4 muestras muy similares antes de que acabe el
                  tiempo.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveGame('speed')}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg transition-colors cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Jugar Caza Veloz</span>
              </button>
            </div>

            <div className="bg-white border border-[#E2E5EA] rounded-xl p-6 flex flex-col justify-between gap-5">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs text-[#5A6270]">
                  <Sliders className="w-4 h-4 text-[#121417]" />
                  <span>6 rondas · Calibración</span>
                </div>
                <h2 className="text-xl font-bold text-[#121417]">
                  Mezcla Express
                </h2>
                <p className="text-sm text-[#4B5563] leading-relaxed">
                  Dos canales RGB vienen fijos. Ajusta el único canal faltante
                  hasta igualar el objetivo con al menos 88% de similitud.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveGame('express_mix')}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg transition-colors cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Jugar Mezcla Express</span>
              </button>
            </div>

            <div className="bg-white border border-[#E2E5EA] rounded-xl p-6 flex flex-col justify-between gap-5">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs text-[#5A6270]">
                  <Sun className="w-4 h-4 text-[#121417]" />
                  <span>30 segundos · Luminancia</span>
                </div>
                <h2 className="text-xl font-bold text-[#121417]">
                  Duelo de Brillo
                </h2>
                <p className="text-sm text-[#4B5563] leading-relaxed">
                  Compara dos muestras de color y elige al instante cuál tiene
                  mayor luminancia relativa WCAG.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveGame('brightness')}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg transition-colors cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Jugar Duelo de Brillo</span>
              </button>
            </div>

            <div className="bg-white border border-[#E2E5EA] rounded-xl p-6 flex flex-col justify-between gap-5">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs text-[#5A6270]">
                  <Code2 className="w-4 h-4 text-[#121417]" />
                  <span>30 segundos · Lectura HEX</span>
                </div>
                <h2 className="text-xl font-bold text-[#121417]">
                  Lluvia HEX
                </h2>
                <p className="text-sm text-[#4B5563] leading-relaxed">
                  Observa la muestra principal y atrapa el código hexadecimal
                  exacto entre 4 códigos antes de que termine el reloj.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveGame('hex_rain')}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg transition-colors cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Jugar Lluvia HEX</span>
              </button>
            </div>

            <div className="bg-white border border-[#E2E5EA] rounded-xl p-6 flex flex-col justify-between gap-5">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs text-[#5A6270]">
                  <Compass className="w-4 h-4 text-[#121417]" />
                  <span>6 rondas · Tríadas</span>
                </div>
                <h2 className="text-xl font-bold text-[#121417]">
                  Trío Armónico
                </h2>
                <p className="text-sm text-[#4B5563] leading-relaxed">
                  Completa la tríada cromática exacta (+120° y +240°) eligiendo
                  el tercer matiz que cierra el equilibrio de color.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveGame('harmony_trio')}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg transition-colors cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Jugar Trío Armónico</span>
              </button>
            </div>

            <div className="bg-white border border-[#E2E5EA] rounded-xl p-6 flex flex-col justify-between gap-5">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs text-[#5A6270]">
                  <Contrast className="w-4 h-4 text-[#121417]" />
                  <span>30 segundos · Inverso RGB</span>
                </div>
                <h2 className="text-xl font-bold text-[#121417]">
                  Paleta Invertida
                </h2>
                <p className="text-sm text-[#4B5563] leading-relaxed">
                  Encuentra el negativo RGB exacto (255−R, 255−G, 255−B) de la
                  muestra principal contrarreloj.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveGame('inverted')}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg transition-colors cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Jugar Paleta Invertida</span>
              </button>
            </div>

            <div className="bg-white border border-[#E2E5EA] rounded-xl p-6 flex flex-col justify-between gap-5">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs text-[#5A6270]">
                  <Target className="w-4 h-4 text-[#121417]" />
                  <span>6 rondas · Micro HEX</span>
                </div>
                <h2 className="text-xl font-bold text-[#121417]">
                  Ojo de Águila
                </h2>
                <p className="text-sm text-[#4B5563] leading-relaxed">
                  Distingue el código HEX exacto frente a 3 distractores que
                  difieren por apenas unos dígitos en un canal.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveGame('eagle')}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg transition-colors cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Jugar Ojo de Águila</span>
              </button>
            </div>

            <div className="bg-white border border-[#E2E5EA] rounded-xl p-6 flex flex-col justify-between gap-5">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs text-[#5A6270]">
                  <CircleDot className="w-4 h-4 text-[#121417]" />
                  <span>30 segundos · Reflejos arcade</span>
                </div>
                <h2 className="text-xl font-bold text-[#121417]">
                  Cazador de Globos
                </h2>
                <p className="text-sm text-[#4B5563] leading-relaxed">
                  Explota únicamente los globos del color pedido mientras cambia el
                  objetivo y acumula rachas explosivas.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveGame('balloon_pop')}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg transition-colors cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Jugar Globos</span>
              </button>
            </div>

            <div className="bg-white border border-[#E2E5EA] rounded-xl p-6 flex flex-col justify-between gap-5">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs text-[#5A6270]">
                  <Crosshair className="w-4 h-4 text-[#121417]" />
                  <span>6 rondas · Sincronía</span>
                </div>
                <h2 className="text-xl font-bold text-[#121417]">
                  Atrapacolor Relámpago
                </h2>
                <p className="text-sm text-[#4B5563] leading-relaxed">
                  Detén la barra cromática en movimiento en el instante exacto en
                  que iguale al color objetivo.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveGame('color_reflex')}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg transition-colors cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Jugar Atrapacolor</span>
              </button>
            </div>

            <div className="bg-white border border-[#E2E5EA] rounded-xl p-6 flex flex-col justify-between gap-5">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs text-[#5A6270]">
                  <Brain className="w-4 h-4 text-[#121417]" />
                  <span>6 intentos · Deducción RGB</span>
                </div>
                <h2 className="text-xl font-bold text-[#121417]">
                  Mente Maestra RGB
                </h2>
                <p className="text-sm text-[#4B5563] leading-relaxed">
                  Descifra los niveles ocultos de Rojo, Verde y Azul (0–9) usando
                  pistas visuales de sube, baja o exacto.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveGame('colorle')}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg transition-colors cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Jugar Mente Maestra</span>
              </button>
            </div>

            <div className="bg-white border border-[#E2E5EA] rounded-xl p-6 flex flex-col justify-between gap-5">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs text-[#5A6270]">
                  <Compass className="w-4 h-4 text-[#121417]" />
                  <span>30 segundos · Opuestos +180°</span>
                </div>
                <h2 className="text-xl font-bold text-[#121417]">
                  Complemento Exprés
                </h2>
                <p className="text-sm text-[#4B5563] leading-relaxed">
                  Encuentra el color exactamente opuesto en el círculo
                  cromático (+180°) entre 4 muestras contrarreloj.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveGame('complement')}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg transition-colors cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Jugar Complemento</span>
              </button>
            </div>

            <div className="bg-white border border-[#E2E5EA] rounded-xl p-6 flex flex-col justify-between gap-5">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs text-[#5A6270]">
                  <Sliders className="w-4 h-4 text-[#121417]" />
                  <span>6 rondas · Saturación y Luz</span>
                </div>
                <h2 className="text-xl font-bold text-[#121417]">
                  Desafío Pastel y Matiz
                </h2>
                <p className="text-sm text-[#4B5563] leading-relaxed">
                  El matiz ya viene fijado: calibra saturación y luminosidad
                  hasta igualar el tono objetivo con al menos 88% de similitud.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveGame('saturation')}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg transition-colors cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Jugar Pastel y Matiz</span>
              </button>
            </div>

            <div className="bg-white border border-[#E2E5EA] rounded-xl p-6 flex flex-col justify-between gap-5">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs text-[#5A6270]">
                  <Grid2X2 className="w-4 h-4 text-[#121417]" />
                  <span>35 segundos · Tablero 3×3</span>
                </div>
                <h2 className="text-xl font-bold text-[#121417]">
                  Bingo Cromático 3×3
                </h2>
                <p className="text-sm text-[#4B5563] leading-relaxed">
                  Localiza las muestras pedidas en el cartón 3×3 para completar
                  tableros enteros y acumular bonos de bingo rápido.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveGame('chroma_bingo')}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg transition-colors cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Jugar Bingo 3×3</span>
              </button>
            </div>

            <div className="bg-[#0B3B2E] text-white border-2 border-[#B91C1C]/70 rounded-xl overflow-hidden flex flex-col justify-between">
              <div className="h-1.5 w-full holiday-stripe" aria-hidden="true" />
              <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs text-[#A7F3D0]">
                    <Gift className="w-4 h-4 text-[#FBBF24]" />
                    <span>35 segundos · Navidad</span>
                  </div>
                  <h2 className="text-xl font-bold">Regalos Navideños</h2>
                  <p className="text-sm text-[#D1FAE5]/90 leading-relaxed">
                    Abre el paquete de regalo envuelto en el color exacto que
                    pide el código HEX antes de que termine la cuenta atrás.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveGame('christmas_gifts')}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold text-white bg-[#B91C1C] hover:bg-[#991B1B] rounded-lg transition-colors cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Jugar Regalos</span>
                </button>
              </div>
            </div>

            <div className="bg-white border border-[#E2E5EA] rounded-xl p-6 flex flex-col justify-between gap-5">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs text-[#5A6270]">
                  <Compass className="w-4 h-4 text-[#121417]" />
                  <span>6 rondas · Precisión H°</span>
                </div>
                <h2 className="text-xl font-bold text-[#121417]">
                  Ruleta de Matiz
                </h2>
                <p className="text-sm text-[#4B5563] leading-relaxed">
                  Observa la muestra y ajusta el deslizador circular de matiz
                  (0°–359°) hasta clavar el ángulo cromático exacto.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveGame('hue_slider')}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg transition-colors cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Jugar Ruleta H°</span>
              </button>
            </div>

            <div className="bg-white border border-[#E2E5EA] rounded-xl p-6 flex flex-col justify-between gap-5">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs text-[#5A6270]">
                  <Scale className="w-4 h-4 text-[#121417]" />
                  <span>30 segundos · Accesibilidad</span>
                </div>
                <h2 className="text-xl font-bold text-[#121417]">
                  Duelo WCAG
                </h2>
                <p className="text-sm text-[#4B5563] leading-relaxed">
                  Compara dos tarjetas de texto y fondo lado a lado y elige la
                  que ofrece mayor contraste de legibilidad WCAG.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveGame('contrast_duel')}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg transition-colors cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Jugar Duelo WCAG</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {activeGame === 'impostor' && (
        <ImpostorGame
          soundEnabled={soundEnabled}
          onEarnPoints={onEarnPoints}
          onExit={() => setActiveGame('hub')}
        />
      )}

      {activeGame === 'stroop' && (
        <StroopGame
          soundEnabled={soundEnabled}
          onEarnPoints={onEarnPoints}
          onExit={() => setActiveGame('hub')}
        />
      )}

      {activeGame === 'simon' && (
        <SimonCromaGame
          soundEnabled={soundEnabled}
          onEarnPoints={onEarnPoints}
          onExit={() => setActiveGame('hub')}
        />
      )}

      {activeGame === 'gradient' && (
        <GradientOrderGame
          soundEnabled={soundEnabled}
          onEarnPoints={onEarnPoints}
          onExit={() => setActiveGame('hub')}
        />
      )}

      {activeGame === 'memory' && (
        <MemoryMatchGame
          soundEnabled={soundEnabled}
          onEarnPoints={onEarnPoints}
          onExit={() => setActiveGame('hub')}
        />
      )}

      {activeGame === 'speed' && (
        <SpeedHuntGame
          soundEnabled={soundEnabled}
          onEarnPoints={onEarnPoints}
          onExit={() => setActiveGame('hub')}
        />
      )}

      {activeGame === 'express_mix' && (
        <ExpressMixGame
          soundEnabled={soundEnabled}
          onEarnPoints={onEarnPoints}
          onExit={() => setActiveGame('hub')}
        />
      )}

      {activeGame === 'brightness' && (
        <BrightnessDuelGame
          soundEnabled={soundEnabled}
          onEarnPoints={onEarnPoints}
          onExit={() => setActiveGame('hub')}
        />
      )}

      {activeGame === 'hex_rain' && (
        <HexRainGame
          soundEnabled={soundEnabled}
          onEarnPoints={onEarnPoints}
          onExit={() => setActiveGame('hub')}
        />
      )}

      {activeGame === 'harmony_trio' && (
        <HarmonyTrioGame
          soundEnabled={soundEnabled}
          onEarnPoints={onEarnPoints}
          onExit={() => setActiveGame('hub')}
        />
      )}

      {activeGame === 'inverted' && (
        <InvertedPaletteGame
          soundEnabled={soundEnabled}
          onEarnPoints={onEarnPoints}
          onExit={() => setActiveGame('hub')}
        />
      )}

      {activeGame === 'eagle' && (
        <EagleEyeGame
          soundEnabled={soundEnabled}
          onEarnPoints={onEarnPoints}
          onExit={() => setActiveGame('hub')}
        />
      )}

      {activeGame === 'balloon_pop' && (
        <BalloonPopGame
          soundEnabled={soundEnabled}
          onEarnPoints={onEarnPoints}
          onExit={() => setActiveGame('hub')}
        />
      )}

      {activeGame === 'color_reflex' && (
        <ColorReflexGame
          soundEnabled={soundEnabled}
          onEarnPoints={onEarnPoints}
          onExit={() => setActiveGame('hub')}
        />
      )}

      {activeGame === 'colorle' && (
        <ColorleGame
          soundEnabled={soundEnabled}
          onEarnPoints={onEarnPoints}
          onExit={() => setActiveGame('hub')}
        />
      )}

      {activeGame === 'complement' && (
        <ComplementExpressGame
          soundEnabled={soundEnabled}
          onEarnPoints={onEarnPoints}
          onExit={() => setActiveGame('hub')}
        />
      )}

      {activeGame === 'saturation' && (
        <SaturationChallengeGame
          soundEnabled={soundEnabled}
          onEarnPoints={onEarnPoints}
          onExit={() => setActiveGame('hub')}
        />
      )}

      {activeGame === 'chroma_bingo' && (
        <ChromaBingoGame
          soundEnabled={soundEnabled}
          onEarnPoints={onEarnPoints}
          onExit={() => setActiveGame('hub')}
        />
      )}

      {activeGame === 'christmas_gifts' && (
        <ChristmasGiftsGame
          soundEnabled={soundEnabled}
          onEarnPoints={onEarnPoints}
          onExit={() => setActiveGame('hub')}
        />
      )}

      {activeGame === 'hue_slider' && (
        <HueSliderGame
          soundEnabled={soundEnabled}
          onEarnPoints={onEarnPoints}
          onExit={() => setActiveGame('hub')}
        />
      )}

      {activeGame === 'contrast_duel' && (
        <ContrastDuelGame
          soundEnabled={soundEnabled}
          onEarnPoints={onEarnPoints}
          onExit={() => setActiveGame('hub')}
        />
      )}
    </main>
  );
}

/* -------------------------------------------------------------------------- */
/* Mini-juego 1: El Impostor                                                   */
/* -------------------------------------------------------------------------- */

interface ImpostorPuzzle {
  gridSize: number;
  baseHex: string;
  oddHex: string;
  oddIndex: number;
}

function buildImpostorPuzzle(level: number): ImpostorPuzzle {
  const gridSize = level <= 2 ? 3 : level <= 5 ? 4 : level <= 9 ? 5 : 6;
  const total = gridSize * gridSize;
  const h = Math.floor(Math.random() * 360);
  const s = 48 + Math.floor(Math.random() * 40);
  const l = 34 + Math.floor(Math.random() * 32);

  const deltaL = Math.max(4, Math.round(22 - level * 1.6));
  const deltaH = Math.max(4, Math.round(18 - level * 1.2));
  const dir = Math.random() > 0.5 ? 1 : -1;

  const baseHex = rgbToHex(hslToRgb({ h, s, l }));
  const oddHex = rgbToHex(
    hslToRgb({
      h: (h + dir * deltaH + 360) % 360,
      s,
      l: clamp(l + dir * deltaL, 14, 88),
    })
  );

  return {
    gridSize,
    baseHex,
    oddHex,
    oddIndex: Math.floor(Math.random() * total),
  };
}

function ImpostorGame({
  soundEnabled,
  onEarnPoints,
  onExit,
}: {
  soundEnabled: boolean;
  onEarnPoints: (pts: number) => void;
  onExit: () => void;
}) {
  const [level, setLevel] = useState(1);
  const [timeLeft, setTimeLeft] = useState(45);
  const [runPoints, setRunPoints] = useState(0);
  const [finished, setFinished] = useState(false);
  const [puzzle, setPuzzle] = useState<ImpostorPuzzle>(() =>
    buildImpostorPuzzle(1)
  );

  useEffect(() => {
    if (finished) return;
    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setFinished(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [finished]);

  const handleRestart = () => {
    setLevel(1);
    setTimeLeft(45);
    setRunPoints(0);
    setFinished(false);
    setPuzzle(buildImpostorPuzzle(1));
  };

  const handleTileClick = (idx: number) => {
    if (finished) return;
    if (idx === puzzle.oddIndex) {
      const gained = 35 * level;
      if (soundEnabled) playCorrectSound(level);
      setRunPoints((prev) => prev + gained);
      onEarnPoints(gained);
      const nextLevel = level + 1;
      setLevel(nextLevel);
      setTimeLeft((prev) => Math.min(60, prev + 2));
      setPuzzle(buildImpostorPuzzle(nextLevel));
    } else {
      if (soundEnabled) playWrongSound();
      setTimeLeft((prev) => Math.max(0, prev - 3));
    }
  };

  const totalTiles = puzzle.gridSize * puzzle.gridSize;

  return (
    <div className="max-w-[680px] mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E2E5EA]">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5A6270] hover:text-[#121417] cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Minijuegos</span>
        </button>

        <div className="flex items-center gap-3 text-sm text-[#5A6270] tabular-nums">
          <span>
            Nivel: <strong className="text-[#121417]">{level}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Tiempo: <strong className="text-[#121417]">{timeLeft}s</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Ganado: <strong className="text-[#121417]">+{runPoints} pts</strong>
          </span>
        </div>
      </div>

      {!finished ? (
        <div className="bg-white border border-[#E2E5EA] rounded-xl p-5 sm:p-6 space-y-4">
          <p className="text-sm font-medium text-[#121417] text-center">
            Encuentra y pulsa el único cuadro con un color distinto
          </p>

          <div
            className="grid gap-2.5 max-w-[440px] mx-auto"
            style={{
              gridTemplateColumns: `repeat(${puzzle.gridSize}, minmax(0, 1fr))`,
            }}
          >
            {Array.from({ length: totalTiles }).map((_, idx) => {
              const isOdd = idx === puzzle.oddIndex;
              return (
                <button
                  key={`${level}-${idx}`}
                  type="button"
                  onClick={() => handleTileClick(idx)}
                  aria-label={`Cuadro ${idx + 1}`}
                  className="aspect-square min-h-[44px] rounded-lg border border-black/10 transition-transform duration-100 hover:scale-[1.03] active:scale-[0.97] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#121417]"
                  style={{
                    backgroundColor: isOdd ? puzzle.oddHex : puzzle.baseHex,
                  }}
                />
              );
            })}
          </div>
        </div>
      ) : (
        <div className="bg-white border border-[#E2E5EA] rounded-xl p-8 text-center space-y-4">
          <p className="text-xs font-medium text-[#5A6270]">Tiempo terminado</p>
          <h2 className="text-3xl font-bold text-[#121417] tabular-nums">
            +{runPoints} puntos
          </h2>
          <p className="text-sm text-[#4B5563]">
            Alcanzaste el nivel <strong>{level}</strong> y tus puntos ya se
            sumaron a tu saldo de la Tienda.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Jugar de nuevo</span>
            </button>
            <button
              type="button"
              onClick={onExit}
              className="px-4 py-2.5 text-xs font-medium text-[#121417] bg-[#F5F6F8] hover:bg-[#EAECEF] rounded-lg cursor-pointer"
            >
              Otros minijuegos
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Mini-juego 2: Efecto Stroop                                                 */
/* -------------------------------------------------------------------------- */

const STROOP_COLORS = [
  { id: 'rojo', label: 'ROJO', hex: '#DC2626' },
  { id: 'azul', label: 'AZUL', hex: '#2563EB' },
  { id: 'verde', label: 'VERDE', hex: '#059669' },
  { id: 'ambar', label: 'ÁMBAR', hex: '#D97706' },
  { id: 'violeta', label: 'VIOLETA', hex: '#7C3AED' },
  { id: 'negro', label: 'NEGRO', hex: '#121417' },
] as const;

interface StroopPrompt {
  wordLabel: string;
  inkId: string;
  inkHex: string;
}

function buildStroopPrompt(): StroopPrompt {
  const wordIdx = Math.floor(Math.random() * STROOP_COLORS.length);
  let inkIdx = Math.floor(Math.random() * STROOP_COLORS.length);
  if (inkIdx === wordIdx) {
    inkIdx = (inkIdx + 1 + Math.floor(Math.random() * (STROOP_COLORS.length - 1))) % STROOP_COLORS.length;
  }
  return {
    wordLabel: STROOP_COLORS[wordIdx].label,
    inkId: STROOP_COLORS[inkIdx].id,
    inkHex: STROOP_COLORS[inkIdx].hex,
  };
}

function StroopGame({
  soundEnabled,
  onEarnPoints,
  onExit,
}: {
  soundEnabled: boolean;
  onEarnPoints: (pts: number) => void;
  onExit: () => void;
}) {
  const [timeLeft, setTimeLeft] = useState(30);
  const [hits, setHits] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [streak, setStreak] = useState(0);
  const [runPoints, setRunPoints] = useState(0);
  const [finished, setFinished] = useState(false);
  const [prompt, setPrompt] = useState<StroopPrompt>(() => buildStroopPrompt());

  useEffect(() => {
    if (finished) return;
    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setFinished(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [finished]);

  const handleRestart = () => {
    setTimeLeft(30);
    setHits(0);
    setAttempts(0);
    setStreak(0);
    setRunPoints(0);
    setFinished(false);
    setPrompt(buildStroopPrompt());
  };

  const handleChoice = (colorId: string) => {
    if (finished) return;
    setAttempts((prev) => prev + 1);
    if (colorId === prompt.inkId) {
      const nextStreak = streak + 1;
      const gained = 60 + Math.min(nextStreak, 6) * 15;
      if (soundEnabled) playCorrectSound(nextStreak);
      setHits((prev) => prev + 1);
      setStreak(nextStreak);
      setRunPoints((prev) => prev + gained);
      onEarnPoints(gained);
    } else {
      if (soundEnabled) playWrongSound();
      setStreak(0);
    }
    setPrompt(buildStroopPrompt());
  };

  const accuracy = attempts > 0 ? Math.round((hits / attempts) * 100) : 0;

  return (
    <div className="max-w-[680px] mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E2E5EA]">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5A6270] hover:text-[#121417] cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Minijuegos</span>
        </button>

        <div className="flex items-center gap-3 text-sm text-[#5A6270] tabular-nums">
          <span>
            Racha: <strong className="text-[#121417]">{streak}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Tiempo: <strong className="text-[#121417]">{timeLeft}s</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Ganado: <strong className="text-[#121417]">+{runPoints} pts</strong>
          </span>
        </div>
      </div>

      {!finished ? (
        <div className="space-y-5">
          <div className="bg-white border border-[#E2E5EA] rounded-xl p-8 sm:p-10 text-center space-y-2">
            <p className="text-xs font-medium text-[#5A6270]">
              Elige el color de la TINTA, no lo que dice la palabra
            </p>
            <p
              className="text-4xl sm:text-5xl font-bold tracking-tight select-none"
              style={{
                fontFamily: 'var(--font-display)',
                color: prompt.inkHex,
              }}
            >
              {prompt.wordLabel}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {STROOP_COLORS.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => handleChoice(c.id)}
                className="min-h-[56px] px-4 py-3 bg-white border border-[#E2E5EA] hover:border-[#121417] rounded-xl flex items-center gap-3 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#121417]"
              >
                <span
                  className="w-5 h-5 rounded border border-black/15 shrink-0"
                  style={{ backgroundColor: c.hex }}
                />
                <span className="text-sm font-semibold text-[#121417]">
                  {c.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-white border border-[#E2E5EA] rounded-xl p-8 text-center space-y-4">
          <p className="text-xs font-medium text-[#5A6270]">Ronda finalizada</p>
          <h2 className="text-3xl font-bold text-[#121417] tabular-nums">
            +{runPoints} puntos
          </h2>
          <p className="text-sm text-[#4B5563] tabular-nums">
            {hits} aciertos de {attempts} intentos ({accuracy}% de precisión).
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Jugar de nuevo</span>
            </button>
            <button
              type="button"
              onClick={onExit}
              className="px-4 py-2.5 text-xs font-medium text-[#121417] bg-[#F5F6F8] hover:bg-[#EAECEF] rounded-lg cursor-pointer"
            >
              Otros minijuegos
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Mini-juego 3: Secuencia Croma (Memoria)                                     */
/* -------------------------------------------------------------------------- */

const SIMON_PADS = [
  { id: 0, name: 'Cobalto', hex: '#2563EB', ink: '#FFFFFF' },
  { id: 1, name: 'Esmeralda', hex: '#10B981', ink: '#121417' },
  { id: 2, name: 'Ámbar', hex: '#F59E0B', ink: '#121417' },
  { id: 3, name: 'Carmesí', hex: '#EF4444', ink: '#FFFFFF' },
] as const;

function SimonCromaGame({
  soundEnabled,
  onEarnPoints,
  onExit,
}: {
  soundEnabled: boolean;
  onEarnPoints: (pts: number) => void;
  onExit: () => void;
}) {
  const [sequence, setSequence] = useState<number[]>(() => [
    Math.floor(Math.random() * 4),
  ]);
  const [playerStep, setPlayerStep] = useState(0);
  const [activePad, setActivePad] = useState<number | null>(null);
  const [isShowing, setIsShowing] = useState(true);
  const [gameOver, setGameOver] = useState(false);
  const [runPoints, setRunPoints] = useState(0);
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const playSequence = useCallback(
    (seq: number[]) => {
      clearTimers();
      setIsShowing(true);
      setPlayerStep(0);

      seq.forEach((padId, index) => {
        const startMs = 450 + index * 560;
        const t1 = window.setTimeout(() => {
          setActivePad(padId);
          if (soundEnabled) playCorrectSound(padId);
        }, startMs);
        const t2 = window.setTimeout(() => {
          setActivePad(null);
        }, startMs + 340);
        timersRef.current.push(t1, t2);
      });

      const endMs = 450 + seq.length * 560;
      const tEnd = window.setTimeout(() => {
        setIsShowing(false);
      }, endMs);
      timersRef.current.push(tEnd);
    },
    [clearTimers, soundEnabled]
  );

  useEffect(() => {
    playSequence(sequence);
    return () => clearTimers();
  }, [sequence, playSequence, clearTimers]);

  const handleRestart = () => {
    setGameOver(false);
    setRunPoints(0);
    setSequence([Math.floor(Math.random() * 4)]);
  };

  const handlePadPress = (padId: number) => {
    if (isShowing || gameOver) return;

    setActivePad(padId);
    const tFlash = window.setTimeout(() => setActivePad(null), 180);
    timersRef.current.push(tFlash);

    if (padId !== sequence[playerStep]) {
      if (soundEnabled) playWrongSound();
      setGameOver(true);
      return;
    }

    if (soundEnabled) playCorrectSound(padId);
    const nextStep = playerStep + 1;

    if (nextStep === sequence.length) {
      const gained = 90 * sequence.length;
      setRunPoints((prev) => prev + gained);
      onEarnPoints(gained);
      if (soundEnabled) playVictorySound();
      setIsShowing(true);
      const tNext = window.setTimeout(() => {
        setSequence((prev) => [...prev, Math.floor(Math.random() * 4)]);
      }, 650);
      timersRef.current.push(tNext);
    } else {
      setPlayerStep(nextStep);
    }
  };

  return (
    <div className="max-w-[680px] mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E2E5EA]">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5A6270] hover:text-[#121417] cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Minijuegos</span>
        </button>

        <div className="flex items-center gap-3 text-sm text-[#5A6270] tabular-nums">
          <span>
            Nivel: <strong className="text-[#121417]">{sequence.length}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Ganado: <strong className="text-[#121417]">+{runPoints} pts</strong>
          </span>
        </div>
      </div>

      {!gameOver ? (
        <div className="bg-white border border-[#E2E5EA] rounded-xl p-5 sm:p-6 space-y-5">
          <p className="text-sm font-medium text-[#121417] text-center">
            {isShowing
              ? 'Observa la secuencia...'
              : `Tu turno (${playerStep} / ${sequence.length})`}
          </p>

          <div className="grid grid-cols-2 gap-3.5 max-w-[420px] mx-auto">
            {SIMON_PADS.map((pad) => {
              const isLit = activePad === pad.id;
              return (
                <button
                  key={pad.id}
                  type="button"
                  disabled={isShowing}
                  onClick={() => handlePadPress(pad.id)}
                  className={`h-32 sm:h-36 rounded-xl border border-black/15 p-4 flex flex-col justify-between text-left transition-all duration-100 cursor-pointer disabled:cursor-default focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#121417] ${
                    isLit
                      ? 'scale-[0.96] ring-4 ring-[#121417] brightness-110'
                      : 'opacity-90 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: pad.hex, color: pad.ink }}
                >
                  <span className="font-mono text-xs font-semibold opacity-80">
                    {pad.id + 1}
                  </span>
                  <span className="text-base font-bold">{pad.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="bg-white border border-[#E2E5EA] rounded-xl p-8 text-center space-y-4">
          <p className="text-xs font-medium text-[#5A6270]">
            Secuencia interrumpida
          </p>
          <h2 className="text-3xl font-bold text-[#121417] tabular-nums">
            +{runPoints} puntos
          </h2>
          <p className="text-sm text-[#4B5563]">
            Llegaste al nivel <strong>{sequence.length}</strong>. Los puntos
            ganados ya están en tu saldo de la Tienda.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Intentar de nuevo</span>
            </button>
            <button
              type="button"
              onClick={onExit}
              className="px-4 py-2.5 text-xs font-medium text-[#121417] bg-[#F5F6F8] hover:bg-[#EAECEF] rounded-lg cursor-pointer"
            >
              Otros minijuegos
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Mini-juego 4: Ordena el Degradado                                          */
/* -------------------------------------------------------------------------- */

interface GradientTile {
  orderIndex: number;
  hex: string;
}

interface GradientPuzzle {
  startHex: string;
  endHex: string;
  middleTiles: GradientTile[];
}

function buildGradientPuzzle(): GradientPuzzle {
  const h1 = Math.floor(Math.random() * 360);
  const hDelta = (Math.random() > 0.5 ? 1 : -1) * (45 + Math.floor(Math.random() * 75));
  const h2 = (h1 + hDelta + 360) % 360;
  const s1 = 58 + Math.floor(Math.random() * 30);
  const s2 = 58 + Math.floor(Math.random() * 30);
  const l1 = 26 + Math.floor(Math.random() * 14);
  const l2 = 64 + Math.floor(Math.random() * 18);

  const steps = 7;
  const palette: string[] = [];
  for (let i = 0; i < steps; i += 1) {
    const t = i / (steps - 1);
    const h = (h1 + hDelta * t + 360) % 360;
    const s = Math.round(s1 + (s2 - s1) * t);
    const l = Math.round(l1 + (l2 - l1) * t);
    palette.push(rgbToHex(hslToRgb({ h, s, l })));
  }

  const orderedMiddle: GradientTile[] = palette.slice(1, 6).map((hex, idx) => ({
    orderIndex: idx,
    hex,
  }));

  const shuffled = [...orderedMiddle].sort(() => Math.random() - 0.5);
  if (shuffled.every((t, idx) => t.orderIndex === idx)) {
    const tmp = shuffled[0];
    shuffled[0] = shuffled[shuffled.length - 1];
    shuffled[shuffled.length - 1] = tmp;
  }

  return {
    startHex: palette[0],
    endHex: palette[palette.length - 1],
    middleTiles: shuffled,
  };
}

function GradientOrderGame({
  soundEnabled,
  onEarnPoints,
  onExit,
}: {
  soundEnabled: boolean;
  onEarnPoints: (pts: number) => void;
  onExit: () => void;
}) {
  const [level, setLevel] = useState(1);
  const [puzzle, setPuzzle] = useState<GradientPuzzle>(() => buildGradientPuzzle());
  const [selectedSlot, setSelectedSlot] = useState<number | null>(null);
  const [checkedCorrectCount, setCheckedCorrectCount] = useState<number | null>(null);
  const [runPoints, setRunPoints] = useState(0);

  const handleTileClick = (slotIdx: number) => {
    if (checkedCorrectCount !== null) return;
    if (selectedSlot === null) {
      setSelectedSlot(slotIdx);
      return;
    }
    if (selectedSlot === slotIdx) {
      setSelectedSlot(null);
      return;
    }
    setPuzzle((prev) => {
      const next = [...prev.middleTiles];
      const temp = next[selectedSlot];
      next[selectedSlot] = next[slotIdx];
      next[slotIdx] = temp;
      return { ...prev, middleTiles: next };
    });
    setSelectedSlot(null);
  };

  const handleCheck = () => {
    if (checkedCorrectCount !== null) return;
    const exact = puzzle.middleTiles.filter(
      (tile, idx) => tile.orderIndex === idx
    ).length;
    setCheckedCorrectCount(exact);

    if (exact === puzzle.middleTiles.length) {
      const gained = 160 + level * 20;
      if (soundEnabled) playVictorySound();
      setRunPoints((prev) => prev + gained);
      onEarnPoints(gained);
    } else if (exact > 0) {
      const gained = exact * 25;
      if (soundEnabled) playCorrectSound(exact);
      setRunPoints((prev) => prev + gained);
      onEarnPoints(gained);
    } else {
      if (soundEnabled) playWrongSound();
    }
  };

  const handleNext = () => {
    setLevel((prev) => prev + 1);
    setPuzzle(buildGradientPuzzle());
    setSelectedSlot(null);
    setCheckedCorrectCount(null);
  };

  return (
    <div className="max-w-[740px] mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E2E5EA]">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5A6270] hover:text-[#121417] cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Minijuegos</span>
        </button>

        <div className="flex items-center gap-3 text-sm text-[#5A6270] tabular-nums">
          <span>
            Ronda: <strong className="text-[#121417]">{level}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Ganado: <strong className="text-[#121417]">+{runPoints} pts</strong>
          </span>
        </div>
      </div>

      <div className="bg-white border border-[#E2E5EA] rounded-xl p-5 sm:p-6 space-y-5">
        <div className="text-center space-y-1">
          <h2 className="text-lg font-bold text-[#121417]">
            Ordena el Degradado
          </h2>
          <p className="text-xs text-[#5A6270]">
            Los extremos están fijos. Toca dos cuadros centrales para
            intercambiarlos hasta lograr una transición suave.
          </p>
        </div>

        <div className="grid grid-cols-7 gap-2">
          {/* Fixed Start */}
          <div className="space-y-1.5 text-center">
            <div
              className="h-28 sm:h-36 rounded-lg border-2 border-[#121417] flex items-end justify-center p-1.5"
              style={{ backgroundColor: puzzle.startHex }}
            >
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-white/90 text-[#121417]">
                Inicio
              </span>
            </div>
          </div>

          {/* Interactive Middle Slots */}
          {puzzle.middleTiles.map((tile, slotIdx) => {
            const isSelected = selectedSlot === slotIdx;
            const isExact =
              checkedCorrectCount !== null && tile.orderIndex === slotIdx;
            const isWrong =
              checkedCorrectCount !== null && tile.orderIndex !== slotIdx;
            return (
              <button
                key={`${level}-${tile.orderIndex}`}
                type="button"
                disabled={checkedCorrectCount !== null}
                onClick={() => handleTileClick(slotIdx)}
                aria-label={`Ficha móvil ${slotIdx + 1}`}
                className={`h-28 sm:h-36 rounded-lg border transition-all cursor-pointer disabled:cursor-default flex items-end justify-center p-1.5 ${
                  isSelected
                    ? 'ring-3 ring-[#4285F4] scale-[1.03] border-[#4285F4]'
                    : isExact
                    ? 'ring-2 ring-[#059669] border-[#059669]'
                    : isWrong
                    ? 'opacity-70 border-[#DC2626]'
                    : 'border-black/15 hover:scale-[1.02]'
                }`}
                style={{ backgroundColor: tile.hex }}
              >
                {checkedCorrectCount !== null && (
                  <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-white/90 text-[#121417]">
                    {tile.orderIndex + 1}
                  </span>
                )}
              </button>
            );
          })}

          {/* Fixed End */}
          <div className="space-y-1.5 text-center">
            <div
              className="h-28 sm:h-36 rounded-lg border-2 border-[#121417] flex items-end justify-center p-1.5"
              style={{ backgroundColor: puzzle.endHex }}
            >
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-white/90 text-[#121417]">
                Fin
              </span>
            </div>
          </div>
        </div>

        <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
          {checkedCorrectCount === null ? (
            <>
              <span className="text-xs text-[#5A6270]">
                {selectedSlot !== null
                  ? `Ficha ${selectedSlot + 1} seleccionada · elige otra para intercambiar`
                  : 'Toca una ficha del centro para moverla'}
              </span>
              <button
                type="button"
                onClick={handleCheck}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg transition-colors cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Comprobar degradado</span>
              </button>
            </>
          ) : (
            <>
              <span className="text-sm font-semibold text-[#121417]">
                {checkedCorrectCount === 5
                  ? `¡Degradado perfecto! +${160 + level * 20} pts`
                  : `${checkedCorrectCount} de 5 en su posición (+${checkedCorrectCount * 25} pts)`}
              </span>
              <button
                type="button"
                onClick={handleNext}
                className="px-5 py-2.5 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg transition-colors cursor-pointer"
              >
                Siguiente degradado
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Mini-juego 5: Memoria Croma (Parejas)                                      */
/* -------------------------------------------------------------------------- */

const MEMORY_COLOR_POOL = [
  { id: 'c1', name: 'Cobalto', hex: '#2563EB' },
  { id: 'c2', name: 'Carmesí', hex: '#DC2626' },
  { id: 'c3', name: 'Esmeralda', hex: '#10B981' },
  { id: 'c4', name: 'Ámbar', hex: '#F59E0B' },
  { id: 'c5', name: 'Violeta', hex: '#7C3AED' },
  { id: 'c6', name: 'Turquesa', hex: '#06B6D4' },
  { id: 'c7', name: 'Fucsia', hex: '#DB2777' },
  { id: 'c8', name: 'Oliva', hex: '#65A30D' },
] as const;

interface MemoryCard {
  uid: number;
  pairId: string;
  name: string;
  hex: string;
}

function buildMemoryDeck(): MemoryCard[] {
  const chosen = [...MEMORY_COLOR_POOL]
    .sort(() => Math.random() - 0.5)
    .slice(0, 6);
  const doubled = [...chosen, ...chosen].map((c, idx) => ({
    uid: idx,
    pairId: c.id,
    name: c.name,
    hex: c.hex,
  }));
  return doubled.sort(() => Math.random() - 0.5);
}

function MemoryMatchGame({
  soundEnabled,
  onEarnPoints,
  onExit,
}: {
  soundEnabled: boolean;
  onEarnPoints: (pts: number) => void;
  onExit: () => void;
}) {
  const [deck, setDeck] = useState<MemoryCard[]>(() => buildMemoryDeck());
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [runPoints, setRunPoints] = useState(0);
  const [locked, setLocked] = useState(false);

  const isComplete = matchedPairIds.length === 6;

  const handleRestart = () => {
    setDeck(buildMemoryDeck());
    setFlippedIndices([]);
    setMatchedPairIds([]);
    setMoves(0);
    setRunPoints(0);
    setLocked(false);
  };

  const handleCardClick = (idx: number) => {
    if (locked || isComplete) return;
    const card = deck[idx];
    if (!card || matchedPairIds.includes(card.pairId)) return;
    if (flippedIndices.includes(idx)) return;

    const nextFlipped = [...flippedIndices, idx];
    setFlippedIndices(nextFlipped);

    if (nextFlipped.length < 2) return;

    setMoves((prev) => prev + 1);
    const first = deck[nextFlipped[0]];
    const second = deck[nextFlipped[1]];

    if (first && second && first.pairId === second.pairId) {
      const nextMatched = [...matchedPairIds, first.pairId];
      const pairGain = 80;
      const bonus =
        nextMatched.length === 6 ? Math.max(50, 260 - (moves + 1) * 12) : 0;
      const totalGain = pairGain + bonus;
      if (soundEnabled) {
        if (nextMatched.length === 6) playVictorySound();
        else playCorrectSound(nextMatched.length);
      }
      setMatchedPairIds(nextMatched);
      setFlippedIndices([]);
      setRunPoints((prev) => prev + totalGain);
      onEarnPoints(totalGain);
    } else {
      if (soundEnabled) playWrongSound();
      setLocked(true);
      window.setTimeout(() => {
        setFlippedIndices([]);
        setLocked(false);
      }, 650);
    }
  };

  return (
    <div className="max-w-[680px] mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E2E5EA]">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5A6270] hover:text-[#121417] cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Minijuegos</span>
        </button>

        <div className="flex items-center gap-3 text-sm text-[#5A6270] tabular-nums">
          <span>
            Parejas:{' '}
            <strong className="text-[#121417]">{matchedPairIds.length}/6</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Movimientos: <strong className="text-[#121417]">{moves}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Ganado: <strong className="text-[#121417]">+{runPoints} pts</strong>
          </span>
        </div>
      </div>

      {!isComplete ? (
        <div className="bg-white border border-[#E2E5EA] rounded-xl p-5 sm:p-6 space-y-4">
          <p className="text-sm font-medium text-[#121417] text-center">
            Voltea dos cartas del mismo color para emparejarlas
          </p>

          <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 max-w-[480px] mx-auto">
            {deck.map((card, idx) => {
              const isMatched = matchedPairIds.includes(card.pairId);
              const isFaceUp = isMatched || flippedIndices.includes(idx);
              return (
                <button
                  key={`${card.uid}-${idx}`}
                  type="button"
                  disabled={isFaceUp || locked}
                  onClick={() => handleCardClick(idx)}
                  aria-label={isFaceUp ? card.name : `Carta oculta ${idx + 1}`}
                  className={`h-24 sm:h-28 rounded-xl border transition-all duration-150 cursor-pointer disabled:cursor-default flex flex-col items-center justify-center p-2 ${
                    isMatched
                      ? 'border-[#121417] opacity-85'
                      : isFaceUp
                      ? 'border-[#121417] scale-[1.02]'
                      : 'bg-[#F5F6F8] border-[#E2E5EA] hover:border-[#121417]'
                  }`}
                  style={isFaceUp ? { backgroundColor: card.hex } : undefined}
                >
                  {isFaceUp ? (
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-white/90 text-[#121417]">
                      {card.name}
                    </span>
                  ) : (
                    <span className="font-mono text-xs font-semibold text-[#5A6270]">
                      ?
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="bg-white border border-[#E2E5EA] rounded-xl p-8 text-center space-y-4">
          <p className="text-xs font-medium text-[#5A6270]">
            Tablero completado
          </p>
          <h2 className="text-3xl font-bold text-[#121417] tabular-nums">
            +{runPoints} puntos
          </h2>
          <p className="text-sm text-[#4B5563]">
            Emparejaste los 6 colores en <strong>{moves}</strong> movimientos.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Jugar otra vez</span>
            </button>
            <button
              type="button"
              onClick={onExit}
              className="px-4 py-2.5 text-xs font-medium text-[#121417] bg-[#F5F6F8] hover:bg-[#EAECEF] rounded-lg cursor-pointer"
            >
              Otros minijuegos
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Mini-juego 6: Caza Veloz                                                   */
/* -------------------------------------------------------------------------- */

interface SpeedRoundPrompt {
  targetHex: string;
  options: Array<{ hex: string; isTarget: boolean }>;
}

function buildSpeedRound(): SpeedRoundPrompt {
  const h = Math.floor(Math.random() * 360);
  const s = 55 + Math.floor(Math.random() * 35);
  const l = 38 + Math.floor(Math.random() * 28);
  const targetHex = rgbToHex(hslToRgb({ h, s, l }));

  const offsets = [
    { dh: 16, dl: 8 },
    { dh: -18, dl: -9 },
    { dh: 26, dl: -10 },
  ];

  const options = [
    { hex: targetHex, isTarget: true },
    ...offsets.map((off) => ({
      hex: rgbToHex(
        hslToRgb({
          h: (h + off.dh + 360) % 360,
          s,
          l: clamp(l + off.dl, 15, 86),
        })
      ),
      isTarget: false,
    })),
  ].sort(() => Math.random() - 0.5);

  return { targetHex, options };
}

function SpeedHuntGame({
  soundEnabled,
  onEarnPoints,
  onExit,
}: {
  soundEnabled: boolean;
  onEarnPoints: (pts: number) => void;
  onExit: () => void;
}) {
  const [timeLeft, setTimeLeft] = useState(25);
  const [hits, setHits] = useState(0);
  const [streak, setStreak] = useState(0);
  const [runPoints, setRunPoints] = useState(0);
  const [finished, setFinished] = useState(false);
  const [prompt, setPrompt] = useState<SpeedRoundPrompt>(() => buildSpeedRound());

  useEffect(() => {
    if (finished) return;
    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setFinished(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [finished]);

  const handleRestart = () => {
    setTimeLeft(25);
    setHits(0);
    setStreak(0);
    setRunPoints(0);
    setFinished(false);
    setPrompt(buildSpeedRound());
  };

  const handlePick = (isTarget: boolean) => {
    if (finished) return;
    if (isTarget) {
      const nextStreak = streak + 1;
      const gained = 55 + Math.min(nextStreak, 8) * 15;
      if (soundEnabled) playCorrectSound(nextStreak);
      setHits((prev) => prev + 1);
      setStreak(nextStreak);
      setTimeLeft((prev) => Math.min(30, prev + 1));
      setRunPoints((prev) => prev + gained);
      onEarnPoints(gained);
    } else {
      if (soundEnabled) playWrongSound();
      setStreak(0);
      setTimeLeft((prev) => Math.max(0, prev - 2));
    }
    setPrompt(buildSpeedRound());
  };

  return (
    <div className="max-w-[680px] mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E2E5EA]">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5A6270] hover:text-[#121417] cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Minijuegos</span>
        </button>

        <div className="flex items-center gap-3 text-sm text-[#5A6270] tabular-nums">
          <span>
            Racha: <strong className="text-[#121417]">{streak}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Tiempo: <strong className="text-[#121417]">{timeLeft}s</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Ganado: <strong className="text-[#121417]">+{runPoints} pts</strong>
          </span>
        </div>
      </div>

      {!finished ? (
        <div className="bg-white border border-[#E2E5EA] rounded-xl p-5 sm:p-6 space-y-5">
          <div className="space-y-2 text-center">
            <p className="text-xs font-medium text-[#5A6270]">
              Pulsa el tono idéntico al recuadro objetivo
            </p>
            <div
              className="w-full h-28 rounded-xl border border-black/15"
              style={{ backgroundColor: prompt.targetHex }}
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {prompt.options.map((opt, idx) => (
              <button
                key={`${opt.hex}-${idx}`}
                type="button"
                onClick={() => handlePick(opt.isTarget)}
                aria-label={`Muestra ${idx + 1}`}
                className="h-24 rounded-xl border border-black/15 transition-transform duration-100 hover:scale-[1.03] active:scale-[0.97] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#121417]"
                style={{ backgroundColor: opt.hex }}
              />
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-white border border-[#E2E5EA] rounded-xl p-8 text-center space-y-4">
          <p className="text-xs font-medium text-[#5A6270]">Tiempo agotado</p>
          <h2 className="text-3xl font-bold text-[#121417] tabular-nums">
            +{runPoints} puntos
          </h2>
          <p className="text-sm text-[#4B5563]">
            Conseguiste <strong>{hits}</strong> cazas exactas en 25 segundos.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Jugar otra vez</span>
            </button>
            <button
              type="button"
              onClick={onExit}
              className="px-4 py-2.5 text-xs font-medium text-[#121417] bg-[#F5F6F8] hover:bg-[#EAECEF] rounded-lg cursor-pointer"
            >
              Otros minijuegos
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Mini-juego 7: Mezcla Express                                                */
/* -------------------------------------------------------------------------- */

interface ExpressMixChallenge {
  target: { r: number; g: number; b: number };
  activeChannel: 'r' | 'g' | 'b';
}

function buildExpressChallenge(): ExpressMixChallenge {
  const channels: Array<'r' | 'g' | 'b'> = ['r', 'g', 'b'];
  const activeChannel = channels[Math.floor(Math.random() * channels.length)];
  const r = Math.floor(Math.random() * 235) + 10;
  const g = Math.floor(Math.random() * 235) + 10;
  const b = Math.floor(Math.random() * 235) + 10;
  return { target: { r, g, b }, activeChannel };
}

function ExpressMixGame({
  soundEnabled,
  onEarnPoints,
  onExit,
}: {
  soundEnabled: boolean;
  onEarnPoints: (points: number) => void;
  onExit: () => void;
}) {
  const TOTAL_ROUNDS = 6;
  const [round, setRound] = useState(1);
  const [challenge, setChallenge] = useState<ExpressMixChallenge>(() =>
    buildExpressChallenge()
  );
  const [sliderVal, setSliderVal] = useState(128);
  const [checkedAccuracy, setCheckedAccuracy] = useState<number | null>(null);
  const [runPoints, setRunPoints] = useState(0);
  const [hits, setHits] = useState(0);
  const [finished, setFinished] = useState(false);

  const guessRgb = {
    r: challenge.activeChannel === 'r' ? sliderVal : challenge.target.r,
    g: challenge.activeChannel === 'g' ? sliderVal : challenge.target.g,
    b: challenge.activeChannel === 'b' ? sliderVal : challenge.target.b,
  };
  const targetHex = rgbToHex(challenge.target);
  const guessHex = rgbToHex(guessRgb);

  const channelLabel =
    challenge.activeChannel === 'r'
      ? 'Rojo (R)'
      : challenge.activeChannel === 'g'
      ? 'Verde (G)'
      : 'Azul (B)';
  const channelAccent =
    challenge.activeChannel === 'r'
      ? '#DC2626'
      : challenge.activeChannel === 'g'
      ? '#059669'
      : '#2563EB';

  const handleCheck = () => {
    if (checkedAccuracy !== null || finished) return;
    const acc = calculateColorAccuracy(challenge.target, guessRgb);
    setCheckedAccuracy(acc);
    if (acc >= 88) {
      const gained = acc >= 97 ? 85 : acc >= 93 ? 65 : 45;
      setRunPoints((p) => p + gained);
      setHits((h) => h + 1);
      onEarnPoints(gained);
      if (soundEnabled) playCorrectSound(hits + 1);
    } else if (soundEnabled) {
      playWrongSound();
    }
  };

  const handleNext = () => {
    if (round >= TOTAL_ROUNDS) {
      setFinished(true);
      if (soundEnabled) playVictorySound();
      return;
    }
    setRound((r) => r + 1);
    setChallenge(buildExpressChallenge());
    setSliderVal(128);
    setCheckedAccuracy(null);
  };

  const handleRestart = () => {
    setRound(1);
    setChallenge(buildExpressChallenge());
    setSliderVal(128);
    setCheckedAccuracy(null);
    setRunPoints(0);
    setHits(0);
    setFinished(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E2E5EA]">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5A6270] hover:text-[#121417] cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Volver a Minijuegos</span>
        </button>

        <div className="flex items-center gap-4 text-xs font-mono text-[#5A6270] tabular-nums">
          <span>
            Ronda: <strong className="text-[#121417]">{round}/{TOTAL_ROUNDS}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Aciertos: <strong className="text-[#121417]">{hits}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Ganado: <strong className="text-[#121417]">+{runPoints} pts</strong>
          </span>
        </div>
      </div>

      {!finished ? (
        <div className="bg-white border border-[#E2E5EA] rounded-xl p-5 sm:p-6 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-[#5A6270]">Objetivo</p>
              <div
                className="h-36 rounded-xl border border-black/15 p-4 flex items-end"
                style={{
                  backgroundColor: targetHex,
                  color: getContrastInk(challenge.target),
                }}
              >
                <span className="font-mono text-xs tabular-nums">
                  {checkedAccuracy !== null ? targetHex : 'Igualar tono'}
                </span>
              </div>
            </div>
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-[#5A6270]">Tu mezcla</p>
              <div
                className="h-36 rounded-xl border border-black/15 p-4 flex items-end justify-between"
                style={{
                  backgroundColor: guessHex,
                  color: getContrastInk(guessRgb),
                }}
              >
                <span className="font-mono text-xs tabular-nums">{guessHex}</span>
                {checkedAccuracy !== null && (
                  <span className="font-mono text-xs font-bold tabular-nums">
                    {checkedAccuracy}% similitud
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-[#121417]">
                Canal activo: <span style={{ color: channelAccent }}>{channelLabel}</span>
              </span>
              <span className="font-mono tabular-nums text-[#5A6270]">
                {sliderVal} / 255
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={255}
              disabled={checkedAccuracy !== null}
              value={sliderVal}
              onChange={(e) => setSliderVal(Number(e.target.value))}
              className="w-full cursor-pointer"
              style={{ accentColor: channelAccent }}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#ECEEF2]">
            {checkedAccuracy !== null ? (
              <>
                <p
                  className={`text-xs font-semibold ${
                    checkedAccuracy >= 88 ? 'text-[#059669]' : 'text-[#DC2626]'
                  }`}
                >
                  {checkedAccuracy >= 88
                    ? `¡Calibración lograda! ${checkedAccuracy}% (Objetivo: ${challenge.target[challenge.activeChannel]})`
                    : `Faltó precisión (${checkedAccuracy}% · Objetivo exacto: ${challenge.target[challenge.activeChannel]})`}
                </p>
                <button
                  type="button"
                  onClick={handleNext}
                  className="px-5 py-2 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg cursor-pointer"
                >
                  {round >= TOTAL_ROUNDS ? 'Ver resultado' : 'Siguiente mezcla'}
                </button>
              </>
            ) : (
              <>
                <span className="text-xs text-[#5A6270]">
                  Mínimo 88% para puntuar (+45 a +85 pts)
                </span>
                <button
                  type="button"
                  onClick={handleCheck}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Comprobar canal</span>
                </button>
              </>
            )}
          </div>
        </div>
      ) : (
        <div className="bg-white border border-[#E2E5EA] rounded-xl p-8 text-center space-y-4">
          <p className="text-xs font-medium text-[#5A6270]">Mezcla Express completada</p>
          <h2 className="text-3xl font-bold text-[#121417] tabular-nums">
            +{runPoints} puntos
          </h2>
          <p className="text-sm text-[#4B5563]">
            Superaste <strong>{hits}</strong> de {TOTAL_ROUNDS} calibraciones por canal.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Jugar otra vez</span>
            </button>
            <button
              type="button"
              onClick={onExit}
              className="px-4 py-2.5 text-xs font-medium text-[#121417] bg-[#F5F6F8] hover:bg-[#EAECEF] rounded-lg cursor-pointer"
            >
              Otros minijuegos
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Mini-juego 8: Duelo de Brillo WCAG                                          */
/* -------------------------------------------------------------------------- */

interface BrightnessPair {
  a: { hex: string; lum: number };
  b: { hex: string; lum: number };
}

function buildBrightnessPair(roundIdx: number): BrightnessPair {
  const minGap = Math.max(0.035, 0.16 - roundIdx * 0.01);
  for (let i = 0; i < 60; i++) {
    const c1 = hslToRgb({
      h: Math.floor(Math.random() * 360),
      s: Math.floor(Math.random() * 70) + 25,
      l: Math.floor(Math.random() * 56) + 22,
    });
    const c2 = hslToRgb({
      h: Math.floor(Math.random() * 360),
      s: Math.floor(Math.random() * 70) + 25,
      l: Math.floor(Math.random() * 56) + 22,
    });
    const l1 = getRelativeLuminance(c1);
    const l2 = getRelativeLuminance(c2);
    if (Math.abs(l1 - l2) >= minGap) {
      return {
        a: { hex: rgbToHex(c1), lum: l1 },
        b: { hex: rgbToHex(c2), lum: l2 },
      };
    }
  }
  const c1 = hslToRgb({ h: 210, s: 75, l: 64 });
  const c2 = hslToRgb({ h: 35, s: 75, l: 38 });
  return {
    a: { hex: rgbToHex(c1), lum: getRelativeLuminance(c1) },
    b: { hex: rgbToHex(c2), lum: getRelativeLuminance(c2) },
  };
}

function BrightnessDuelGame({
  soundEnabled,
  onEarnPoints,
  onExit,
}: {
  soundEnabled: boolean;
  onEarnPoints: (points: number) => void;
  onExit: () => void;
}) {
  const [timeLeft, setTimeLeft] = useState(30);
  const [hits, setHits] = useState(0);
  const [streak, setStreak] = useState(0);
  const [runPoints, setRunPoints] = useState(0);
  const [pair, setPair] = useState<BrightnessPair>(() => buildBrightnessPair(0));
  const [feedback, setFeedback] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (finished) return;
    if (timeLeft <= 0) {
      setFinished(true);
      if (soundEnabled) playVictorySound();
      return;
    }
    const timer = window.setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [timeLeft, finished, soundEnabled]);

  const handlePick = (side: 'a' | 'b') => {
    if (finished) return;
    const isCorrect =
      side === 'a' ? pair.a.lum > pair.b.lum : pair.b.lum > pair.a.lum;
    const pctA = Math.round(pair.a.lum * 100);
    const pctB = Math.round(pair.b.lum * 100);
    if (isCorrect) {
      const nextStreak = streak + 1;
      const gained = 35 + Math.min(nextStreak, 6) * 5;
      setStreak(nextStreak);
      setHits((h) => h + 1);
      setRunPoints((p) => p + gained);
      onEarnPoints(gained);
      setFeedback(`+${gained} pts · A ${pctA}% vs B ${pctB}%`);
      if (soundEnabled) playCorrectSound(nextStreak);
    } else {
      setStreak(0);
      setFeedback(`Fallaste · A ${pctA}% vs B ${pctB}%`);
      if (soundEnabled) playWrongSound();
    }
    setPair(buildBrightnessPair(hits + 1));
  };

  const handleRestart = () => {
    setTimeLeft(30);
    setHits(0);
    setStreak(0);
    setRunPoints(0);
    setFeedback(null);
    setPair(buildBrightnessPair(0));
    setFinished(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E2E5EA]">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5A6270] hover:text-[#121417] cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Volver a Minijuegos</span>
        </button>

        <div className="flex items-center gap-4 text-xs font-mono text-[#5A6270] tabular-nums">
          <span>
            Racha: <strong className="text-[#121417]">{streak}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Tiempo: <strong className="text-[#121417]">{timeLeft}s</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Ganado: <strong className="text-[#121417]">+{runPoints} pts</strong>
          </span>
        </div>
      </div>

      {!finished ? (
        <div className="bg-white border border-[#E2E5EA] rounded-xl p-5 sm:p-6 space-y-5 text-center">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-[#121417]">
              ¿Qué muestra tiene mayor luminancia relativa?
            </h2>
            <p className="text-xs text-[#5A6270]">
              El ojo percibe el verde mucho más luminoso que el azul puro. ¡Elige rápido!
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => handlePick('a')}
              className="h-44 rounded-xl border border-black/15 hover:scale-[1.015] active:scale-[0.98] transition-transform flex flex-col justify-between p-4 text-left cursor-pointer"
              style={{ backgroundColor: pair.a.hex, color: pair.a.lum > 0.34 ? '#121417' : '#FFFFFF' }}
            >
              <span className="font-mono text-xs font-bold">Muestra A</span>
              <span className="font-mono text-sm font-semibold">{pair.a.hex}</span>
            </button>

            <button
              type="button"
              onClick={() => handlePick('b')}
              className="h-44 rounded-xl border border-black/15 hover:scale-[1.015] active:scale-[0.98] transition-transform flex flex-col justify-between p-4 text-left cursor-pointer"
              style={{ backgroundColor: pair.b.hex, color: pair.b.lum > 0.34 ? '#121417' : '#FFFFFF' }}
            >
              <span className="font-mono text-xs font-bold">Muestra B</span>
              <span className="font-mono text-sm font-semibold">{pair.b.hex}</span>
            </button>
          </div>

          {feedback && (
            <p className="font-mono text-xs font-semibold text-[#121417] tabular-nums">
              {feedback}
            </p>
          )}
        </div>
      ) : (
        <div className="bg-white border border-[#E2E5EA] rounded-xl p-8 text-center space-y-4">
          <p className="text-xs font-medium text-[#5A6270]">Duelo finalizado</p>
          <h2 className="text-3xl font-bold text-[#121417] tabular-nums">
            +{runPoints} puntos
          </h2>
          <p className="text-sm text-[#4B5563]">
            Identificaste <strong>{hits}</strong> comparaciones de luminancia en 30 segundos.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Jugar otra vez</span>
            </button>
            <button
              type="button"
              onClick={onExit}
              className="px-4 py-2.5 text-xs font-medium text-[#121417] bg-[#F5F6F8] hover:bg-[#EAECEF] rounded-lg cursor-pointer"
            >
              Otros minijuegos
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Mini-juego 9: Lluvia HEX                                                    */
/* -------------------------------------------------------------------------- */

interface HexRainRound {
  targetHex: string;
  targetInk: string;
  codes: string[];
}

function buildHexRainRound(): HexRainRound {
  const h = Math.floor(Math.random() * 360);
  const s = 45 + Math.floor(Math.random() * 48);
  const l = 28 + Math.floor(Math.random() * 44);
  const rgb = hslToRgb({ h, s, l });
  const targetHex = rgbToHex(rgb);

  const codes = new Set<string>([targetHex]);
  while (codes.size < 4) {
    const altRgb = hslToRgb({
      h: (h + (Math.random() > 0.5 ? 1 : -1) * (32 + Math.floor(Math.random() * 90)) + 360) % 360,
      s: clamp(s + Math.floor((Math.random() - 0.5) * 35), 20, 95),
      l: clamp(l + Math.floor((Math.random() - 0.5) * 34), 18, 82),
    });
    codes.add(rgbToHex(altRgb));
  }

  return {
    targetHex,
    targetInk: getContrastInk(rgb),
    codes: Array.from(codes).sort(() => Math.random() - 0.5),
  };
}

function HexRainGame({
  soundEnabled,
  onEarnPoints,
  onExit,
}: {
  soundEnabled: boolean;
  onEarnPoints: (points: number) => void;
  onExit: () => void;
}) {
  const [timeLeft, setTimeLeft] = useState(30);
  const [hits, setHits] = useState(0);
  const [streak, setStreak] = useState(0);
  const [runPoints, setRunPoints] = useState(0);
  const [round, setRound] = useState<HexRainRound>(() => buildHexRainRound());
  const [feedback, setFeedback] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (finished) return;
    if (timeLeft <= 0) {
      setFinished(true);
      if (soundEnabled) playVictorySound();
      return;
    }
    const id = window.setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => window.clearTimeout(id);
  }, [timeLeft, finished, soundEnabled]);

  const handlePick = (code: string) => {
    if (finished) return;
    if (code === round.targetHex) {
      const nextStreak = streak + 1;
      const gained = 45 + Math.min(nextStreak, 6) * 10;
      setStreak(nextStreak);
      setHits((h) => h + 1);
      setRunPoints((p) => p + gained);
      onEarnPoints(gained);
      setFeedback(`+${gained} pts · Exacto (${round.targetHex})`);
      if (soundEnabled) playCorrectSound(nextStreak);
    } else {
      setStreak(0);
      setFeedback(`Era ${round.targetHex}`);
      if (soundEnabled) playWrongSound();
    }
    setRound(buildHexRainRound());
  };

  const handleRestart = () => {
    setTimeLeft(30);
    setHits(0);
    setStreak(0);
    setRunPoints(0);
    setFeedback(null);
    setRound(buildHexRainRound());
    setFinished(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E2E5EA]">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5A6270] hover:text-[#121417] cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Volver a Minijuegos</span>
        </button>

        <div className="flex items-center gap-4 text-xs font-mono text-[#5A6270] tabular-nums">
          <span>
            Racha: <strong className="text-[#121417]">{streak}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Tiempo: <strong className="text-[#121417]">{timeLeft}s</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Ganado: <strong className="text-[#121417]">+{runPoints} pts</strong>
          </span>
        </div>
      </div>

      {!finished ? (
        <div className="bg-white border border-[#E2E5EA] rounded-xl p-5 sm:p-6 space-y-5">
          <div className="text-center space-y-1">
            <h2 className="text-lg font-bold text-[#121417]">
              Atrapa el código HEX del color mostrado
            </h2>
            <p className="text-xs text-[#5A6270]">
              Fíjate en los canales #RRGGBB: rojo (1-2), verde (3-4), azul (5-6).
            </p>
          </div>

          <div
            className="h-36 rounded-xl border border-black/15 flex items-end p-4"
            style={{ backgroundColor: round.targetHex, color: round.targetInk }}
          >
            <span className="text-xs font-semibold opacity-90">
              Muestra objetivo
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {round.codes.map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => handlePick(code)}
                className="py-4 px-4 rounded-xl border border-[#E2E5EA] bg-[#F9FAFB] hover:bg-[#121417] hover:text-white hover:border-[#121417] font-mono text-base font-bold text-[#121417] transition-colors tabular-nums cursor-pointer"
              >
                {code}
              </button>
            ))}
          </div>

          {feedback && (
            <p className="text-center font-mono text-xs font-semibold text-[#121417] tabular-nums">
              {feedback}
            </p>
          )}
        </div>
      ) : (
        <div className="bg-white border border-[#E2E5EA] rounded-xl p-8 text-center space-y-4">
          <p className="text-xs font-medium text-[#5A6270]">Tiempo agotado</p>
          <h2 className="text-3xl font-bold text-[#121417] tabular-nums">
            +{runPoints} puntos
          </h2>
          <p className="text-sm text-[#4B5563]">
            Identificaste <strong>{hits}</strong> códigos HEX exactos en 30 segundos.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Jugar otra vez</span>
            </button>
            <button
              type="button"
              onClick={onExit}
              className="px-4 py-2.5 text-xs font-medium text-[#121417] bg-[#F5F6F8] hover:bg-[#EAECEF] rounded-lg cursor-pointer"
            >
              Otros minijuegos
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Mini-juego 10: Trío Armónico                                               */
/* -------------------------------------------------------------------------- */

interface HarmonyTrioChallenge {
  firstHex: string;
  secondHex: string;
  firstHue: number;
  secondHue: number;
  targetHex: string;
  options: Array<{ hex: string; isTarget: boolean }>;
}

function buildHarmonyTrioChallenge(): HarmonyTrioChallenge {
  const h1 = Math.floor(Math.random() * 360);
  const h2 = (h1 + 120) % 360;
  const h3 = (h1 + 240) % 360;
  const s = 72;
  const l = 50;

  const firstHex = rgbToHex(hslToRgb({ h: h1, s, l }));
  const secondHex = rgbToHex(hslToRgb({ h: h2, s, l }));
  const targetHex = rgbToHex(hslToRgb({ h: h3, s, l }));

  const options = [
    { hex: targetHex, isTarget: true },
    { hex: rgbToHex(hslToRgb({ h: (h3 + 48) % 360, s, l })), isTarget: false },
    { hex: rgbToHex(hslToRgb({ h: (h3 + 312) % 360, s, l })), isTarget: false },
    { hex: rgbToHex(hslToRgb({ h: (h3 + 95) % 360, s, l })), isTarget: false },
  ].sort(() => Math.random() - 0.5);

  return {
    firstHex,
    secondHex,
    firstHue: h1,
    secondHue: h2,
    targetHex,
    options,
  };
}

function HarmonyTrioGame({
  soundEnabled,
  onEarnPoints,
  onExit,
}: {
  soundEnabled: boolean;
  onEarnPoints: (points: number) => void;
  onExit: () => void;
}) {
  const TOTAL_ROUNDS = 6;
  const [roundNum, setRoundNum] = useState(1);
  const [challenge, setChallenge] = useState<HarmonyTrioChallenge>(() =>
    buildHarmonyTrioChallenge()
  );
  const [pickedHex, setPickedHex] = useState<string | null>(null);
  const [hits, setHits] = useState(0);
  const [runPoints, setRunPoints] = useState(0);
  const [finished, setFinished] = useState(false);

  const handleSelect = (opt: { hex: string; isTarget: boolean }) => {
    if (pickedHex !== null || finished) return;
    setPickedHex(opt.hex);
    if (opt.isTarget) {
      const gained = 90;
      setHits((h) => h + 1);
      setRunPoints((p) => p + gained);
      onEarnPoints(gained);
      if (soundEnabled) playCorrectSound(hits + 1);
    } else if (soundEnabled) {
      playWrongSound();
    }
  };

  const handleNext = () => {
    if (roundNum >= TOTAL_ROUNDS) {
      setFinished(true);
      if (soundEnabled) playVictorySound();
      return;
    }
    setRoundNum((r) => r + 1);
    setChallenge(buildHarmonyTrioChallenge());
    setPickedHex(null);
  };

  const handleRestart = () => {
    setRoundNum(1);
    setChallenge(buildHarmonyTrioChallenge());
    setPickedHex(null);
    setHits(0);
    setRunPoints(0);
    setFinished(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E2E5EA]">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5A6270] hover:text-[#121417] cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Volver a Minijuegos</span>
        </button>

        <div className="flex items-center gap-4 text-xs font-mono text-[#5A6270] tabular-nums">
          <span>
            Ronda: <strong className="text-[#121417]">{roundNum}/{TOTAL_ROUNDS}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Ganado: <strong className="text-[#121417]">+{runPoints} pts</strong>
          </span>
        </div>
      </div>

      {!finished ? (
        <div className="bg-white border border-[#E2E5EA] rounded-xl p-5 sm:p-6 space-y-5">
          <div className="text-center space-y-1">
            <h2 className="text-lg font-bold text-[#121417]">
              Completa la tríada armónica (+120° y +240°)
            </h2>
            <p className="text-xs text-[#5A6270]">
              Dos vértices del triángulo están listos. ¿Cuál completa los 3 colores equidistantes?
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div
              className="h-28 rounded-xl border border-black/15 p-3 flex items-end"
              style={{ backgroundColor: challenge.firstHex, color: '#FFFFFF' }}
            >
              <span className="font-mono text-xs font-semibold bg-black/30 px-1.5 py-0.5 rounded">
                {challenge.firstHue}°
              </span>
            </div>
            <div
              className="h-28 rounded-xl border border-black/15 p-3 flex items-end"
              style={{ backgroundColor: challenge.secondHex, color: '#FFFFFF' }}
            >
              <span className="font-mono text-xs font-semibold bg-black/30 px-1.5 py-0.5 rounded">
                {challenge.secondHue}°
              </span>
            </div>
            <div
              className="h-28 rounded-xl border-2 border-dashed border-[#CBD2DC] bg-[#F5F6F8] p-3 flex items-center justify-center"
              style={
                pickedHex !== null
                  ? { backgroundColor: challenge.targetHex, borderStyle: 'solid' }
                  : undefined
              }
            >
              <span className="font-mono text-xs font-bold text-[#121417] bg-white/85 px-2 py-0.5 rounded">
                {pickedHex !== null ? challenge.targetHex : '? (+240°)'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {challenge.options.map((opt) => {
              const isChosen = pickedHex === opt.hex;
              const ringClass =
                pickedHex !== null
                  ? opt.isTarget
                    ? 'ring-3 ring-[#059669]'
                    : isChosen
                    ? 'ring-2 ring-[#DC2626] opacity-75'
                    : 'opacity-45'
                  : 'hover:scale-[1.02]';
              return (
                <button
                  key={opt.hex}
                  type="button"
                  disabled={pickedHex !== null}
                  onClick={() => handleSelect(opt)}
                  className={`h-24 rounded-xl border border-black/15 p-3 flex items-end transition-all cursor-pointer disabled:cursor-default ${ringClass}`}
                  style={{ backgroundColor: opt.hex }}
                  aria-label={opt.hex}
                >
                  {pickedHex !== null && (
                    <span className="font-mono text-[11px] font-bold bg-white/90 text-[#121417] px-1.5 py-0.5 rounded">
                      {opt.hex}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {pickedHex !== null && (
            <div className="flex items-center justify-between pt-2 border-t border-[#ECEEF2]">
              <span
                className={`text-xs font-semibold ${
                  pickedHex === challenge.targetHex
                    ? 'text-[#059669]'
                    : 'text-[#DC2626]'
                }`}
              >
                {pickedHex === challenge.targetHex
                  ? '¡Tríada perfecta! +90 pts'
                  : `El cierre exacto era ${challenge.targetHex}`}
              </span>
              <button
                type="button"
                onClick={handleNext}
                className="px-5 py-2 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg cursor-pointer"
              >
                {roundNum >= TOTAL_ROUNDS ? 'Ver resumen' : 'Siguiente tríada'}
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white border border-[#E2E5EA] rounded-xl p-8 text-center space-y-4">
          <p className="text-xs font-medium text-[#5A6270]">Trío Armónico finalizado</p>
          <h2 className="text-3xl font-bold text-[#121417] tabular-nums">
            +{runPoints} puntos
          </h2>
          <p className="text-sm text-[#4B5563]">
            Completaste <strong>{hits}</strong> de {TOTAL_ROUNDS} tríadas cromáticas.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Jugar otra vez</span>
            </button>
            <button
              type="button"
              onClick={onExit}
              className="px-4 py-2.5 text-xs font-medium text-[#121417] bg-[#F5F6F8] hover:bg-[#EAECEF] rounded-lg cursor-pointer"
            >
              Otros minijuegos
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Mini-juego 11: Paleta Invertida (Negativo RGB)                             */
/* -------------------------------------------------------------------------- */

interface InvertedRound {
  sourceHex: string;
  sourceInk: string;
  targetHex: string;
  options: Array<{ hex: string; isTarget: boolean }>;
}

function buildInvertedRound(): InvertedRound {
  const r = 25 + Math.floor(Math.random() * 205);
  const g = 25 + Math.floor(Math.random() * 205);
  const b = 25 + Math.floor(Math.random() * 205);
  const inv = { r: 255 - r, g: 255 - g, b: 255 - b };
  const sourceHex = rgbToHex({ r, g, b });
  const targetHex = rgbToHex(inv);
  const sourceInk = getContrastInk({ r, g, b });

  const makeDistractor = (dr: number, dg: number, db: number) =>
    rgbToHex({
      r: clamp(inv.r + dr, 0, 255),
      g: clamp(inv.g + dg, 0, 255),
      b: clamp(inv.b + db, 0, 255),
    });

  const pool = new Set<string>([targetHex]);
  const options: Array<{ hex: string; isTarget: boolean }> = [
    { hex: targetHex, isTarget: true },
  ];
  const shifts = [
    [65, -45, 30],
    [-60, 55, -35],
    [35, 65, -60],
    [-40, -55, 70],
  ];
  for (const [dr, dg, db] of shifts) {
    if (options.length >= 4) break;
    const h = makeDistractor(dr, dg, db);
    if (!pool.has(h)) {
      pool.add(h);
      options.push({ hex: h, isTarget: false });
    }
  }
  while (options.length < 4) {
    const h = rgbToHex(
      hslToRgb({ h: Math.floor(Math.random() * 360), s: 70, l: 50 })
    );
    if (!pool.has(h)) {
      pool.add(h);
      options.push({ hex: h, isTarget: false });
    }
  }

  return {
    sourceHex,
    sourceInk,
    targetHex,
    options: options.sort(() => Math.random() - 0.5),
  };
}

function InvertedPaletteGame({
  soundEnabled,
  onEarnPoints,
  onExit,
}: {
  soundEnabled: boolean;
  onEarnPoints: (points: number) => void;
  onExit: () => void;
}) {
  const [timeLeft, setTimeLeft] = useState(30);
  const [hits, setHits] = useState(0);
  const [runPoints, setRunPoints] = useState(0);
  const [finished, setFinished] = useState(false);
  const [round, setRound] = useState<InvertedRound>(() => buildInvertedRound());
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (finished) return;
    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setFinished(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [finished]);

  const handlePick = (opt: { hex: string; isTarget: boolean }) => {
    if (finished) return;
    if (opt.isTarget) {
      const gained = 70;
      setHits((h) => h + 1);
      setRunPoints((p) => p + gained);
      onEarnPoints(gained);
      setFeedback(`+70 pts · Negativo exacto ${opt.hex}`);
      if (soundEnabled) playCorrectSound(hits + 1);
    } else {
      setFeedback(`Inverso real: ${round.targetHex}`);
      if (soundEnabled) playWrongSound();
    }
    setRound(buildInvertedRound());
  };

  const handleRestart = () => {
    setTimeLeft(30);
    setHits(0);
    setRunPoints(0);
    setFinished(false);
    setFeedback(null);
    setRound(buildInvertedRound());
  };

  return (
    <div className="max-w-[680px] mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E2E5EA]">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5A6270] hover:text-[#121417] cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Minijuegos</span>
        </button>

        <div className="flex items-center gap-3 text-sm text-[#5A6270] tabular-nums">
          <span>
            Aciertos: <strong className="text-[#121417]">{hits}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Tiempo: <strong className="text-[#121417]">{timeLeft}s</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Ganado: <strong className="text-[#121417]">+{runPoints} pts</strong>
          </span>
        </div>
      </div>

      {!finished ? (
        <div className="bg-white border border-[#E2E5EA] rounded-xl p-5 sm:p-6 space-y-5">
          <div className="text-center space-y-1">
            <h2 className="text-lg font-bold text-[#121417]">
              Encuentra el negativo RGB exacto (255−R, 255−G, 255−B)
            </h2>
            <p className="text-xs text-[#5A6270]">
              Observa el color original y su código HEX para deducir su inversión exacta.
            </p>
          </div>

          <div
            className="h-32 rounded-xl border border-black/15 p-4 flex items-end justify-between"
            style={{ backgroundColor: round.sourceHex, color: round.sourceInk }}
          >
            <span className="text-xs font-semibold opacity-90">Color base</span>
            <span className="font-mono text-sm font-bold tabular-nums">
              {round.sourceHex}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {round.options.map((opt) => (
              <button
                key={opt.hex}
                type="button"
                onClick={() => handlePick(opt)}
                className="h-24 rounded-xl border border-black/15 p-3 flex items-end hover:scale-[1.02] transition-transform cursor-pointer"
                style={{ backgroundColor: opt.hex }}
                aria-label={opt.hex}
              />
            ))}
          </div>

          {feedback && (
            <p className="text-center font-mono text-xs font-semibold text-[#121417] tabular-nums">
              {feedback}
            </p>
          )}
        </div>
      ) : (
        <div className="bg-white border border-[#E2E5EA] rounded-xl p-8 text-center space-y-4">
          <p className="text-xs font-medium text-[#5A6270]">Paleta Invertida finalizada</p>
          <h2 className="text-3xl font-bold text-[#121417] tabular-nums">
            +{runPoints} puntos
          </h2>
          <p className="text-sm text-[#4B5563]">
            Calculaste <strong>{hits}</strong> negativos cromáticos exactos en 30 segundos.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Jugar otra vez</span>
            </button>
            <button
              type="button"
              onClick={onExit}
              className="px-4 py-2.5 text-xs font-medium text-[#121417] bg-[#F5F6F8] hover:bg-[#EAECEF] rounded-lg cursor-pointer"
            >
              Otros minijuegos
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Mini-juego 12: Ojo de Águila (Micro HEX)                                   */
/* -------------------------------------------------------------------------- */

interface EagleChallenge {
  targetHex: string;
  targetInk: string;
  options: Array<{ hex: string; isTarget: boolean }>;
}

function buildEagleChallenge(): EagleChallenge {
  const r = 35 + Math.floor(Math.random() * 185);
  const g = 35 + Math.floor(Math.random() * 185);
  const b = 35 + Math.floor(Math.random() * 185);
  const targetHex = rgbToHex({ r, g, b });
  const targetInk = getContrastInk({ r, g, b });

  const deltas = [
    [14, 0, 0],
    [0, -14, 0],
    [0, 0, 16],
    [-16, 12, 0],
  ];
  const seen = new Set<string>([targetHex]);
  const options: Array<{ hex: string; isTarget: boolean }> = [
    { hex: targetHex, isTarget: true },
  ];
  for (const [dr, dg, db] of deltas) {
    if (options.length >= 4) break;
    const h = rgbToHex({
      r: clamp(r + dr, 0, 255),
      g: clamp(g + dg, 0, 255),
      b: clamp(b + db, 0, 255),
    });
    if (!seen.has(h)) {
      seen.add(h);
      options.push({ hex: h, isTarget: false });
    }
  }

  return {
    targetHex,
    targetInk,
    options: options.sort(() => Math.random() - 0.5),
  };
}

function EagleEyeGame({
  soundEnabled,
  onEarnPoints,
  onExit,
}: {
  soundEnabled: boolean;
  onEarnPoints: (points: number) => void;
  onExit: () => void;
}) {
  const TOTAL_ROUNDS = 6;
  const [roundNum, setRoundNum] = useState(1);
  const [challenge, setChallenge] = useState<EagleChallenge>(() =>
    buildEagleChallenge()
  );
  const [picked, setPicked] = useState<string | null>(null);
  const [hits, setHits] = useState(0);
  const [runPoints, setRunPoints] = useState(0);
  const [finished, setFinished] = useState(false);

  const handleSelect = (opt: { hex: string; isTarget: boolean }) => {
    if (picked !== null || finished) return;
    setPicked(opt.hex);
    if (opt.isTarget) {
      const gained = 95;
      setHits((h) => h + 1);
      setRunPoints((p) => p + gained);
      onEarnPoints(gained);
      if (soundEnabled) playCorrectSound(hits + 1);
    } else if (soundEnabled) {
      playWrongSound();
    }
  };

  const handleNext = () => {
    if (roundNum >= TOTAL_ROUNDS) {
      setFinished(true);
      if (soundEnabled) playVictorySound();
      return;
    }
    setRoundNum((r) => r + 1);
    setChallenge(buildEagleChallenge());
    setPicked(null);
  };

  const handleRestart = () => {
    setRoundNum(1);
    setChallenge(buildEagleChallenge());
    setPicked(null);
    setHits(0);
    setRunPoints(0);
    setFinished(false);
  };

  return (
    <div className="max-w-[680px] mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E2E5EA]">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5A6270] hover:text-[#121417] cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Minijuegos</span>
        </button>

        <div className="flex items-center gap-3 text-sm text-[#5A6270] tabular-nums">
          <span>
            Ronda: <strong className="text-[#121417]">{roundNum}/{TOTAL_ROUNDS}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Ganado: <strong className="text-[#121417]">+{runPoints} pts</strong>
          </span>
        </div>
      </div>

      {!finished ? (
        <div className="bg-white border border-[#E2E5EA] rounded-xl p-5 sm:p-6 space-y-5">
          <div className="text-center space-y-1">
            <h2 className="text-lg font-bold text-[#121417]">
              Ojo de Águila · Distingue el HEX exacto
            </h2>
            <p className="text-xs text-[#5A6270]">
              Los distractores cambian por muy pocos dígitos en un único canal RGB.
            </p>
          </div>

          <div
            className="h-36 rounded-xl border border-black/15 p-4 flex items-end justify-between"
            style={{
              backgroundColor: challenge.targetHex,
              color: challenge.targetInk,
            }}
          >
            <span className="text-xs font-semibold opacity-90">
              Muestra objetivo
            </span>
            {picked !== null && (
              <span className="font-mono text-sm font-bold tabular-nums">
                {challenge.targetHex}
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            {challenge.options.map((opt) => {
              const isChosen = picked === opt.hex;
              let btnClass =
                'bg-[#F9FAFB] border-[#E2E5EA] text-[#121417] hover:border-[#121417]';
              if (picked !== null) {
                if (opt.isTarget) {
                  btnClass = 'bg-[#ECFDF5] border-[#059669] text-[#047857]';
                } else if (isChosen) {
                  btnClass = 'bg-[#FEF2F2] border-[#DC2626] text-[#991B1B]';
                } else {
                  btnClass = 'bg-white border-[#E2E5EA] text-[#9CA3AF]';
                }
              }
              return (
                <button
                  key={opt.hex}
                  type="button"
                  disabled={picked !== null}
                  onClick={() => handleSelect(opt)}
                  className={`py-4 px-4 rounded-xl border font-mono text-base font-bold transition-colors tabular-nums cursor-pointer disabled:cursor-default ${btnClass}`}
                >
                  {opt.hex}
                </button>
              );
            })}
          </div>

          {picked !== null && (
            <div className="flex items-center justify-between pt-2 border-t border-[#ECEEF2]">
              <span
                className={`text-xs font-semibold ${
                  picked === challenge.targetHex
                    ? 'text-[#059669]'
                    : 'text-[#DC2626]'
                }`}
              >
                {picked === challenge.targetHex
                  ? '¡Vista quirúrgica! +95 pts'
                  : `Código exacto: ${challenge.targetHex}`}
              </span>
              <button
                type="button"
                onClick={handleNext}
                className="px-5 py-2 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg cursor-pointer"
              >
                {roundNum >= TOTAL_ROUNDS ? 'Ver resumen' : 'Siguiente reto'}
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white border border-[#E2E5EA] rounded-xl p-8 text-center space-y-4">
          <p className="text-xs font-medium text-[#5A6270]">Ojo de Águila finalizado</p>
          <h2 className="text-3xl font-bold text-[#121417] tabular-nums">
            +{runPoints} puntos
          </h2>
          <p className="text-sm text-[#4B5563]">
            Acertaste <strong>{hits}</strong> de {TOTAL_ROUNDS} micro-códigos HEX.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Jugar otra vez</span>
            </button>
            <button
              type="button"
              onClick={onExit}
              className="px-4 py-2.5 text-xs font-medium text-[#121417] bg-[#F5F6F8] hover:bg-[#EAECEF] rounded-lg cursor-pointer"
            >
              Otros minijuegos
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Mini-juego 13: Cazador de Globos Cromáticos                                */
/* -------------------------------------------------------------------------- */

interface BalloonColorDef {
  id: string;
  label: string;
  hex: string;
  rgb: { r: number; g: number; b: number };
}

const BALLOON_PALETTE: BalloonColorDef[] = [
  { id: 'rojo', label: 'Rojo Carmín', hex: '#EF4444', rgb: { r: 239, g: 68, b: 68 } },
  { id: 'azul', label: 'Azul Cobalto', hex: '#3B82F6', rgb: { r: 59, g: 130, b: 246 } },
  { id: 'verde', label: 'Verde Esmeralda', hex: '#10B981', rgb: { r: 16, g: 185, b: 129 } },
  { id: 'amarillo', label: 'Amarillo Sol', hex: '#FACC15', rgb: { r: 250, g: 204, b: 21 } },
  { id: 'morado', label: 'Violeta Neón', hex: '#8B5CF6', rgb: { r: 139, g: 92, b: 246 } },
  { id: 'naranja', label: 'Naranja Ámbar', hex: '#F97316', rgb: { r: 249, g: 115, b: 22 } },
];

function createBalloonBoard(targetId: string): BalloonColorDef[] {
  const board: BalloonColorDef[] = [];
  const guaranteedIdxA = Math.floor(Math.random() * 9);
  let guaranteedIdxB = Math.floor(Math.random() * 9);
  if (guaranteedIdxB === guaranteedIdxA) {
    guaranteedIdxB = (guaranteedIdxA + 4) % 9;
  }
  const targetDef =
    BALLOON_PALETTE.find((c) => c.id === targetId) ?? BALLOON_PALETTE[0];
  for (let i = 0; i < 9; i++) {
    if (i === guaranteedIdxA || i === guaranteedIdxB) {
      board.push(targetDef);
    } else {
      board.push(
        BALLOON_PALETTE[Math.floor(Math.random() * BALLOON_PALETTE.length)],
      );
    }
  }
  return board;
}

function BalloonPopGame({
  soundEnabled,
  onEarnPoints,
  onExit,
}: {
  soundEnabled: boolean;
  onEarnPoints: (points: number) => void;
  onExit: () => void;
}) {
  const DURATION = 30;
  const [timeLeft, setTimeLeft] = useState(DURATION);
  const [target, setTarget] = useState<BalloonColorDef>(BALLOON_PALETTE[0]);
  const [board, setBoard] = useState<BalloonColorDef[]>(() =>
    createBalloonBoard(BALLOON_PALETTE[0].id),
  );
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [pops, setPops] = useState(0);
  const [runPoints, setRunPoints] = useState(0);
  const [flashSlot, setFlashSlot] = useState<{ idx: number; ok: boolean } | null>(
    null,
  );
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (finished) return;
    if (timeLeft <= 0) {
      setFinished(true);
      if (soundEnabled) playVictorySound();
      return;
    }
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [timeLeft, finished, soundEnabled]);

  const handlePop = (idx: number) => {
    if (finished) return;
    const picked = board[idx];
    if (picked.id === target.id) {
      const nextCombo = combo + 1;
      const gained = 35 + Math.min(nextCombo, 8) * 10;
      if (soundEnabled) playPopSound(nextCombo - 1);
      setCombo(nextCombo);
      setBestCombo((b) => Math.max(b, nextCombo));
      setPops((p) => p + 1);
      setRunPoints((rp) => rp + gained);
      onEarnPoints(gained);
      setFlashSlot({ idx, ok: true });

      const shouldShiftTarget = nextCombo % 4 === 0;
      let nextTarget = target;
      if (shouldShiftTarget) {
        const others = BALLOON_PALETTE.filter((c) => c.id !== target.id);
        nextTarget = others[Math.floor(Math.random() * others.length)];
        setTarget(nextTarget);
      }

      setBoard((prev) => {
        if (shouldShiftTarget) {
          return createBalloonBoard(nextTarget.id);
        }
        const updated = [...prev];
        const remainingTargets = updated.filter(
          (item, i) => i !== idx && item.id === nextTarget.id,
        ).length;
        updated[idx] =
          remainingTargets < 2
            ? nextTarget
            : BALLOON_PALETTE[
                Math.floor(Math.random() * BALLOON_PALETTE.length)
              ];
        return updated;
      });
    } else {
      if (soundEnabled) playWrongSound();
      setCombo(0);
      setFlashSlot({ idx, ok: false });
      setTimeLeft((t) => Math.max(0, t - 2));
    }
  };

  const handleRestart = () => {
    const freshTarget =
      BALLOON_PALETTE[Math.floor(Math.random() * BALLOON_PALETTE.length)];
    setTarget(freshTarget);
    setBoard(createBalloonBoard(freshTarget.id));
    setTimeLeft(DURATION);
    setCombo(0);
    setBestCombo(0);
    setPops(0);
    setRunPoints(0);
    setFlashSlot(null);
    setFinished(false);
  };

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E2E5EA]">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5A6270] hover:text-[#121417] cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Minijuegos</span>
        </button>

        <div className="flex items-center gap-3 text-sm text-[#5A6270] tabular-nums">
          <span>
            Tiempo:{' '}
            <strong
              className={timeLeft <= 6 ? 'text-[#DC2626]' : 'text-[#121417]'}
            >
              {timeLeft}s
            </strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Racha: <strong className="text-[#121417]">×{combo}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Ganado: <strong className="text-[#121417]">+{runPoints} pts</strong>
          </span>
        </div>
      </div>

      {!finished ? (
        <div className="bg-white border border-[#E2E5EA] rounded-xl p-5 sm:p-6 space-y-5">
          <div
            className="rounded-xl border border-black/15 px-4 py-3.5 flex items-center justify-between gap-3"
            style={{
              backgroundColor: target.hex,
              color: getContrastInk(target.rgb),
            }}
          >
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider opacity-85">
                Explota únicamente este color
              </p>
              <h2 className="text-xl font-bold">{target.label}</h2>
            </div>
            <span className="font-mono text-xs font-bold opacity-90">
              Cada 4 aciertos cambia
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3 sm:gap-4">
            {board.map((balloon, idx) => {
              const isFlashed = flashSlot?.idx === idx;
              return (
                <button
                  key={`${idx}-${balloon.id}`}
                  type="button"
                  onClick={() => handlePop(idx)}
                  aria-label={`Globo ${balloon.label}`}
                  className={`aspect-square rounded-full border-2 shadow-sm transition-transform active:scale-90 flex flex-col items-center justify-center cursor-pointer ${
                    isFlashed && !flashSlot.ok
                      ? 'border-[#DC2626] scale-95'
                      : 'border-black/15 hover:scale-[1.03]'
                  }`}
                  style={{
                    backgroundColor: balloon.hex,
                    color: getContrastInk(balloon.rgb),
                  }}
                >
                  <span className="w-4 h-4 rounded-full bg-white/35 -translate-x-4 -translate-y-4 pointer-events-none" />
                </button>
              );
            })}
          </div>

          <p className="text-xs text-center text-[#5A6270]">
            Acertar suma puntos crecientes con tu racha · Fallar resta 2 segundos.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-[#E2E5EA] rounded-xl p-8 text-center space-y-4">
          <p className="text-xs font-medium text-[#5A6270]">
            Cazador de Globos finalizado
          </p>
          <h2 className="text-3xl font-bold text-[#121417] tabular-nums">
            +{runPoints} puntos
          </h2>
          <p className="text-sm text-[#4B5563]">
            Explotaste <strong>{pops}</strong> globos correctos · Mejor racha:{' '}
            <strong>×{bestCombo}</strong>.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Jugar otra vez</span>
            </button>
            <button
              type="button"
              onClick={onExit}
              className="px-4 py-2.5 text-xs font-medium text-[#121417] bg-[#F5F6F8] hover:bg-[#EAECEF] rounded-lg cursor-pointer"
            >
              Otros minijuegos
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Mini-juego 14: Atrapacolor Relámpago                                       */
/* -------------------------------------------------------------------------- */

interface ReflexChallenge {
  targetHue: number;
  saturation: number;
  lightness: number;
  targetHex: string;
  targetRgb: { r: number; g: number; b: number };
  sweepSpan: number;
  speed: number;
}

function buildReflexChallenge(roundNum: number): ReflexChallenge {
  const targetHue = Math.floor(Math.random() * 360);
  const saturation = 72 + Math.floor(Math.random() * 18);
  const lightness = 46 + Math.floor(Math.random() * 14);
  const targetRgb = hslToRgb({ h: targetHue, s: saturation, l: lightness });
  const targetHex = rgbToHex(targetRgb);
  return {
    targetHue,
    saturation,
    lightness,
    targetHex,
    targetRgb,
    sweepSpan: 72,
    speed: 1.55 + roundNum * 0.25,
  };
}

function ColorReflexGame({
  soundEnabled,
  onEarnPoints,
  onExit,
}: {
  soundEnabled: boolean;
  onEarnPoints: (points: number) => void;
  onExit: () => void;
}) {
  const TOTAL_ROUNDS = 6;
  const [roundNum, setRoundNum] = useState(1);
  const [challenge, setChallenge] = useState<ReflexChallenge>(() =>
    buildReflexChallenge(1),
  );
  const [phaseRatio, setPhaseRatio] = useState(0); // -1..1 where 0 is exact target
  const [captured, setCaptured] = useState<{
    hex: string;
    rgb: { r: number; g: number; b: number };
    accuracy: number;
    pts: number;
  } | null>(null);
  const [runPoints, setRunPoints] = useState(0);
  const [bestAccuracy, setBestAccuracy] = useState(0);
  const [finished, setFinished] = useState(false);

  const rafRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(performance.now());

  useEffect(() => {
    if (finished || captured !== null) {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      return;
    }
    startTimeRef.current = performance.now();
    const tick = (now: number) => {
      const elapsedSec = (now - startTimeRef.current) / 1000;
      const ratio = Math.sin(elapsedSec * challenge.speed * Math.PI);
      setPhaseRatio(ratio);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [finished, captured, challenge]);

  const currentHue =
    (challenge.targetHue + phaseRatio * challenge.sweepSpan + 360) % 360;
  const currentRgb = hslToRgb({
    h: Math.round(currentHue),
    s: challenge.saturation,
    l: challenge.lightness,
  });
  const currentHex = rgbToHex(currentRgb);

  const handleCatch = useCallback(() => {
    if (finished || captured !== null) return;
    const accuracy = Math.round(
      calculateColorAccuracy(challenge.targetRgb, currentRgb),
    );
    let pts = 0;
    if (accuracy >= 94) pts = 140;
    else if (accuracy >= 85) pts = 95;
    else if (accuracy >= 70) pts = 50;

    if (pts > 0) {
      if (soundEnabled) playCorrectSound(roundNum);
      onEarnPoints(pts);
      setRunPoints((rp) => rp + pts);
    } else if (soundEnabled) {
      playWrongSound();
    }
    setBestAccuracy((b) => Math.max(b, accuracy));
    setCaptured({ hex: currentHex, rgb: currentRgb, accuracy, pts });
  }, [
    finished,
    captured,
    challenge.targetRgb,
    currentRgb,
    currentHex,
    roundNum,
    soundEnabled,
    onEarnPoints,
  ]);

  const handleNext = () => {
    if (roundNum >= TOTAL_ROUNDS) {
      setFinished(true);
      if (soundEnabled) playVictorySound();
      return;
    }
    const nextRound = roundNum + 1;
    setRoundNum(nextRound);
    setChallenge(buildReflexChallenge(nextRound));
    setCaptured(null);
  };

  const handleRestart = () => {
    setRoundNum(1);
    setChallenge(buildReflexChallenge(1));
    setCaptured(null);
    setRunPoints(0);
    setBestAccuracy(0);
    setFinished(false);
  };

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E2E5EA]">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5A6270] hover:text-[#121417] cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Minijuegos</span>
        </button>

        <div className="flex items-center gap-3 text-sm text-[#5A6270] tabular-nums">
          <span>
            Ronda:{' '}
            <strong className="text-[#121417]">
              {roundNum}/{TOTAL_ROUNDS}
            </strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Ganado: <strong className="text-[#121417]">+{runPoints} pts</strong>
          </span>
        </div>
      </div>

      {!finished ? (
        <div className="bg-white border border-[#E2E5EA] rounded-xl p-5 sm:p-6 space-y-5">
          <div className="text-center space-y-1">
            <h2 className="text-lg font-bold text-[#121417]">
              Atrapacolor Relámpago
            </h2>
            <p className="text-xs text-[#5A6270]">
              Pulsa ¡ATRAPAR! justo cuando la muestra móvil coincida con el objetivo.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div
              className="h-32 rounded-xl border border-black/15 p-3.5 flex flex-col justify-between"
              style={{
                backgroundColor: challenge.targetHex,
                color: getContrastInk(challenge.targetRgb),
              }}
            >
              <span className="text-[11px] font-bold uppercase tracking-wider opacity-85">
                Objetivo
              </span>
              <span className="font-mono text-xs font-bold">
                {challenge.targetHex}
              </span>
            </div>

            <div
              className="h-32 rounded-xl border border-black/15 p-3.5 flex flex-col justify-between"
              style={{
                backgroundColor: captured ? captured.hex : currentHex,
                color: getContrastInk(captured ? captured.rgb : currentRgb),
              }}
            >
              <span className="text-[11px] font-bold uppercase tracking-wider opacity-85">
                {captured ? 'Tu captura' : 'Color en vivo'}
              </span>
              <span className="font-mono text-xs font-bold">
                {captured ? captured.hex : 'En movimiento...'}
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="relative h-4 rounded-full bg-[#ECEEF2] border border-[#D4D8DF] overflow-hidden">
              <div
                className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-3 bg-[#10B981]/30 border-x border-[#059669]"
                title="Zona exacta"
              />
              <div
                className="absolute top-0.5 bottom-0.5 w-4 -ml-2 rounded-full bg-[#121417]"
                style={{
                  left: `${50 + phaseRatio * 46}%`,
                }}
              />
            </div>
            <div className="flex justify-between text-[11px] text-[#5A6270]">
              <span>-72°</span>
              <span className="font-semibold text-[#059669]">Punto exacto</span>
              <span>+72°</span>
            </div>
          </div>

          {!captured ? (
            <button
              type="button"
              onClick={handleCatch}
              className="w-full py-3.5 px-5 text-sm font-bold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-xl transition-colors cursor-pointer"
            >
              ¡ATRAPAR AHORA!
            </button>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#ECEEF2]">
              <div className="text-sm font-semibold">
                Similitud: <span className="tabular-nums">{captured.accuracy}%</span>{' '}
                ·{' '}
                <span
                  className={
                    captured.pts > 0 ? 'text-[#059669]' : 'text-[#DC2626]'
                  }
                >
                  {captured.pts > 0 ? `+${captured.pts} pts` : 'Sin premio'}
                </span>
              </div>
              <button
                type="button"
                onClick={handleNext}
                className="px-5 py-2 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg cursor-pointer"
              >
                {roundNum >= TOTAL_ROUNDS ? 'Ver resumen' : 'Siguiente ronda'}
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white border border-[#E2E5EA] rounded-xl p-8 text-center space-y-4">
          <p className="text-xs font-medium text-[#5A6270]">
            Atrapacolor Relámpago finalizado
          </p>
          <h2 className="text-3xl font-bold text-[#121417] tabular-nums">
            +{runPoints} puntos
          </h2>
          <p className="text-sm text-[#4B5563]">
            Tu mejor captura alcanzó <strong>{bestAccuracy}%</strong> de precisión.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Jugar otra vez</span>
            </button>
            <button
              type="button"
              onClick={onExit}
              className="px-4 py-2.5 text-xs font-medium text-[#121417] bg-[#F5F6F8] hover:bg-[#EAECEF] rounded-lg cursor-pointer"
            >
              Otros minijuegos
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Mini-juego 15: Mente Maestra RGB                                           */
/* -------------------------------------------------------------------------- */

type ChannelHint = 'up' | 'down' | 'exact';

interface ColorleGuess {
  r: number;
  g: number;
  b: number;
  hex: string;
  hints: {
    r: ChannelHint;
    g: ChannelHint;
    b: ChannelHint;
  };
}

function stepToByte(step: number): number {
  return clamp(step * 28, 0, 255);
}

function randomSecretSteps(): { r: number; g: number; b: number } {
  return {
    r: Math.floor(Math.random() * 10),
    g: Math.floor(Math.random() * 10),
    b: Math.floor(Math.random() * 10),
  };
}

function ColorleGame({
  soundEnabled,
  onEarnPoints,
  onExit,
}: {
  soundEnabled: boolean;
  onEarnPoints: (points: number) => void;
  onExit: () => void;
}) {
  const MAX_ATTEMPTS = 6;
  const [secret, setSecret] = useState(randomSecretSteps);
  const [guess, setGuess] = useState({ r: 5, g: 5, b: 5 });
  const [history, setHistory] = useState<ColorleGuess[]>([]);
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');
  const [runPoints, setRunPoints] = useState(0);

  const secretRgb = {
    r: stepToByte(secret.r),
    g: stepToByte(secret.g),
    b: stepToByte(secret.b),
  };
  const guessRgb = {
    r: stepToByte(guess.r),
    g: stepToByte(guess.g),
    b: stepToByte(guess.b),
  };
  const secretHex = rgbToHex(secretRgb);
  const guessHex = rgbToHex(guessRgb);

  const getHint = (val: number, target: number): ChannelHint => {
    if (val === target) return 'exact';
    return val < target ? 'up' : 'down';
  };

  const handleSubmit = () => {
    if (status !== 'playing') return;
    const hints = {
      r: getHint(guess.r, secret.r),
      g: getHint(guess.g, secret.g),
      b: getHint(guess.b, secret.b),
    };
    const entry: ColorleGuess = {
      r: guess.r,
      g: guess.g,
      b: guess.b,
      hex: guessHex,
      hints,
    };
    const nextHistory = [...history, entry];
    setHistory(nextHistory);

    const isWin =
      hints.r === 'exact' && hints.g === 'exact' && hints.b === 'exact';
    if (isWin) {
      const pts = Math.max(90, 290 - (nextHistory.length - 1) * 35);
      setStatus('won');
      setRunPoints((rp) => rp + pts);
      onEarnPoints(pts);
      if (soundEnabled) playVictorySound();
    } else if (nextHistory.length >= MAX_ATTEMPTS) {
      setStatus('lost');
      if (soundEnabled) playWrongSound();
    } else {
      if (soundEnabled) playCorrectSound(nextHistory.length);
    }
  };

  const handleNewGame = () => {
    setSecret(randomSecretSteps());
    setGuess({ r: 5, g: 5, b: 5 });
    setHistory([]);
    setStatus('playing');
  };

  const renderHintBadge = (hint: ChannelHint, label: string, val: number) => {
    if (hint === 'exact') {
      return (
        <span className="px-2 py-1 rounded bg-[#ECFDF5] border border-[#10B981] text-[#047857] text-[11px] font-mono font-bold">
          {label}:{val} OK
        </span>
      );
    }
    return (
      <span className="px-2 py-1 rounded bg-[#FFFBEB] border border-[#F59E0B] text-[#B45309] text-[11px] font-mono font-bold">
        {label}:{val} {hint === 'up' ? 'SUBE +' : 'BAJA -'}
      </span>
    );
  };

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E2E5EA]">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5A6270] hover:text-[#121417] cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Minijuegos</span>
        </button>

        <div className="flex items-center gap-3 text-sm text-[#5A6270] tabular-nums">
          <span>
            Intentos:{' '}
            <strong className="text-[#121417]">
              {history.length}/{MAX_ATTEMPTS}
            </strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Acumulado: <strong className="text-[#121417]">+{runPoints} pts</strong>
          </span>
        </div>
      </div>

      <div className="bg-white border border-[#E2E5EA] rounded-xl p-5 sm:p-6 space-y-5">
        <div className="text-center space-y-1">
          <h2 className="text-lg font-bold text-[#121417]">
            Mente Maestra RGB (Escala 0 a 9)
          </h2>
          <p className="text-xs text-[#5A6270]">
            Deduce el nivel exacto de Rojo, Verde y Azul del color secreto.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div
            className="h-28 rounded-xl border border-black/15 p-3.5 flex flex-col justify-between"
            style={{
              backgroundColor: secretHex,
              color: getContrastInk(secretRgb),
            }}
          >
            <span className="text-[11px] font-bold uppercase tracking-wider opacity-85">
              Color secreto
            </span>
            <span className="font-mono text-xs font-bold">
              {status === 'playing'
                ? 'R:? · G:? · B:?'
                : `R:${secret.r} · G:${secret.g} · B:${secret.b}`}
            </span>
          </div>

          <div
            className="h-28 rounded-xl border border-black/15 p-3.5 flex flex-col justify-between"
            style={{
              backgroundColor: guessHex,
              color: getContrastInk(guessRgb),
            }}
          >
            <span className="text-[11px] font-bold uppercase tracking-wider opacity-85">
              Tu mezcla actual
            </span>
            <span className="font-mono text-xs font-bold">
              R:{guess.r} · G:{guess.g} · B:{guess.b}
            </span>
          </div>
        </div>

        {status === 'playing' ? (
          <div className="space-y-3 bg-[#F9FAFB] border border-[#E2E5EA] rounded-xl p-4">
            {(
              [
                { key: 'r', label: 'Rojo (R)', accent: '#EF4444' },
                { key: 'g', label: 'Verde (G)', accent: '#10B981' },
                { key: 'b', label: 'Azul (B)', accent: '#3B82F6' },
              ] as const
            ).map((ch) => (
              <div key={ch.key} className="space-y-1">
                <div className="flex items-center justify-between text-xs font-semibold text-[#121417]">
                  <span style={{ color: ch.accent }}>{ch.label}</span>
                  <span className="font-mono tabular-nums">{guess[ch.key]} / 9</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={9}
                  step={1}
                  value={guess[ch.key]}
                  onChange={(e) =>
                    setGuess((prev) => ({
                      ...prev,
                      [ch.key]: Number(e.target.value),
                    }))
                  }
                  className="w-full cursor-pointer"
                />
              </div>
            ))}

            <button
              type="button"
              onClick={handleSubmit}
              className="w-full mt-2 py-2.5 px-4 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg cursor-pointer"
            >
              Probar combinación
            </button>
          </div>
        ) : (
          <div
            className={`rounded-xl border p-4 text-center space-y-3 ${
              status === 'won'
                ? 'bg-[#ECFDF5] border-[#059669]'
                : 'bg-[#FEF2F2] border-[#DC2626]'
            }`}
          >
            <p className="text-sm font-bold text-[#121417]">
              {status === 'won'
                ? `¡Descifrado en ${history.length} ${
                    history.length === 1 ? 'intento' : 'intentos'
                  }!`
                : `Se agotaron los intentos · Solución: R:${secret.r} G:${secret.g} B:${secret.b}`}
            </p>
            <button
              type="button"
              onClick={handleNewGame}
              className="inline-flex items-center gap-2 px-5 py-2 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Nuevo color secreto</span>
            </button>
          </div>
        )}

        {history.length > 0 && (
          <div className="space-y-2 pt-2 border-t border-[#ECEEF2]">
            <p className="text-xs font-semibold text-[#5A6270]">
              Historial de deducciones
            </p>
            <div className="space-y-1.5">
              {history.map((item, idx) => (
                <div
                  key={idx}
                  className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-[#F9FAFB] border border-[#E2E5EA] rounded-lg"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="w-5 h-5 rounded border border-black/15 shrink-0"
                      style={{ backgroundColor: item.hex }}
                    />
                    <span className="text-xs font-semibold text-[#5A6270]">
                      #{idx + 1}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {renderHintBadge(item.hints.r, 'R', item.r)}
                    {renderHintBadge(item.hints.g, 'G', item.g)}
                    {renderHintBadge(item.hints.b, 'B', item.b)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Mini-juego 16: Complemento Exprés (+180° opuesto)                          */
/* -------------------------------------------------------------------------- */

function buildComplementPuzzle() {
  const baseH = Math.floor(Math.random() * 360);
  const s = 68 + Math.floor(Math.random() * 24);
  const l = 42 + Math.floor(Math.random() * 18);
  const baseHex = rgbToHex(hslToRgb({ h: baseH, s, l }));

  const compH = (baseH + 180) % 360;
  const compHex = rgbToHex(hslToRgb({ h: compH, s, l }));

  const distractors = [
    (compH + 45) % 360,
    (compH + 95) % 360,
    (compH + 305) % 360,
  ].map((h) => rgbToHex(hslToRgb({ h, s, l })));

  const options = [
    { hex: compHex, isTarget: true },
    ...distractors.map((hex) => ({ hex, isTarget: false })),
  ].sort(() => Math.random() - 0.5);

  return { baseHex, baseHue: baseH, compHue: compH, options };
}

function ComplementExpressGame({
  soundEnabled,
  onEarnPoints,
  onExit,
}: {
  soundEnabled: boolean;
  onEarnPoints: (points: number) => void;
  onExit: () => void;
}) {
  const [puzzle, setPuzzle] = useState(buildComplementPuzzle);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [finished, setFinished] = useState(false);

  const scoreRef = useRef(score);
  scoreRef.current = score;

  useEffect(() => {
    if (finished) return;
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          setFinished(true);
          if (scoreRef.current > 0) {
            onEarnPoints(scoreRef.current);
            if (soundEnabled) playVictorySound();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [finished, onEarnPoints, soundEnabled]);

  const handlePick = (isTarget: boolean) => {
    if (finished) return;
    if (isTarget) {
      const gained = 30 + Math.min(streak, 6) * 8;
      setScore((prev) => prev + gained);
      setStreak((prev) => prev + 1);
      if (soundEnabled) playCorrectSound(streak + 1);
    } else {
      setStreak(0);
      if (soundEnabled) playWrongSound();
    }
    setPuzzle(buildComplementPuzzle());
  };

  const handleRestart = () => {
    setScore(0);
    setStreak(0);
    setTimeLeft(30);
    setFinished(false);
    setPuzzle(buildComplementPuzzle());
  };

  return (
    <div className="max-w-[640px] mx-auto space-y-6">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5A6270] hover:text-[#121417] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver a minijuegos</span>
        </button>
        <div className="flex items-center gap-4 text-sm font-mono tabular-nums">
          <span>Puntos: {score}</span>
          <span>Racha: {streak}</span>
          <span className={timeLeft <= 6 ? 'text-[#DC2626] font-bold' : ''}>
            {timeLeft}s
          </span>
        </div>
      </div>

      <div className="bg-white border border-[#E2E5EA] rounded-xl p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-[#121417]">
              Complemento Exprés
            </h2>
            <p className="text-xs text-[#5A6270] mt-1">
              Elige la muestra exactamente opuesta (+180°) al color base.
            </p>
          </div>
          <span className="font-mono text-xs px-2.5 py-1 rounded bg-[#F5F6F8] text-[#121417] tabular-nums">
            Base {puzzle.baseHue}°
          </span>
        </div>

        <div
          className="h-28 rounded-xl border border-black/10 flex flex-col items-center justify-center p-4"
          style={{ backgroundColor: puzzle.baseHex }}
        >
          <span className="px-3 py-1 rounded-md bg-black/25 text-white font-mono text-xs font-bold">
            COLOR BASE · {puzzle.baseHex}
          </span>
        </div>

        {!finished ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {puzzle.options.map((opt, idx) => (
              <button
                key={`${opt.hex}-${idx}`}
                type="button"
                onClick={() => handlePick(opt.isTarget)}
                className="h-24 rounded-xl border border-black/10 hover:scale-[1.03] transition-transform cursor-pointer"
                style={{ backgroundColor: opt.hex }}
                aria-label={`Opción complementaria ${idx + 1}`}
              />
            ))}
          </div>
        ) : (
          <div className="text-center space-y-3 py-4 border-t border-[#ECEEF2]">
            <p className="text-lg font-bold text-[#121417]">
              ¡Tiempo! Ganaste +{score} puntos de Tienda
            </p>
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Jugar otra vez</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Mini-juego 17: Desafío Pastel y Matiz (Saturación y Luminosidad)           */
/* -------------------------------------------------------------------------- */

function buildSaturationRound() {
  const hue = Math.floor(Math.random() * 360);
  const targetSat = 20 + Math.floor(Math.random() * 75);
  const targetLight = 22 + Math.floor(Math.random() * 62);
  const targetRgb = hslToRgb({ h: hue, s: targetSat, l: targetLight });
  return {
    hue,
    targetSat,
    targetLight,
    targetRgb,
    targetHex: rgbToHex(targetRgb),
  };
}

function SaturationChallengeGame({
  soundEnabled,
  onEarnPoints,
  onExit,
}: {
  soundEnabled: boolean;
  onEarnPoints: (points: number) => void;
  onExit: () => void;
}) {
  const TOTAL_ROUNDS = 6;
  const [round, setRound] = useState(1);
  const [challenge, setChallenge] = useState(buildSaturationRound);
  const [satGuess, setSatGuess] = useState(55);
  const [lightGuess, setLightGuess] = useState(50);
  const [totalPoints, setTotalPoints] = useState(0);
  const [lastAccuracy, setLastAccuracy] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);

  const guessRgb = hslToRgb({
    h: challenge.hue,
    s: satGuess,
    l: lightGuess,
  });
  const guessHex = rgbToHex(guessRgb);

  const handleSubmit = () => {
    if (finished || lastAccuracy !== null) return;
    const acc = calculateColorAccuracy(challenge.targetRgb, guessRgb);
    setLastAccuracy(acc);
    const wonRound = acc >= 88;
    const gained = wonRound ? Math.round(acc * 0.75) : 10;
    const nextTotal = totalPoints + gained;
    setTotalPoints(nextTotal);
    if (soundEnabled) {
      if (wonRound) playCorrectSound(round);
      else playWrongSound();
    }

    if (round >= TOTAL_ROUNDS) {
      setFinished(true);
      onEarnPoints(nextTotal);
      if (soundEnabled) playVictorySound();
    }
  };

  const handleNext = () => {
    setRound((prev) => prev + 1);
    setChallenge(buildSaturationRound());
    setSatGuess(50);
    setLightGuess(50);
    setLastAccuracy(null);
  };

  const handleRestart = () => {
    setRound(1);
    setChallenge(buildSaturationRound());
    setSatGuess(50);
    setLightGuess(50);
    setTotalPoints(0);
    setLastAccuracy(null);
    setFinished(false);
  };

  return (
    <div className="max-w-[640px] mx-auto space-y-6">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5A6270] hover:text-[#121417] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver a minijuegos</span>
        </button>
        <div className="flex items-center gap-4 text-sm font-mono tabular-nums">
          <span>
            Ronda {round}/{TOTAL_ROUNDS}
          </span>
          <span>Puntos: {totalPoints}</span>
        </div>
      </div>

      <div className="bg-white border border-[#E2E5EA] rounded-xl p-6 space-y-5">
        <div>
          <h2 className="text-xl font-bold text-[#121417]">
            Desafío Pastel y Matiz
          </h2>
          <p className="text-xs text-[#5A6270] mt-1">
            Matiz fijo en {challenge.hue}°. Ajusta saturación y luminosidad (meta
            ≥88%).
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div
            className="h-28 rounded-xl border border-black/15 p-3 flex flex-col justify-end"
            style={{
              backgroundColor: challenge.targetHex,
              color: getContrastInk(challenge.targetRgb),
            }}
          >
            <span className="text-xs font-bold">Objetivo</span>
          </div>
          <div
            className="h-28 rounded-xl border border-black/15 p-3 flex flex-col justify-end"
            style={{
              backgroundColor: guessHex,
              color: getContrastInk(guessRgb),
            }}
          >
            <span className="text-xs font-bold">Tu ajuste</span>
          </div>
        </div>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-semibold text-[#121417] tabular-nums">
              <span>Saturación</span>
              <span className="font-mono">{satGuess}%</span>
            </div>
            <input
              type="range"
              min={5}
              max={100}
              value={satGuess}
              disabled={lastAccuracy !== null}
              onChange={(e) => setSatGuess(Number(e.target.value))}
              className="w-full cursor-pointer"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-semibold text-[#121417] tabular-nums">
              <span>Luminosidad</span>
              <span className="font-mono">{lightGuess}%</span>
            </div>
            <input
              type="range"
              min={12}
              max={90}
              value={lightGuess}
              disabled={lastAccuracy !== null}
              onChange={(e) => setLightGuess(Number(e.target.value))}
              className="w-full cursor-pointer"
            />
          </div>
        </div>

        {lastAccuracy === null ? (
          <button
            type="button"
            onClick={handleSubmit}
            className="w-full py-2.5 px-4 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg cursor-pointer"
          >
            Comprobar similitud
          </button>
        ) : (
          <div className="p-4 rounded-xl bg-[#F5F6F8] border border-[#E2E5EA] flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs">
              <p className="font-bold text-[#121417]">
                Similitud lograda: {lastAccuracy}%{' '}
                {lastAccuracy >= 88 ? '· ¡Excelente!' : '· Casi'}
              </p>
              <p className="text-[#5A6270] font-mono">
                Objetivo: S:{challenge.targetSat}% L:{challenge.targetLight}%
              </p>
            </div>
            {finished ? (
              <button
                type="button"
                onClick={handleRestart}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reiniciar (+{totalPoints} pts)</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleNext}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg cursor-pointer"
              >
                Siguiente ronda
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Mini-juego 18: Bingo Cromático 3×3                                         */
/* -------------------------------------------------------------------------- */

function buildBingoBoard() {
  const baseHue = Math.floor(Math.random() * 360);
  const cells = Array.from({ length: 9 }, (_, idx) => {
    const h = (baseHue + idx * 38) % 360;
    const s = 66 + (idx % 3) * 10;
    const l = 42 + ((idx * 2) % 3) * 11;
    const hex = rgbToHex(hslToRgb({ h, s, l }));
    return { id: idx, hex, found: false };
  }).sort(() => Math.random() - 0.5);

  const order = cells.map((c) => c.id).sort(() => Math.random() - 0.5);
  return { cells, targetId: order[0], queue: order };
}

function ChromaBingoGame({
  soundEnabled,
  onEarnPoints,
  onExit,
}: {
  soundEnabled: boolean;
  onEarnPoints: (points: number) => void;
  onExit: () => void;
}) {
  const [board, setBoard] = useState(buildBingoBoard);
  const [score, setScore] = useState(0);
  const [boardsCleared, setBoardsCleared] = useState(0);
  const [timeLeft, setTimeLeft] = useState(35);
  const [finished, setFinished] = useState(false);

  const scoreRef = useRef(score);
  scoreRef.current = score;

  useEffect(() => {
    if (finished) return;
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          setFinished(true);
          if (scoreRef.current > 0) {
            onEarnPoints(scoreRef.current);
            if (soundEnabled) playVictorySound();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [finished, onEarnPoints, soundEnabled]);

  const targetCell = board.cells.find((c) => c.id === board.targetId);

  const handleCellClick = (cellId: number) => {
    if (finished) return;
    const clicked = board.cells.find((c) => c.id === cellId);
    if (!clicked || clicked.found) return;

    if (cellId === board.targetId) {
      const updatedCells = board.cells.map((c) =>
        c.id === cellId ? { ...c, found: true } : c
      );
      const remainingQueue = board.queue.filter((id) => id !== cellId);
      if (remainingQueue.length === 0) {
        setScore((prev) => prev + 120);
        setBoardsCleared((prev) => prev + 1);
        if (soundEnabled) playVictorySound();
        setBoard(buildBingoBoard());
      } else {
        setScore((prev) => prev + 25);
        if (soundEnabled) playPopSound();
        setBoard({
          cells: updatedCells,
          queue: remainingQueue,
          targetId: remainingQueue[0],
        });
      }
    } else {
      if (soundEnabled) playWrongSound();
    }
  };

  const handleRestart = () => {
    setScore(0);
    setBoardsCleared(0);
    setTimeLeft(35);
    setFinished(false);
    setBoard(buildBingoBoard());
  };

  return (
    <div className="max-w-[600px] mx-auto space-y-6">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5A6270] hover:text-[#121417] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver a minijuegos</span>
        </button>
        <div className="flex items-center gap-4 text-sm font-mono tabular-nums">
          <span>Bingos: {boardsCleared}</span>
          <span>Puntos: {score}</span>
          <span className={timeLeft <= 6 ? 'text-[#DC2626] font-bold' : ''}>
            {timeLeft}s
          </span>
        </div>
      </div>

      <div className="bg-white border border-[#E2E5EA] rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-[#121417]">
              Bingo Cromático 3×3
            </h2>
            <p className="text-xs text-[#5A6270] mt-1">
              Encuentra el tono pedido en la cuadrícula. Completar los 9 da +120 pts.
            </p>
          </div>
          {targetCell && !finished && (
            <div className="flex items-center gap-2.5 bg-[#F5F6F8] border border-[#E2E5EA] rounded-lg px-3 py-2">
              <span
                className="w-7 h-7 rounded-md border border-black/15 shrink-0"
                style={{ backgroundColor: targetCell.hex }}
              />
              <span className="font-mono text-xs font-bold text-[#121417]">
                Buscar {targetCell.hex}
              </span>
            </div>
          )}
        </div>

        {!finished ? (
          <div className="grid grid-cols-3 gap-3">
            {board.cells.map((cell) => (
              <button
                key={cell.id}
                type="button"
                disabled={cell.found}
                onClick={() => handleCellClick(cell.id)}
                className={`h-24 rounded-xl border transition-all flex items-center justify-center ${
                  cell.found
                    ? 'opacity-30 border-[#121417] cursor-default'
                    : 'border-black/10 hover:scale-[1.03] cursor-pointer'
                }`}
                style={{ backgroundColor: cell.hex }}
                aria-label={`Celda ${cell.hex}`}
              >
                {cell.found && <Check className="w-6 h-6 text-white drop-shadow" />}
              </button>
            ))}
          </div>
        ) : (
          <div className="text-center space-y-3 py-4 border-t border-[#ECEEF2]">
            <p className="text-lg font-bold text-[#121417]">
              ¡Cartones completados: {boardsCleared}! Ganaste +{score} pts
            </p>
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Jugar otra vez</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Mini-juego 19: Regalos Navideños (Edición Navidad)                         */
/* -------------------------------------------------------------------------- */

function buildGiftRound() {
  const baseHue = Math.floor(Math.random() * 360);
  const options = Array.from({ length: 6 }).map((_, idx) => {
    const h = (baseHue + idx * 52 + Math.floor(Math.random() * 20)) % 360;
    const s = 68 + Math.floor(Math.random() * 24);
    const l = 38 + Math.floor(Math.random() * 20);
    const rgb = hslToRgb({ h, s, l });
    return {
      id: `gift-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      hex: rgbToHex(rgb),
      rgb,
      ribbonColor: idx % 2 === 0 ? '#FBBF24' : '#FFFFFF',
    };
  });
  const target = options[Math.floor(Math.random() * options.length)];
  return { options, target };
}

function ChristmasGiftsGame({
  soundEnabled,
  onEarnPoints,
  onExit,
}: {
  soundEnabled: boolean;
  onEarnPoints: (points: number) => void;
  onExit: () => void;
}) {
  const [round, setRound] = useState(buildGiftRound);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [timeLeft, setTimeLeft] = useState(35);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (finished) return;
    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setFinished(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [finished]);

  const handlePick = (giftId: string) => {
    if (finished) return;
    if (giftId === round.target.id) {
      const bonus = 40 + Math.min(streak, 8) * 15;
      setScore((prev) => prev + bonus);
      setStreak((prev) => prev + 1);
      onEarnPoints(bonus);
      if (soundEnabled) playCorrectSound(streak + 1);
    } else {
      setStreak(0);
      if (soundEnabled) playWrongSound();
    }
    setRound(buildGiftRound());
  };

  const handleRestart = () => {
    setScore(0);
    setStreak(0);
    setTimeLeft(35);
    setFinished(false);
    setRound(buildGiftRound());
  };

  return (
    <div className="max-w-[680px] mx-auto space-y-6">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#3F594E] hover:text-[#0B3B2E] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver a minijuegos</span>
        </button>
        <div className="flex items-center gap-4 text-sm font-mono tabular-nums">
          <span className="text-[#0B3B2E] font-semibold">Puntos: {score}</span>
          <span className="text-[#B91C1C]">Racha: {streak}</span>
          <span className={timeLeft <= 6 ? 'text-[#DC2626] font-bold' : ''}>
            {timeLeft}s
          </span>
        </div>
      </div>

      <div className="bg-white border-2 border-[#0F5132]/30 rounded-2xl overflow-hidden shadow-xs">
        <div className="h-2 w-full holiday-stripe" aria-hidden="true" />
        <div className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-[#0B3B2E]">
                Regalos Navideños
              </h2>
              <p className="text-xs text-[#3F594E] mt-1">
                Encuentra el paquete envuelto con el color exacto del código.
              </p>
            </div>
            <div className="px-4 py-2 rounded-lg bg-[#0B3B2E] text-white font-mono text-sm font-bold tabular-nums">
              {round.target.hex}
            </div>
          </div>

          {!finished ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {round.options.map((gift) => (
                <button
                  key={gift.id}
                  type="button"
                  onClick={() => handlePick(gift.id)}
                  aria-label={`Regalo color ${gift.hex}`}
                  className="relative h-28 rounded-xl border border-black/15 hover:scale-[1.03] transition-transform cursor-pointer overflow-hidden shadow-xs"
                  style={{ backgroundColor: gift.hex }}
                >
                  <span
                    className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-3.5 opacity-85"
                    style={{ backgroundColor: gift.ribbonColor }}
                  />
                  <span
                    className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-3.5 opacity-85"
                    style={{ backgroundColor: gift.ribbonColor }}
                  />
                  <span
                    className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full border-2 border-black/10 flex items-center justify-center shadow-xs"
                    style={{ backgroundColor: gift.ribbonColor }}
                  >
                    <Gift className="w-4 h-4 text-[#121417]" />
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <div className="text-center space-y-3 py-4 border-t border-[#D6E2DC]">
              <p className="text-lg font-bold text-[#0B3B2E]">
                ¡Tiempo! Recogiste +{score} puntos navideños
              </p>
              <button
                type="button"
                onClick={handleRestart}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#B91C1C] hover:bg-[#991B1B] rounded-lg cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Jugar otra vez</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Mini-juego 20: Ruleta de Matiz H°                                          */
/* -------------------------------------------------------------------------- */

function buildHueRound() {
  const targetHue = Math.floor(Math.random() * 360);
  const sat = 78;
  const light = 50;
  const targetRgb = hslToRgb({ h: targetHue, s: sat, l: light });
  return { targetHue, sat, light, targetRgb, targetHex: rgbToHex(targetRgb) };
}

function HueSliderGame({
  soundEnabled,
  onEarnPoints,
  onExit,
}: {
  soundEnabled: boolean;
  onEarnPoints: (points: number) => void;
  onExit: () => void;
}) {
  const TOTAL_ROUNDS = 6;
  const [roundNum, setRoundNum] = useState(1);
  const [challenge, setChallenge] = useState(buildHueRound);
  const [guessHue, setGuessHue] = useState(180);
  const [score, setScore] = useState(0);
  const [lastDiff, setLastDiff] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);

  const guessRgb = hslToRgb({
    h: guessHue,
    s: challenge.sat,
    l: challenge.light,
  });
  const guessHex = rgbToHex(guessRgb);

  const handleSubmit = () => {
    if (finished || lastDiff !== null) return;
    const rawDiff = Math.abs(guessHue - challenge.targetHue);
    const diff = Math.min(rawDiff, 360 - rawDiff);
    setLastDiff(diff);
    const gained = diff <= 4 ? 100 : diff <= 12 ? 75 : diff <= 25 ? 45 : 15;
    setScore((prev) => prev + gained);
    onEarnPoints(gained);
    if (soundEnabled) {
      if (diff <= 15) playCorrectSound(roundNum);
      else playWrongSound();
    }
  };

  const handleNext = () => {
    if (roundNum >= TOTAL_ROUNDS) {
      setFinished(true);
      if (soundEnabled) playVictorySound();
      return;
    }
    setRoundNum((prev) => prev + 1);
    setChallenge(buildHueRound());
    setLastDiff(null);
  };

  const handleRestart = () => {
    setRoundNum(1);
    setScore(0);
    setLastDiff(null);
    setFinished(false);
    setChallenge(buildHueRound());
  };

  return (
    <div className="max-w-[640px] mx-auto space-y-6">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5A6270] hover:text-[#121417] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver a minijuegos</span>
        </button>
        <div className="flex items-center gap-4 text-sm font-mono tabular-nums">
          <span>
            Ronda {roundNum}/{TOTAL_ROUNDS}
          </span>
          <span>Puntos: {score}</span>
        </div>
      </div>

      <div className="bg-white border border-[#E2E5EA] rounded-xl p-6 sm:p-8 space-y-6">
        <div>
          <h2 className="text-xl font-bold text-[#121417]">
            Ruleta de Matiz H°
          </h2>
          <p className="text-xs text-[#5A6270] mt-1">
            Mueve el deslizador (0°–359°) hasta igualar el matiz del objetivo.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <span className="text-[11px] font-semibold text-[#5A6270]">
              Objetivo
            </span>
            <div
              className="h-28 rounded-xl border border-black/10 flex items-end p-3"
              style={{ backgroundColor: challenge.targetHex }}
            >
              {lastDiff !== null && (
                <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-black/30 text-white">
                  {challenge.targetHue}°
                </span>
              )}
            </div>
          </div>
          <div className="space-y-1.5">
            <span className="text-[11px] font-semibold text-[#5A6270]">
              Tu ajuste ({guessHue}°)
            </span>
            <div
              className="h-28 rounded-xl border border-black/10 flex items-end p-3"
              style={{ backgroundColor: guessHex }}
            >
              <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-black/30 text-white">
                {guessHue}°
              </span>
            </div>
          </div>
        </div>

        {!finished ? (
          <div className="space-y-4">
            <input
              type="range"
              min={0}
              max={359}
              value={guessHue}
              disabled={lastDiff !== null}
              onChange={(e) => setGuessHue(Number(e.target.value))}
              aria-label="Selector de matiz en grados"
              className="w-full croma-slider"
              style={{
                background:
                  'linear-gradient(to right, #ef4444, #f59e0b, #10b981, #06b6d4, #3b82f6, #8b5cf6, #ec4899, #ef4444)',
              }}
            />

            {lastDiff === null ? (
              <button
                type="button"
                onClick={handleSubmit}
                className="w-full py-2.5 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg cursor-pointer"
              >
                Comprobar matiz
              </button>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#ECEEF2]">
                <p className="text-sm font-semibold text-[#121417] tabular-nums">
                  Error: {lastDiff}° (Objetivo: {challenge.targetHue}°)
                </p>
                <button
                  type="button"
                  onClick={handleNext}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#0F5132] hover:bg-[#0B3B2E] rounded-lg cursor-pointer"
                >
                  {roundNum >= TOTAL_ROUNDS ? 'Ver total' : 'Siguiente ronda'}
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center space-y-3 py-4 border-t border-[#ECEEF2]">
            <p className="text-lg font-bold text-[#121417]">
              ¡Completado! Ganaste +{score} puntos de Tienda
            </p>
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Jugar otra vez</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Mini-juego 21: Duelo WCAG (Contraste accesible)                            */
/* -------------------------------------------------------------------------- */

function getContrastBetween(
  a: { r: number; g: number; b: number },
  b: { r: number; g: number; b: number }
) {
  const l1 = getRelativeLuminance(a);
  const l2 = getRelativeLuminance(b);
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return Math.round(((hi + 0.05) / (lo + 0.05)) * 100) / 100;
}

function buildContrastDuel() {
  const makePair = () => {
    const bgH = Math.floor(Math.random() * 360);
    const bgL = 12 + Math.floor(Math.random() * 76);
    const fgH = (bgH + Math.floor(Math.random() * 360)) % 360;
    const fgL = 8 + Math.floor(Math.random() * 84);
    const bgRgb = hslToRgb({ h: bgH, s: 55, l: bgL });
    const fgRgb = hslToRgb({ h: fgH, s: 45, l: fgL });
    return {
      bgHex: rgbToHex(bgRgb),
      fgHex: rgbToHex(fgRgb),
      ratio: getContrastBetween(bgRgb, fgRgb),
    };
  };

  let left = makePair();
  let right = makePair();
  let guard = 0;
  while (Math.abs(left.ratio - right.ratio) < 0.8 && guard < 20) {
    right = makePair();
    guard += 1;
  }
  return { left, right };
}

function ContrastDuelGame({
  soundEnabled,
  onEarnPoints,
  onExit,
}: {
  soundEnabled: boolean;
  onEarnPoints: (points: number) => void;
  onExit: () => void;
}) {
  const [duel, setDuel] = useState(buildContrastDuel);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (finished) return;
    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setFinished(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [finished]);

  const handleChoose = (side: 'left' | 'right') => {
    if (finished) return;
    const won =
      side === 'left'
        ? duel.left.ratio >= duel.right.ratio
        : duel.right.ratio >= duel.left.ratio;
    if (won) {
      const gained = 35 + Math.min(streak, 8) * 12;
      setScore((prev) => prev + gained);
      setStreak((prev) => prev + 1);
      onEarnPoints(gained);
      if (soundEnabled) playCorrectSound(streak + 1);
    } else {
      setStreak(0);
      if (soundEnabled) playWrongSound();
    }
    setDuel(buildContrastDuel());
  };

  const handleRestart = () => {
    setScore(0);
    setStreak(0);
    setTimeLeft(30);
    setFinished(false);
    setDuel(buildContrastDuel());
  };

  return (
    <div className="max-w-[660px] mx-auto space-y-6">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5A6270] hover:text-[#121417] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver a minijuegos</span>
        </button>
        <div className="flex items-center gap-4 text-sm font-mono tabular-nums">
          <span>Puntos: {score}</span>
          <span>Racha: {streak}</span>
          <span className={timeLeft <= 6 ? 'text-[#DC2626] font-bold' : ''}>
            {timeLeft}s
          </span>
        </div>
      </div>

      <div className="bg-white border border-[#E2E5EA] rounded-xl p-6 sm:p-8 space-y-6">
        <div>
          <h2 className="text-xl font-bold text-[#121417]">Duelo WCAG</h2>
          <p className="text-xs text-[#5A6270] mt-1">
            Pulsa la tarjeta que tenga mejor legibilidad (mayor ratio WCAG).
          </p>
        </div>

        {!finished ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {(
              [
                { side: 'left' as const, item: duel.left },
                { side: 'right' as const, item: duel.right },
              ]
            ).map(({ side, item }) => (
              <button
                key={side}
                type="button"
                onClick={() => handleChoose(side)}
                className="h-36 rounded-xl border border-black/15 p-5 flex flex-col items-center justify-center gap-2 hover:scale-[1.02] transition-transform cursor-pointer"
                style={{ backgroundColor: item.bgHex, color: item.fgHex }}
              >
                <span className="text-2xl font-bold tracking-tight">Aa Bb</span>
                <span className="text-xs font-medium">
                  Texto de prueba legible
                </span>
              </button>
            ))}
          </div>
        ) : (
          <div className="text-center space-y-3 py-4 border-t border-[#ECEEF2]">
            <p className="text-lg font-bold text-[#121417]">
              ¡Tiempo! Ganaste +{score} puntos de Tienda
            </p>
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Jugar otra vez</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}



