import {
  Activity,
  ArrowRight,
  Bomb,
  Check,
  Clock,
  Compass,
  Crown,
  Flame,
  Gift,
  Heart,
  Lightbulb,
  Lock,
  Package,
  Palette,
  Rocket,
  Shield,
  Sliders,
  Sparkles,
  Ticket,
  Timer,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { useState } from 'react';
import type { ArenaThemeId, PlayerStats, ShopPerksState } from '../types/game';
import { getTodayDateKey } from '../utils/storage';

export type ShopItemId =
  | 'admin_panel'
  | 'free_hints_pack'
  | 'streak_shield'
  | 'live_delta'
  | 'eliminator_pack'
  | 'xp_boost_pack'
  | 'point_magnet_pack'
  | 'vip_frame'
  | 'bundle_survival'
  | 'bundle_turbo'
  | 'bundle_master'
  | 'bundle_lightning'
  | 'bundle_arcade'
  | 'bundle_christmas'
  | 'perk_golden_amulet'
  | 'perk_hue_radar'
  | 'perk_blitz_plus'
  | 'perk_xp_magnet'
  | 'perk_second_chance'
  | 'perk_speed_demon'
  | 'crate_basic'
  | 'crate_elite'
  | 'crate_mythic'
  | 'crate_cosmic'
  | 'crate_legendary'
  | 'crate_christmas';

export const ADMIN_PANEL_PRICE = 9800;

export interface ArenaThemeMeta {
  id: ArenaThemeId;
  name: string;
  description: string;
  price: number;
  previewBg: string;
  previewAccent: string;
}

export const ARENA_THEMES: ArenaThemeMeta[] = [
  {
    id: 'christmas',
    name: 'Edición Navidad',
    description: 'Cabina festiva verde pino, rojo acebo y franja navideña gratis.',
    price: 0,
    previewBg: '#F4F8F6',
    previewAccent: '#B91C1C',
  },
  {
    id: 'studio',
    name: 'Estudio Blanco',
    description: 'Estilo editorial clásico limpio con alto contraste neutro.',
    price: 0,
    previewBg: '#FFFFFF',
    previewAccent: '#121417',
  },
  {
    id: 'nocturne',
    name: 'Pizarra Nocturna',
    description: 'Cabina oscura de alto contraste para partidas largas sin fatiga.',
    price: 1400,
    previewBg: '#161B22',
    previewAccent: '#60A5FA',
  },
  {
    id: 'gold',
    name: 'Lienzo Dorado VIP',
    description: 'Marco cálido marfil y acentos dorados de campeonato.',
    price: 2900,
    previewBg: '#FFFBEB',
    previewAccent: '#D97706',
  },
  {
    id: 'prism',
    name: 'Neón Prismático',
    description: 'Estética vibrante cian-índigo con bordes cromáticos de estudio.',
    price: 3400,
    previewBg: '#EEF2FF',
    previewAccent: '#4F46E5',
  },
  {
    id: 'emerald',
    name: 'Esmeralda Estudio',
    description: 'Cabina botánica verde menta con contraste equilibrado y marco esmeralda.',
    price: 2600,
    previewBg: '#ECFDF5',
    previewAccent: '#059669',
  },
  {
    id: 'sunset',
    name: 'Atardecer Coral',
    description: 'Atmósfera cálida melocotón con acentos naranja solar vibrantes.',
    price: 3100,
    previewBg: '#FFF7ED',
    previewAccent: '#EA580C',
  },
  {
    id: 'cyber',
    name: 'Ciber Neón',
    description: 'Cabina futurista azul noche con bordes cian eléctrico de alta precisión.',
    price: 3600,
    previewBg: '#090D16',
    previewAccent: '#22D3EE',
  },
  {
    id: 'crimson',
    name: 'Estudio Carmesí',
    description: 'Lienzo rosado de galería con acentos rubí y marco de campeonato.',
    price: 3300,
    previewBg: '#FFF1F2',
    previewAccent: '#E11D48',
  },
  {
    id: 'aurora',
    name: 'Aurora Polar',
    description: 'Cielo ártico profundo con destellos turquesa boreal de alto contraste.',
    price: 3500,
    previewBg: '#071A24',
    previewAccent: '#2DD4BF',
  },
  {
    id: 'gingerbread',
    name: 'Casa de Jengibre',
    description: 'Tono crema cálido festivo con bordes canela y cacao suave.',
    price: 2800,
    previewBg: '#FDF6EC',
    previewAccent: '#9A3412',
  },
];

interface ShopViewProps {
  stats: PlayerStats;
  shopPerks: ShopPerksState;
  lastCrateReward: string | null;
  onBuyItem: (itemId: ShopItemId) => void;
  onClaimDailyGift: () => void;
  onBuyOrEquipTheme: (themeId: ArenaThemeId) => void;
  onRedeemCode: (
    rawCode: string
  ) => Promise<{ ok: boolean; message: string }>;
  onOpenAdmin: () => void;
  onStartGame: () => void;
  onOpenGiftModal?: (itemId?: string) => void;
  friendCount?: number;
}

type ShopFilterTab = 'all' | 'consumables' | 'bundles' | 'perks';

export function ShopView({
  stats,
  shopPerks,
  lastCrateReward,
  onBuyItem,
  onClaimDailyGift,
  onBuyOrEquipTheme,
  onRedeemCode,
  onOpenAdmin,
  onStartGame,
  onOpenGiftModal,
  friendCount = 0,
}: ShopViewProps) {
  const [tab, setTab] = useState<ShopFilterTab>('all');
  const [codeInput, setCodeInput] = useState('');
  const [redeemBusy, setRedeemBusy] = useState(false);
  const [redeemFeedback, setRedeemFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  const formatPts = (n: number) => n.toLocaleString('es-ES');
  const todayKey = getTodayDateKey();
  const dailyGiftAvailable = shopPerks.lastDailyGiftDate !== todayKey;

  const handleSubmitCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!codeInput.trim()) return;
    setRedeemBusy(true);
    setRedeemFeedback(null);
    try {
      const result = await onRedeemCode(codeInput);
      setRedeemFeedback(result);
      if (result.ok) {
        setCodeInput('');
      }
    } finally {
      setRedeemBusy(false);
    }
  };

  const consumableItems: Array<{
    id: ShopItemId;
    title: string;
    description: string;
    price: number;
    ownedLabel: string;
    icon: typeof Lightbulb;
  }> = [
    {
      id: 'free_hints_pack',
      title: 'Pack de pistas sin penalización (×3)',
      description:
        'Evita la deducción de puntos al pedir pista durante tus próximas 3 rondas.',
      price: 450,
      ownedLabel: `Disponibles: ${stats.freeHints}`,
      icon: Lightbulb,
    },
    {
      id: 'streak_shield',
      title: 'Escudo de racha (×1)',
      description:
        'Protege tu racha actual automáticamente si fallas una ronda en partida.',
      price: 900,
      ownedLabel: `Disponibles: ${stats.streakShields}`,
      icon: Shield,
    },
    {
      id: 'eliminator_pack',
      title: 'Bomba 50/50 (×3)',
      description:
        'Elimina automáticamente la mitad de los colores incorrectos en partida sin gastar tu pista.',
      price: 750,
      ownedLabel: `Disponibles: ${stats.eliminators}`,
      icon: Bomb,
    },
    {
      id: 'xp_boost_pack',
      title: 'Multiplicador Doble XP (×5)',
      description:
        'Duplica (×2) toda la experiencia que ganas durante tus próximas 5 rondas para subir de nivel más rápido.',
      price: 1200,
      ownedLabel: `Cargas: ${stats.xpBoostCharges}`,
      icon: Sparkles,
    },
    {
      id: 'point_magnet_pack',
      title: 'Bono +50% Puntos (×5)',
      description:
        'Añade un +50% extra de puntos en cada una de tus próximas 5 rondas acertadas.',
      price: 1500,
      ownedLabel: `Cargas: ${stats.pointBoostCharges}`,
      icon: TrendingUp,
    },
  ];

  const bundleItems: Array<{
    id: ShopItemId;
    title: string;
    description: string;
    price: number;
    savingsLabel: string;
    icon: typeof Package;
  }> = [
    {
      id: 'bundle_survival',
      title: 'Combo Supervivencia Total',
      description:
        'Incluye ×3 Escudos de racha, ×4 Bombas 50/50 y ×3 Pistas gratis de golpe.',
      price: 1850,
      savingsLabel: 'Ahorra 25%',
      icon: Shield,
    },
    {
      id: 'bundle_turbo',
      title: 'Combo Turbo Progreso',
      description:
        'Incluye ×8 cargas Doble XP, ×8 Bonos +50% puntos y +600 XP inmediatos.',
      price: 2600,
      savingsLabel: 'Ahorra 30%',
      icon: Sparkles,
    },
    {
      id: 'bundle_master',
      title: 'Mega Pack Maestro',
      description:
        'Lote completo: ×10 Pistas, ×5 Escudos, ×8 Bombas 50/50, ×10 Doble XP y ×10 +50% pts.',
      price: 5500,
      savingsLabel: 'Mejor valor',
      icon: Package,
    },
    {
      id: 'bundle_lightning',
      title: 'Kit Relámpago',
      description:
        'Pensado para rachas rápidas: ×4 Pistas gratis, ×4 Doble XP y ×4 Bonos +50% pts.',
      price: 1800,
      savingsLabel: 'Ahorra 22%',
      icon: Zap,
    },
    {
      id: 'bundle_arcade',
      title: 'Pack Fiesta Arcade',
      description:
        'Arsenal todoterreno: ×6 Escudos, ×6 Bombas 50/50, ×6 Doble XP y ×6 Pistas gratis.',
      price: 3100,
      savingsLabel: 'Ahorra 32%',
      icon: Rocket,
    },
    {
      id: 'bundle_christmas',
      title: 'Pack Regalo Navidad',
      description:
        'Especial festivo: ×8 Pistas, ×8 Escudos, ×8 Bombas 50/50, ×8 Doble XP y ×8 +50% pts.',
      price: 2900,
      savingsLabel: 'Edición Navidad',
      icon: Gift,
    },
  ];

  const permanentPerks: Array<{
    id: ShopItemId;
    title: string;
    description: string;
    price: number;
    owned: boolean;
    icon: typeof Crown;
  }> = [
    {
      id: 'live_delta',
      title: 'Medidor ΔE en vivo (Mezcla Lab)',
      description:
        'Muestra el porcentaje exacto de similitud en tiempo real al mover los controles de Mezcla Lab.',
      price: 2400,
      owned: stats.liveDeltaUnlocked,
      icon: Activity,
    },
    {
      id: 'vip_frame',
      title: 'Marco VIP Dorado (+15% XP)',
      description:
        'Corona dorada en tu perfil de Google y +15% de XP pasiva permanente en todas las partidas.',
      price: 4500,
      owned: stats.vipUnlocked,
      icon: Crown,
    },
    {
      id: 'perk_golden_amulet',
      title: 'Amuleto Racha Dorada (×2.5)',
      description:
        'Mejora permanente: todas tus Rondas Doradas suben de ×2 a ×2.5 puntos.',
      price: 3200,
      owned: shopPerks.goldenAmulet,
      icon: Sparkles,
    },
    {
      id: 'perk_hue_radar',
      title: 'Radar de Matiz en Arena',
      description:
        'Muestra una referencia discreta de temperatura cromática (Cálido/Frío) en cada ronda sin gastar pista.',
      price: 2800,
      owned: shopPerks.hueRadar,
      icon: Compass,
    },
    {
      id: 'perk_blitz_plus',
      title: 'Seguro Contrareloj (+3s / +4s)',
      description:
        'Mejora Contrareloj 60s (+3s/acierto) y Relámpago 15s (+4s/acierto) automáticamente.',
      price: 2100,
      owned: shopPerks.blitzPlusOneSec,
      icon: Clock,
    },
    {
      id: 'perk_xp_magnet',
      title: 'Imán de XP (+50% XP)',
      description:
        'Mejora permanente: aumenta un +50% toda la XP que ganas en rondas y minijuegos.',
      price: 2400,
      owned: shopPerks.xpMagnet,
      icon: Flame,
    },
    {
      id: 'perk_second_chance',
      title: 'Vida Extra Inicial (+1 vida)',
      description:
        'Empieza automáticamente todas tus partidas de Supervivencia y Muerte Súbita con 1 vida extra.',
      price: 3500,
      owned: shopPerks.secondChancePerk,
      icon: Heart,
    },
    {
      id: 'perk_speed_demon',
      title: 'Bono Velocidad Pro (+50% reflejo)',
      description:
        'Mejora permanente: multiplica ×1.5 todos los bonos de reflejo rápido (< 2.5s y < 4.5s).',
      price: 2600,
      owned: shopPerks.speedDemonPerk,
      icon: Timer,
    },
  ];

  const canAffordAdmin = stats.pointsBalance >= ADMIN_PANEL_PRICE;
  const adminRemaining = Math.max(0, ADMIN_PANEL_PRICE - stats.pointsBalance);

  return (
    <main className="max-w-[1080px] mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
      {/* Header & Wallet Balance */}
      <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-[#C6DDD3]">
        <div>
          <p className="text-xs font-semibold text-[#B91C1C] mb-1">
            Edición Navidad · Mejoras, 6 cofres y 11 temas
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-[#0B3B2E]">
            Tienda
          </h1>
        </div>

        <div className="bg-white border border-[#E2E5EA] rounded-xl px-5 py-3 flex flex-wrap items-center gap-3 tabular-nums">
          <div>
            <p className="text-xs text-[#5A6270]">Tus puntos disponibles</p>
            <p className="text-xl font-bold text-[#121417]">
              {formatPts(stats.pointsBalance)} puntos
            </p>
          </div>
          {onOpenGiftModal && (
            <button
              type="button"
              onClick={() => onOpenGiftModal()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#B91C1C] hover:bg-[#991B1B] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              title="Envía puntos, pistas, combos o mejoras a un amigo"
            >
              <Gift className="w-3.5 h-3.5" />
              <span>
                Regalar a un amigo{friendCount > 0 ? ` (${friendCount})` : ''}
              </span>
            </button>
          )}
          <button
            type="button"
            onClick={onStartGame}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Ganar puntos</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Live Inventory Summary Strip */}
      <div className="bg-[#F5F6F8] border border-[#E2E5EA] rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-[#5A6270] tabular-nums">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span>
            Pistas: <strong className="text-[#121417]">{stats.freeHints}</strong>
          </span>
          <span>
            Escudos: <strong className="text-[#121417]">{stats.streakShields}</strong>
          </span>
          <span>
            Bombas 50/50: <strong className="text-[#121417]">{stats.eliminators}</strong>
          </span>
          <span>
            Doble XP: <strong className="text-[#121417]">{stats.xpBoostCharges}</strong>
          </span>
          <span>
            +50% pts: <strong className="text-[#121417]">{stats.pointBoostCharges}</strong>
          </span>
        </div>
        <span>
          Cajas abiertas: <strong className="text-[#121417]">{shopPerks.cratesOpened}</strong>
        </span>
      </div>

      {/* Top Row: Daily Free Gift + Redeem Code */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-5 bg-white border border-[#E2E5EA] rounded-xl p-6 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#059669]">
                <Gift className="w-4 h-4" />
                <span>Regalo diario de Tienda</span>
              </span>
              <span className="text-[#5A6270]">
                {dailyGiftAvailable ? 'Disponible hoy' : 'Reclamado hoy'}
              </span>
            </div>
            <h2 className="text-lg font-bold text-[#121417]">
              +250 pts y +1 Pista gratis
            </h2>
            <p className="text-xs text-[#4B5563] leading-relaxed">
              Vuelve cada día a la Tienda para reclamar tu suministro gratuito de
              puntos y pistas sin coste.
            </p>
          </div>
          <button
            type="button"
            disabled={!dailyGiftAvailable}
            onClick={onClaimDailyGift}
            className={`w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              dailyGiftAvailable
                ? 'bg-[#059669] hover:bg-[#047857] text-white cursor-pointer'
                : 'bg-[#F5F6F8] text-[#9AA0A6] cursor-default'
            }`}
          >
            {dailyGiftAvailable ? (
              <>
                <Gift className="w-3.5 h-3.5" />
                <span>Reclamar regalo diario</span>
              </>
            ) : (
              <>
                <Check className="w-3.5 h-3.5 text-[#059669]" />
                <span>Ya reclamado hoy · Vuelve mañana</span>
              </>
            )}
          </button>
        </section>

        <section className="lg:col-span-7 bg-white border border-[#E2E5EA] rounded-xl p-6 flex flex-col justify-between gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Ticket className="w-4 h-4 text-[#121417]" />
              <h2 className="text-base font-semibold text-[#121417]">
                Canjear código promocional
              </h2>
            </div>
            {stats.redeemedCodes.length > 0 && (
              <span className="text-xs text-[#5A6270] tabular-nums">
                Canjeados: {stats.redeemedCodes.length}
              </span>
            )}
          </div>

          <form
            onSubmit={(e) => void handleSubmitCode(e)}
            className="flex flex-col sm:flex-row gap-2.5"
          >
            <input
              type="text"
              maxLength={32}
              value={codeInput}
              onChange={(e) => {
                setCodeInput(e.target.value.toUpperCase());
                if (redeemFeedback) setRedeemFeedback(null);
              }}
              placeholder="Escribe tu código (ej. BIENVENIDO26)"
              aria-label="Código para canjear"
              className="flex-1 min-w-0 px-3.5 py-2.5 text-sm font-mono uppercase bg-[#F5F6F8] border border-[#E2E5EA] rounded-lg text-[#121417] placeholder:text-[#6B7280] focus:outline-none focus:border-[#121417]"
            />
            <button
              type="submit"
              disabled={redeemBusy || !codeInput.trim()}
              className="px-5 py-2.5 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
            >
              {redeemBusy ? 'Canjeando...' : 'Canjear código'}
            </button>
          </form>

          {redeemFeedback ? (
            <p
              className={`text-xs font-medium ${
                redeemFeedback.ok ? 'text-[#059669]' : 'text-[#DC2626]'
              }`}
            >
              {redeemFeedback.message}
            </p>
          ) : (
            <p className="text-xs text-[#5A6270]">
              Pide códigos especiales al administrador o créalos desde el Admin Panel.
            </p>
          )}
        </section>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: 'all', label: 'Todo el catálogo' },
            { id: 'consumables', label: 'Consumibles (5)' },
            { id: 'bundles', label: 'Cajas y Combos (9)' },
            { id: 'perks', label: 'Mejoras y Temas (15)' },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`px-4 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              tab === item.id
                ? 'bg-[#121417] text-white border-[#121417]'
                : 'bg-white text-[#5A6270] hover:text-[#121417] border-[#E2E5EA]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Featured Item: Admin Panel (9800 puntos) */}
      {(tab === 'all' || tab === 'perks') && (
        <section className="bg-white border border-[#E2E5EA] rounded-xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="flex items-center gap-2 text-xs font-medium text-[#5A6270]">
              <Sliders className="w-4 h-4 text-[#121417]" />
              <span>Acceso especial · Desbloqueo permanente</span>
            </div>
            <h2 className="text-2xl font-bold text-[#121417]">Admin Panel</h2>
            <p className="text-sm text-[#4B5563] leading-relaxed">
              Control total sobre croma.uy: modificadores Rivals, configuración de
              reglas, colores personalizados, anuncios globales y códigos.
            </p>
            <p className="font-mono text-sm font-semibold text-[#121417] tabular-nums pt-1">
              Precio: {formatPts(ADMIN_PANEL_PRICE)} puntos
            </p>
          </div>

          <div className="flex flex-col items-start md:items-end gap-2 shrink-0">
            {stats.adminUnlocked ? (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#059669] hover:bg-[#047857] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Desbloqueado · Abrir Admin Panel</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  disabled={!canAffordAdmin}
                  onClick={() => onBuyItem('admin_panel')}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  <Lock className="w-4 h-4" />
                  <span>Comprar por {formatPts(ADMIN_PANEL_PRICE)} puntos</span>
                </button>
                {!canAffordAdmin && (
                  <p className="text-xs text-[#5A6270] tabular-nums">
                    Te faltan {formatPts(adminRemaining)} puntos
                  </p>
                )}
              </>
            )}
            {onOpenGiftModal && (
              <button
                type="button"
                onClick={() => onOpenGiftModal('admin_panel')}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#B91C1C] bg-[#FEF2F2] hover:bg-[#FEE2E2] border border-[#FECACA] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Gift className="w-3.5 h-3.5" />
                <span>Regalar Admin Panel</span>
              </button>
            )}
          </div>
        </section>
      )}

      {/* Mystery Crates + Bundles */}
      {(tab === 'all' || tab === 'bundles') && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-[#121417]">
              Cajas sorpresa y combos
            </h2>
            {lastCrateReward && (
              <p className="text-xs font-semibold text-[#059669] bg-[#ECFDF5] border border-[#A7F3D0] px-3 py-1.5 rounded-lg">
                Premio reciente: {lastCrateReward}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            <div className="bg-[#121417] text-white rounded-xl p-6 flex flex-col justify-between gap-5">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-[#A1A7B3]">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#93C5FD]">
                    <Package className="w-4 h-4" />
                    <span>Caja Sorpresa Básica</span>
                  </span>
                  <span className="font-mono">600 pts</span>
                </div>
                <h3 className="text-xl font-bold">Caja Cromática</h3>
                <p className="text-xs text-[#D1D5DB] leading-relaxed">
                  Recompensa aleatoria inmediata: entre +400 y +1 800 pts, lotes
                  de pistas gratis, bombas 50/50 o escudos de racha.
                </p>
              </div>
              <button
                type="button"
                disabled={stats.pointsBalance < 600}
                onClick={() => onBuyItem('crate_basic')}
                className="w-full py-2.5 px-4 text-xs font-semibold bg-white text-[#121417] hover:bg-[#EAECEF] rounded-lg transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              >
                Abrir Caja Cromática (600 pts)
              </button>
            </div>

            <div className="bg-[#291F09] text-white border border-[#F59E0B]/40 rounded-xl p-6 flex flex-col justify-between gap-5">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-[#FDE68A]">
                  <span className="inline-flex items-center gap-1.5 font-semibold">
                    <Crown className="w-4 h-4 text-[#FBBC05]" />
                    <span>Caja Sorpresa Élite</span>
                  </span>
                  <span className="font-mono">2 200 pts</span>
                </div>
                <h3 className="text-xl font-bold">Cofre Dorado Élite</h3>
                <p className="text-xs text-[#FDE68A]/90 leading-relaxed">
                  Gran bote aleatorio: hasta +6 500 pts, cargas Doble XP / +50%
                  pts, escudos o desbloqueo directo de tema visual.
                </p>
              </div>
              <button
                type="button"
                disabled={stats.pointsBalance < 2200}
                onClick={() => onBuyItem('crate_elite')}
                className="w-full py-2.5 px-4 text-xs font-semibold bg-[#FBBC05] text-[#121417] hover:bg-[#F59E0B] rounded-lg transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              >
                Abrir Cofre Dorado (2 200 pts)
              </button>
            </div>

            <div className="bg-[#1B1330] text-white border border-[#A855F7]/50 rounded-xl p-6 flex flex-col justify-between gap-5">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-[#E9D5FF]">
                  <span className="inline-flex items-center gap-1.5 font-semibold">
                    <Sparkles className="w-4 h-4 text-[#C084FC]" />
                    <span>Caja Mítica</span>
                  </span>
                  <span className="font-mono">4 800 pts</span>
                </div>
                <h3 className="text-xl font-bold">Cofre Mítico Arcoíris</h3>
                <p className="text-xs text-[#E9D5FF]/90 leading-relaxed">
                  Premio legendario garantizado: +8 000 pts, pack de ×6 Escudos +
                  ×6 Bombas + ×6 Pistas, o un tema visual nuevo +1 500 pts.
                </p>
              </div>
              <button
                type="button"
                disabled={stats.pointsBalance < 4800}
                onClick={() => onBuyItem('crate_mythic')}
                className="w-full py-2.5 px-4 text-xs font-semibold bg-[#A855F7] text-white hover:bg-[#9333EA] rounded-lg transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              >
                Abrir Cofre Mítico (4 800 pts)
              </button>
            </div>

            <div className="bg-[#0F172A] text-white border border-[#38BDF8]/50 rounded-xl p-6 flex flex-col justify-between gap-5">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-[#BAE6FD]">
                  <span className="inline-flex items-center gap-1.5 font-semibold">
                    <Rocket className="w-4 h-4 text-[#38BDF8]" />
                    <span>Caja Cósmica</span>
                  </span>
                  <span className="font-mono">7 500 pts</span>
                </div>
                <h3 className="text-xl font-bold">Caja Cósmica Galaxia</h3>
                <p className="text-xs text-[#BAE6FD]/90 leading-relaxed">
                  Megapremio estelar: +15 000 pts, pack de ×10 de cada suministro
                  o tema visual exclusivo +4 500 pts extra.
                </p>
              </div>
              <button
                type="button"
                disabled={stats.pointsBalance < 7500}
                onClick={() => onBuyItem('crate_cosmic')}
                className="w-full py-2.5 px-4 text-xs font-semibold bg-[#38BDF8] text-[#0F172A] hover:bg-[#0EA5E9] rounded-lg transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              >
                Abrir Caja Cósmica (7 500 pts)
              </button>
            </div>

            <div className="md:col-span-2 lg:col-span-1 bg-[#4C0519] text-white border border-[#FB7185]/60 rounded-xl p-6 flex flex-col justify-between gap-5">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-[#FFE4E6]">
                  <span className="inline-flex items-center gap-1.5 font-semibold">
                    <Crown className="w-4 h-4 text-[#FBBF24]" />
                    <span>Caja Suprema Leyenda</span>
                  </span>
                  <span className="font-mono">12 000 pts</span>
                </div>
                <h3 className="text-xl font-bold">Cofre Leyenda Supremo</h3>
                <p className="text-xs text-[#FFE4E6]/90 leading-relaxed">
                  Botín máximo del estudio: gran bote de +25 000 pts, arsenal de ×20
                  suministros + 10 000 XP, o desbloqueo de tema exclusivo +9 000 pts.
                </p>
              </div>
              <button
                type="button"
                disabled={stats.pointsBalance < 12000}
                onClick={() => onBuyItem('crate_legendary')}
                className="w-full py-2.5 px-4 text-xs font-semibold bg-[#FBBF24] text-[#121417] hover:bg-[#F59E0B] rounded-lg transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              >
                Abrir Cofre Leyenda (12 000 pts)
              </button>
            </div>

            <div className="md:col-span-2 lg:col-span-1 bg-[#0B3B2E] text-white border-2 border-[#B91C1C]/70 rounded-xl overflow-hidden flex flex-col justify-between">
              <div className="h-1.5 w-full holiday-stripe" aria-hidden="true" />
              <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-[#A7F3D0]">
                    <span className="inline-flex items-center gap-1.5 font-semibold">
                      <Gift className="w-4 h-4 text-[#FBBF24]" />
                      <span>Cofre Navidad</span>
                    </span>
                    <span className="font-mono">4 500 pts</span>
                  </div>
                  <h3 className="text-xl font-bold">Cofre Especial Navidad</h3>
                  <p className="text-xs text-[#D1FAE5]/90 leading-relaxed">
                    Edición festiva: bote navideño de +10 000 pts, pack de ×12 de cada
                    suministro + 5 000 XP, o tema exclusivo + 5 000 pts extra.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={stats.pointsBalance < 4500}
                  onClick={() => onBuyItem('crate_christmas')}
                  className="w-full py-2.5 px-4 text-xs font-semibold bg-[#B91C1C] text-white hover:bg-[#991B1B] rounded-lg transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  Abrir Cofre Navidad (4 500 pts)
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {bundleItems.map((item) => {
              const Icon = item.icon;
              const canAfford = stats.pointsBalance >= item.price;
              return (
                <div
                  key={item.id}
                  className="bg-white border border-[#E2E5EA] rounded-xl p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-[#5A6270]">
                      <Icon className="w-4 h-4 text-[#121417]" />
                      <span className="font-semibold text-[#059669]">
                        {item.savingsLabel}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-[#121417]">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[#4B5563] leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-[#ECEEF2] flex items-center justify-between gap-2">
                    <span className="font-mono text-sm font-semibold text-[#121417] tabular-nums">
                      {formatPts(item.price)} pts
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {onOpenGiftModal && (
                        <button
                          type="button"
                          onClick={() => onOpenGiftModal(item.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-semibold text-[#B91C1C] bg-[#FEF2F2] hover:bg-[#FEE2E2] border border-[#FECACA] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          title={`Regalar ${item.title} a un amigo`}
                          aria-label={`Regalar ${item.title}`}
                        >
                          <Gift className="w-3.5 h-3.5" />
                          <span>Regalar</span>
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => onBuyItem(item.id)}
                        className="px-3.5 py-2 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                      >
                        Comprar
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Consumables */}
      {(tab === 'all' || tab === 'consumables') && (
        <section className="space-y-4">
          <h2 className="text-lg font-bold text-[#121417]">
            Suministros y potenciadores
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {consumableItems.map((item) => {
              const Icon = item.icon;
              const canAfford = stats.pointsBalance >= item.price;
              return (
                <div
                  key={item.id}
                  className="bg-white border border-[#E2E5EA] rounded-xl p-5 flex flex-col justify-between gap-5"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-xs text-[#5A6270]">
                      <Icon className="w-4 h-4 text-[#121417]" />
                      <span className="tabular-nums">{item.ownedLabel}</span>
                    </div>
                    <h3 className="text-base font-semibold text-[#121417]">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[#4B5563] leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                  <div className="pt-4 border-t border-[#ECEEF2] flex items-center justify-between gap-2">
                    <span className="font-mono text-sm font-semibold text-[#121417] tabular-nums">
                      {formatPts(item.price)} pts
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {onOpenGiftModal && (
                        <button
                          type="button"
                          onClick={() => onOpenGiftModal(item.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-semibold text-[#B91C1C] bg-[#FEF2F2] hover:bg-[#FEE2E2] border border-[#FECACA] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          title={`Regalar ${item.title} a un amigo`}
                          aria-label={`Regalar ${item.title}`}
                        >
                          <Gift className="w-3.5 h-3.5" />
                          <span>Regalar</span>
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => onBuyItem(item.id)}
                        className="px-3.5 py-2 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                      >
                        Comprar
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Permanent Perks & Arena Themes */}
      {(tab === 'all' || tab === 'perks') && (
        <>
          <section className="space-y-4">
            <h2 className="text-lg font-bold text-[#121417]">
              Mejoras permanentes de estudio
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {permanentPerks.map((item) => {
                const Icon = item.icon;
                const canAfford = stats.pointsBalance >= item.price;
                return (
                  <div
                    key={item.id}
                    className="bg-white border border-[#E2E5EA] rounded-xl p-5 flex flex-col justify-between gap-5"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between text-xs text-[#5A6270]">
                        <Icon className="w-4 h-4 text-[#121417]" />
                        <span>
                          {item.owned ? 'Desbloqueado' : 'Mejora permanente'}
                        </span>
                      </div>
                      <h3 className="text-base font-semibold text-[#121417]">
                        {item.title}
                      </h3>
                      <p className="text-sm text-[#4B5563] leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                    <div className="pt-4 border-t border-[#ECEEF2] flex items-center justify-between gap-2">
                      <span className="font-mono text-sm font-semibold text-[#121417] tabular-nums">
                        {formatPts(item.price)} pts
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {onOpenGiftModal &&
                          (item.id === 'live_delta' || item.id === 'vip_frame') && (
                            <button
                              type="button"
                              onClick={() => onOpenGiftModal(item.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-semibold text-[#B91C1C] bg-[#FEF2F2] hover:bg-[#FEE2E2] border border-[#FECACA] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                              title={`Regalar ${item.title} a un amigo`}
                              aria-label={`Regalar ${item.title}`}
                            >
                              <Gift className="w-3.5 h-3.5" />
                              <span>Regalar</span>
                            </button>
                          )}
                        {item.owned ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#059669]">
                            <Check className="w-3.5 h-3.5" />
                            <span>Activo</span>
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={!canAfford}
                            onClick={() => onBuyItem(item.id)}
                            className="px-3.5 py-2 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                          >
                            Comprar
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Palette className="w-4 h-4 text-[#121417]" />
                <h2 className="text-lg font-bold text-[#121417]">
                  Temas visuales de Arena
                </h2>
              </div>
              <span className="text-xs text-[#5A6270]">
                Cambia la atmósfera de la partida
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {ARENA_THEMES.map((theme) => {
                const isUnlocked = shopPerks.unlockedThemes.includes(theme.id);
                const isEquipped = shopPerks.activeTheme === theme.id;
                const canAfford = stats.pointsBalance >= theme.price;

                return (
                  <div
                    key={theme.id}
                    className={`bg-white border rounded-xl p-4 flex flex-col justify-between gap-4 ${
                      isEquipped ? 'border-[#121417] ring-1 ring-[#121417]' : 'border-[#E2E5EA]'
                    }`}
                  >
                    <div className="space-y-3">
                      <div
                        className="h-16 rounded-lg border border-black/10 p-3 flex items-center justify-between"
                        style={{ backgroundColor: theme.previewBg }}
                      >
                        <span
                          className="w-4 h-4 rounded-full"
                          style={{ backgroundColor: theme.previewAccent }}
                        />
                        <span
                          className="font-mono text-[11px] font-bold"
                          style={{
                            color:
                              theme.id === 'nocturne' ||
                              theme.id === 'cyber' ||
                              theme.id === 'aurora'
                                ? '#F9FAFB'
                                : '#121417',
                          }}
                        >
                          {theme.name}
                        </span>
                      </div>
                      <p className="text-xs text-[#4B5563] leading-relaxed">
                        {theme.description}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#ECEEF2] flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold text-[#121417] tabular-nums">
                        {theme.price === 0
                          ? 'Gratis'
                          : `${formatPts(theme.price)} pts`}
                      </span>
                      {isEquipped ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#059669]">
                          <Check className="w-3.5 h-3.5" />
                          <span>Equipado</span>
                        </span>
                      ) : isUnlocked ? (
                        <button
                          type="button"
                          onClick={() => onBuyOrEquipTheme(theme.id)}
                          className="px-3.5 py-1.5 text-xs font-semibold text-[#121417] bg-[#F5F6F8] hover:bg-[#EAECEF] rounded-lg transition-colors cursor-pointer"
                        >
                          Equipar
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={!canAfford}
                          onClick={() => onBuyOrEquipTheme(theme.id)}
                          className="px-3.5 py-1.5 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                        >
                          Desbloquear
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </>
      )}
    </main>
  );
}
