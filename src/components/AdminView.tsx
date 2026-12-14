import { Download, Heart, Plus, RotateCcw, Sliders } from 'lucide-react';
import { useState } from 'react';
import type {
  AdminConfig,
  PlayerStats,
  RGB,
  RoundConfig,
} from '../types/game';
import {
  formatColorCode,
  getContrastInk,
  getSpanishColorName,
  rgbToHsl,
} from '../utils/colorEngine';

interface AdminViewProps {
  adminConfig: AdminConfig;
  stats: PlayerStats;
  hasActiveMatch: boolean;
  activeRound: RoundConfig;
  activeScore: number;
  activeLives: number;
  onUpdateConfig: (next: AdminConfig) => void;
  onResetConfig: () => void;
  onGrantPoints: (delta: number) => void;
  onGrantLife: () => void;
  onInjectCustomTarget: (rgb: RGB, customName?: string) => void;
  onBackToPlay: () => void;
}

function hexToRgb(hex: string): RGB {
  const clean = hex.replace('#', '');
  return {
    r: Number.parseInt(clean.slice(0, 2), 16) || 0,
    g: Number.parseInt(clean.slice(2, 4), 16) || 0,
    b: Number.parseInt(clean.slice(4, 6), 16) || 0,
  };
}

export function AdminView({
  adminConfig,
  stats,
  hasActiveMatch,
  activeRound,
  activeScore,
  activeLives,
  onUpdateConfig,
  onResetConfig,
  onGrantPoints,
  onGrantLife,
  onInjectCustomTarget,
  onBackToPlay,
}: AdminViewProps) {
  const [customHex, setCustomHex] = useState('#2563EB');
  const [customName, setCustomName] = useState('');
  const [savedBanner, setSavedBanner] = useState<string | null>(null);

  const notify = (msg: string) => {
    setSavedBanner(msg);
    window.setTimeout(() => {
      setSavedBanner((prev) => (prev === msg ? null : prev));
    }, 2200);
  };

  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      adminConfig,
      stats,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'croma-datos-admin.json';
    a.click();
    URL.revokeObjectURL(url);
    notify('Archivo JSON exportado');
  };

  const handleInjectColor = () => {
    const rgb = hexToRgb(customHex);
    onInjectCustomTarget(rgb, customName.trim() || undefined);
    notify(`Color ${customHex.toUpperCase()} cargado en la ronda activa`);
  };

  const target = activeRound.target;
  const customRgb = hexToRgb(customHex);
  const customAutoName = getSpanishColorName(rgbToHsl(customRgb));

  return (
    <main className="max-w-[1040px] mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-[#E2E5EA]">
        <div>
          <p className="text-xs font-medium text-[#5A6270] mb-1">
            Administración del juego
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-[#121417]">
            Panel de control
          </h1>
        </div>

        <div className="flex items-center gap-3">
          {savedBanner && (
            <span className="text-xs font-medium text-[#059669]">
              {savedBanner}
            </span>
          )}
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#121417] bg-white border border-[#E2E5EA] hover:bg-[#F5F6F8] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Exportar JSON</span>
          </button>
          <button
            type="button"
            onClick={onBackToPlay}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {hasActiveMatch ? 'Volver a la partida' : 'Ir a jugar'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Game Parameters */}
        <section className="lg:col-span-7 bg-white border border-[#E2E5EA] rounded-xl p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-[#5A6270]" />
              <h2 className="text-base font-semibold text-[#121417]">
                Reglas y puntuación
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                onResetConfig();
                notify('Valores predeterminados restaurados');
              }}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#5A6270] hover:text-[#121417] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restablecer</span>
            </button>
          </div>

          {/* Rounds per match */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[#121417]">
                Rondas por partida estándar
              </span>
              <span className="font-mono text-[#5A6270] tabular-nums">
                {adminConfig.roundsPerMatch} rondas
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {[5, 10, 15, 20].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() =>
                    onUpdateConfig({ ...adminConfig, roundsPerMatch: val })
                  }
                  className={`py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer tabular-nums ${
                    adminConfig.roundsPerMatch === val
                      ? 'bg-[#121417] text-white border-[#121417]'
                      : 'bg-[#F5F6F8] text-[#121417] border-transparent hover:border-[#CBD2DC]'
                  }`}
                >
                  {val}
                </button>
              ))}
            </div>
          </div>

          {/* Survival lives */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[#121417]">
                Vidas en modo Supervivencia
              </span>
              <span className="font-mono text-[#5A6270] tabular-nums">
                {adminConfig.survivalLives} vidas
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {[1, 3, 5, 10].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() =>
                    onUpdateConfig({ ...adminConfig, survivalLives: val })
                  }
                  className={`py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer tabular-nums ${
                    adminConfig.survivalLives === val
                      ? 'bg-[#121417] text-white border-[#121417]'
                      : 'bg-[#F5F6F8] text-[#121417] border-transparent hover:border-[#CBD2DC]'
                  }`}
                >
                  {val}
                </button>
              ))}
            </div>
          </div>

          {/* Base Points & Hint Penalty */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <span className="block text-xs font-medium text-[#121417]">
                Puntos base por acierto
              </span>
              <div className="grid grid-cols-4 gap-1.5">
                {[50, 100, 150, 200].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() =>
                      onUpdateConfig({ ...adminConfig, basePoints: val })
                    }
                    className={`py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer tabular-nums ${
                      adminConfig.basePoints === val
                        ? 'bg-[#121417] text-white border-[#121417]'
                        : 'bg-[#F5F6F8] text-[#121417] border-transparent hover:border-[#CBD2DC]'
                    }`}
                  >
                    {val}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <span className="block text-xs font-medium text-[#121417]">
                Penalización por pista
              </span>
              <div className="grid grid-cols-4 gap-1.5">
                {[0, 15, 30, 50].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() =>
                      onUpdateConfig({ ...adminConfig, hintPenalty: val })
                    }
                    className={`py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer tabular-nums ${
                      adminConfig.hintPenalty === val
                        ? 'bg-[#121417] text-white border-[#121417]'
                        : 'bg-[#F5F6F8] text-[#121417] border-transparent hover:border-[#CBD2DC]'
                    }`}
                  >
                    -{val}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Calibration / Practice Debug Toggle */}
          <div className="pt-4 border-t border-[#ECEEF2] flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-[#121417]">
                Modo práctica / mostrar nombre cromático en juego
              </p>
              <p className="text-xs text-[#5A6270] mt-0.5">
                Muestra el nombre descriptivo del color objetivo durante la ronda
                para entrenar.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={adminConfig.revealTargetCodeInPlay}
              onClick={() =>
                onUpdateConfig({
                  ...adminConfig,
                  revealTargetCodeInPlay: !adminConfig.revealTargetCodeInPlay,
                })
              }
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                adminConfig.revealTargetCodeInPlay
                  ? 'bg-[#121417] text-white'
                  : 'bg-[#F5F6F8] text-[#5A6270] hover:text-[#121417]'
              }`}
            >
              {adminConfig.revealTargetCodeInPlay ? 'Activado' : 'Desactivado'}
            </button>
          </div>
        </section>

        {/* Right: Active Round Inspector & Custom Swatch Injector */}
        <section className="lg:col-span-5 space-y-6">
          {/* Inspector */}
          <div className="bg-white border border-[#E2E5EA] rounded-xl p-5 space-y-4">
            <h2 className="text-base font-semibold text-[#121417]">
              Inspector de ronda actual
            </h2>
            <div
              className="h-24 rounded-lg border border-black/10 p-3.5 flex flex-col justify-end"
              style={{
                backgroundColor: target.hex,
                color: getContrastInk(target.rgb),
              }}
            >
              <p className="text-sm font-semibold">{target.name}</p>
              <p className="font-mono text-xs tabular-nums opacity-90">
                {target.hex} · {formatColorCode(target.rgb, target.hsl, 'rgb')}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5A6270] tabular-nums">
              <span>Puntos actuales: {activeScore}</span>
              <span aria-hidden="true">·</span>
              <span>Vidas: {activeLives}</span>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  onGrantPoints(100);
                  notify('+100 puntos añadidos');
                }}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-medium bg-[#F5F6F8] hover:bg-[#EAECEF] text-[#121417] rounded-lg transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+100 pts</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onGrantLife();
                  notify('+1 vida añadida');
                }}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-medium bg-[#F5F6F8] hover:bg-[#EAECEF] text-[#121417] rounded-lg transition-colors cursor-pointer"
              >
                <Heart className="w-3.5 h-3.5 text-[#DC2626]" />
                <span>+1 vida</span>
              </button>
            </div>
          </div>

          {/* Custom Color Injector */}
          <div className="bg-white border border-[#E2E5EA] rounded-xl p-5 space-y-4">
            <h2 className="text-base font-semibold text-[#121417]">
              Cargar color personalizado
            </h2>
            <div className="flex items-center gap-3">
              <input
                type="color"
                value={customHex}
                onChange={(e) => setCustomHex(e.target.value)}
                aria-label="Selector de color personalizado"
                className="w-12 h-11 rounded-lg border border-[#E2E5EA] bg-white p-1 cursor-pointer shrink-0"
              />
              <div className="flex-1 min-w-0">
                <input
                  type="text"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder={`Nombre (ej. ${customAutoName})`}
                  className="w-full px-3 py-2 text-sm bg-[#F5F6F8] border border-[#E2E5EA] rounded-lg text-[#121417] placeholder:text-[#6B7280] focus:outline-none focus:border-[#121417]"
                />
              </div>
            </div>
            <button
              type="button"
              onClick={handleInjectColor}
              className="w-full py-2.5 px-4 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg transition-colors cursor-pointer"
            >
              Usar {customHex.toUpperCase()} en la partida
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}
