import {
  ChevronRight,
  Lock,
  ShieldCheck,
  Terminal,
  X,
} from 'lucide-react';
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import type {
  AdminModifiers,
  ArenaThemeId,
  ColorFormat,
  Difficulty,
  GameMode,
  MatchType,
  ScoreMultiplier,
} from '../types/game';
import { AMOUNT_SCALE_PRESETS } from '../utils/amount';
import { VERIFICATION_BADGE_STYLES } from '../utils/verification';

export type CommandTone = 'ok' | 'info' | 'error';

export interface CommandResult {
  ok: boolean;
  text: string;
  tone?: CommandTone;
  clearLogs?: boolean;
}

export interface CommandArgOption {
  value: string;
  label: string;
  hint?: string;
}

export type DynamicArgSource =
  | 'players'
  | 'bans'
  | 'warnings'
  | 'gifts'
  | 'codes'
  | 'adminUsers'
  | 'topEntries'
  | 'verifiedPlayers';

export interface CommandSpec {
  name: string;
  aliases?: string[];
  usage: string;
  description: string;
  adminOnly?: boolean;
  ownerOnly?: boolean;
  args?: CommandArgOption[][];
  dynamicFirstArg?: DynamicArgSource;
  argLabels?: string[];
}

export const BAN_REASON_OPTIONS: CommandArgOption[] = [
  { value: 'Spam', label: 'Spam', hint: 'Envío repetitivo o spam' },
  { value: 'Trampas', label: 'Trampas', hint: 'Uso de trampas o ventaja injusta' },
  { value: 'Insultos', label: 'Insultos', hint: 'Lenguaje ofensivo o faltas de respeto' },
  { value: 'Hacks', label: 'Hacks', hint: 'Modificación no autorizada' },
  { value: 'Abuso_de_errores', label: 'Abuso de errores', hint: 'Explotación de fallos del juego' },
  { value: 'Advertencia_ignorada', label: 'Advertencia ignorada', hint: 'Ignorar avisos previos' },
  { value: 'Comportamiento_inadecuado', label: 'Comportamiento inadecuado', hint: 'Conducta inapropiada' },
  { value: 'Otro', label: 'Otro', hint: 'Motivo general de moderación' },
];

export const BAN_DURATION_OPTIONS: CommandArgOption[] = [
  { value: '10s', label: '10s', hint: '10 segundos' },
  { value: '30s', label: '30s', hint: '30 segundos' },
  { value: '1m', label: '1m', hint: '1 minuto' },
  { value: '5m', label: '5m', hint: '5 minutos' },
  { value: '15m', label: '15m', hint: '15 minutos' },
  { value: '30m', label: '30m', hint: '30 minutos' },
  { value: '1h', label: '1h', hint: '1 hora' },
  { value: '2h', label: '2h', hint: '2 horas' },
  { value: '6h', label: '6h', hint: '6 horas' },
  { value: '12h', label: '12h', hint: '12 horas' },
  { value: '24h', label: '24h', hint: '24 horas (1 día)' },
  { value: '3d', label: '3d', hint: '3 días' },
  { value: '7d', label: '7d', hint: '7 días' },
  { value: '30d', label: '30d', hint: '30 días' },
  { value: 'perm', label: 'perm', hint: 'Permanente' },
];

export const WARNING_REASON_OPTIONS: CommandArgOption[] = [
  { value: 'Cuida_tu_lenguaje', label: 'Cuida tu lenguaje', hint: 'Aviso por lenguaje inapropiado' },
  { value: 'No_hagas_spam', label: 'No hagas spam', hint: 'Aviso por spam' },
  { value: 'Juego_limpio', label: 'Juego limpio', hint: 'Aviso por conducta antideportiva' },
  { value: 'Ultimo_aviso', label: 'Último aviso', hint: 'Último aviso antes de AddBan' },
  { value: 'Reglas_del_juego', label: 'Reglas del juego', hint: 'Recordatorio de normas' },
];

export const GIFT_POINTS_OPTIONS: CommandArgOption[] = [
  { value: '250', label: '250', hint: '250 pts' },
  { value: '500', label: '500', hint: '500 pts' },
  { value: '1000', label: '1000', hint: '1 000 pts' },
  { value: '2500', label: '2500', hint: '2 500 pts' },
  { value: '5000', label: '5000', hint: '5 000 pts' },
  { value: '10000', label: '10000', hint: '10 000 pts' },
  { value: '25000', label: '25000', hint: '25 000 pts' },
];

export const GIFT_MESSAGE_OPTIONS: CommandArgOption[] = [
  { value: 'Feliz_Navidad', label: 'Feliz Navidad', hint: 'Saludo festivo de regalo' },
  { value: 'Buen_trabajo', label: 'Buen trabajo', hint: 'Recompensa por jugar bien' },
  { value: 'Premio_especial', label: 'Premio especial', hint: 'Caja sorpresa del propietario' },
];

export const VERIFICATION_STYLE_OPTIONS: CommandArgOption[] =
  VERIFICATION_BADGE_STYLES.map((style) => ({
    value: style.id,
    label: style.label,
    hint: style.description,
  }));

export const VERIFICATION_LABEL_OPTIONS: CommandArgOption[] = [
  { value: 'Verificado', label: 'Verificado', hint: 'Etiqueta clásica' },
  { value: 'Navidad_Oficial', label: 'Navidad Oficial', hint: 'Etiqueta festiva' },
  { value: 'Creador', label: 'Creador', hint: 'Creador oficial' },
  { value: 'Campeón_Navidad', label: 'Campeón Navidad', hint: 'Ganador de temporada' },
  { value: 'Croma_Pro', label: 'Croma Pro', hint: 'Jugador experto' },
  { value: 'VIP_Oficial', label: 'VIP Oficial', hint: 'Miembro destacado' },
  { value: 'Oficial_Owner', label: 'Oficial Owner', hint: 'Propietario del juego' },
  { value: 'Staff', label: 'Staff', hint: 'Equipo de moderación' },
];

export const MODE_OPTIONS: CommandArgOption[] = [
  { value: 'classic', label: 'classic', hint: 'Clásico' },
  { value: 'reverse', label: 'reverse', hint: 'Inverso (muestra color)' },
  { value: 'mixer', label: 'mixer', hint: 'Mezclador RGB' },
  { value: 'harmony', label: 'harmony', hint: 'Armonía cromática' },
  { value: 'memory', label: 'memory', hint: 'Memoria visual' },
  { value: 'contrast', label: 'contrast', hint: 'Contraste WCAG' },
  { value: 'gradient', label: 'gradient', hint: 'Degradado oculto' },
  { value: 'temperature', label: 'temperature', hint: 'Frío vs Cálido' },
  { value: 'sequence', label: 'sequence', hint: 'Secuencia de pasos' },
  { value: 'inverse', label: 'inverse', hint: 'Complementario exacto' },
];

export const MATCH_TYPE_OPTIONS: CommandArgOption[] = [
  { value: 'rounds10', label: 'rounds10', hint: '10 rondas' },
  { value: 'survival', label: 'survival', hint: 'Supervivencia' },
  { value: 'blitz', label: 'blitz', hint: 'Blitz 60s' },
  { value: 'sudden', label: 'sudden', hint: 'Muerte súbita' },
  { value: 'marathon', label: 'marathon', hint: 'Maratón 20 rondas' },
  { value: 'lightning', label: 'lightning', hint: 'Relámpago 30s' },
  { value: 'endless', label: 'endless', hint: 'Sin fin' },
];

export const DIFFICULTY_OPTIONS: CommandArgOption[] = [
  { value: 'easy', label: 'easy', hint: 'Fácil' },
  { value: 'normal', label: 'normal', hint: 'Normal' },
  { value: 'expert', label: 'expert', hint: 'Experto' },
];

export const FORMAT_OPTIONS: CommandArgOption[] = [
  { value: 'hex', label: 'hex', hint: '#RRGGBB' },
  { value: 'rgb', label: 'rgb', hint: 'rgb(r, g, b)' },
  { value: 'hsl', label: 'hsl', hint: 'hsl(h, s%, l%)' },
  { value: 'mixed', label: 'mixed', hint: 'Mixto aleatorio' },
];

export const THEME_OPTIONS: CommandArgOption[] = [
  { value: 'christmas', label: 'christmas', hint: 'Edición Navidad' },
  { value: 'studio', label: 'studio', hint: 'Estudio claro' },
  { value: 'nocturne', label: 'nocturne', hint: 'Nocturno' },
  { value: 'gold', label: 'gold', hint: 'Oro clásico' },
  { value: 'prism', label: 'prism', hint: 'Prisma' },
  { value: 'emerald', label: 'emerald', hint: 'Esmeralda' },
  { value: 'sunset', label: 'sunset', hint: 'Atardecer' },
  { value: 'cyber', label: 'cyber', hint: 'Cyber Neón' },
  { value: 'crimson', label: 'crimson', hint: 'Carmesí' },
  { value: 'aurora', label: 'aurora', hint: 'Aurora Polar' },
  { value: 'gingerbread', label: 'gingerbread', hint: 'Casa de Jengibre' },
];

export const TOGGLE_OPTIONS: CommandArgOption[] = [
  { value: 'on', label: 'on', hint: 'Activar' },
  { value: 'off', label: 'off', hint: 'Desactivar' },
  { value: 'toggle', label: 'toggle', hint: 'Alternar' },
];

export const GIVE_ITEM_OPTIONS: CommandArgOption[] = [
  { value: 'hints', label: 'hints', hint: 'Pistas gratis' },
  { value: 'shields', label: 'shields', hint: 'Escudos de racha' },
  { value: 'bombs', label: 'bombs', hint: 'Eliminadores 50/50' },
  { value: 'xpboost', label: 'xpboost', hint: 'Potenciador XP ×2' },
  { value: 'ptsboost', label: 'ptsboost', hint: 'Potenciador Pts ×2' },
  { value: 'all', label: 'all', hint: 'Todos los ítems' },
];

export const GIVE_AMOUNT_OPTIONS: CommandArgOption[] = [
  { value: '1', label: '1' },
  { value: '5', label: '5' },
  { value: '10', label: '10' },
  { value: '25', label: '25' },
  { value: '50', label: '50' },
  { value: '100', label: '100' },
];

export const MULTIPLIER_OPTIONS: CommandArgOption[] = (
  [1, 2, 5, 10, 25, 50, 100] as ScoreMultiplier[]
).map((n) => ({
  value: String(n),
  label: String(n),
  hint: `Multiplicador ×${n}`,
}));

export const RIVAL_MODIFIER_KEYS: Exclude<
  keyof AdminModifiers,
  'scoreMultiplier'
>[] = [
  'infiniteAmmo',
  'godMode',
  'espTargetHighlight',
  'infiniteXp',
  'freezeTimer',
  'alwaysShowMemory',
  'goldenFever',
  'doubleStreakBonus',
  'twoChoicesOnly',
  'autoMagnetBonus',
  'autoHintFree',
  'tripleStreakStep',
  'feverAlwaysOn',
  'autoDoubleBet',
  'xrayDeltaMeter',
  'instantSpeedBonus',
  'autoEliminateHalf',
  'jackpotRounds',
  'autoShieldFree',
  'unlimitedSkips',
  'mixerEasyTolerance',
  'megaJackpot',
  'zeroPenalty',
  'ultraXp10',
];

export const RIVAL_MODIFIER_OPTIONS: CommandArgOption[] = [
  { value: 'all', label: 'all', hint: 'Activar todos los mods' },
  { value: 'reset', label: 'reset', hint: 'Desactivar todos los mods' },
  ...RIVAL_MODIFIER_KEYS.map((key) => ({
    value: key,
    label: key,
    hint: 'Alternar modificador',
  })),
];

export const NUMERIC_PRESET_OPTIONS: CommandArgOption[] =
  AMOUNT_SCALE_PRESETS.map((p) => ({
    value: p.token,
    label: p.label,
    hint: p.hint,
  }));

export const LEVEL_PRESET_OPTIONS: CommandArgOption[] = [
  { value: '1', label: '1' },
  { value: '5', label: '5' },
  { value: '10', label: '10' },
  { value: '25', label: '25' },
  { value: '100', label: '100' },
  { value: '1000', label: '1k' },
];

export const TIME_PRESET_OPTIONS: CommandArgOption[] = [
  { value: '10', label: '10', hint: '+10s' },
  { value: '30', label: '30', hint: '+30s' },
  { value: '60', label: '60', hint: '+60s' },
  { value: '120', label: '120', hint: '+120s' },
];

export const COMMAND_SPECS: CommandSpec[] = [
  // Public commands
  {
    name: 'help',
    aliases: ['?'],
    usage: '/help [comando]',
    description: 'Muestra la lista de comandos o ayuda específica',
  },
  {
    name: 'play',
    aliases: ['start', 'jugar'],
    usage: '/play [modo]',
    description: 'Inicia una nueva partida (opcional: modo)',
    args: [MODE_OPTIONS],
  },
  {
    name: 'mode',
    aliases: ['modo'],
    usage: '/mode <modo>',
    description: 'Cambia el modo de juego activo',
    args: [MODE_OPTIONS],
  },
  {
    name: 'match',
    aliases: ['partida'],
    usage: '/match <formato>',
    description: 'Cambia el formato de partida',
    args: [MATCH_TYPE_OPTIONS],
  },
  {
    name: 'difficulty',
    aliases: ['diff', 'dificultad'],
    usage: '/difficulty <nivel>',
    description: 'Cambia la dificultad (easy, normal, expert)',
    args: [DIFFICULTY_OPTIONS],
  },
  {
    name: 'format',
    aliases: ['fmt', 'formato'],
    usage: '/format <tipo>',
    description: 'Cambia el formato del código de color',
    args: [FORMAT_OPTIONS],
  },
  {
    name: 'random',
    aliases: ['rng'],
    usage: '/random',
    description: 'Inicia una partida completamente aleatoria',
  },
  {
    name: 'shop',
    aliases: ['tienda'],
    usage: '/shop',
    description: 'Abre la Tienda Navideña',
  },
  {
    name: 'minigames',
    aliases: ['mg', 'minijuegos'],
    usage: '/minigames',
    description: 'Abre la zona de 21 minijuegos',
  },
  {
    name: 'stats',
    aliases: ['logros', 'archivo'],
    usage: '/stats',
    description: 'Abre estadísticas, logros y archivo cromático',
  },
  {
    name: 'top',
    aliases: ['ranking', 'tabla', 'leaderboard'],
    usage: '/top',
    description: 'Abre la Tabla de Top y clasificación',
  },
  {
    name: 'rules',
    aliases: ['reglas'],
    usage: '/rules',
    description: 'Abre las reglas y guía de formatos',
  },
  {
    name: 'intro',
    usage: '/intro',
    description: 'Vuelve a la portada e intro navideña',
  },
  {
    name: 'home',
    aliases: ['menu'],
    usage: '/home',
    description: 'Vuelve al menú principal',
  },
  {
    name: 'theme',
    aliases: ['tema'],
    usage: '/theme <tema>',
    description: 'Equipa un tema visual de la arena',
    args: [THEME_OPTIONS],
  },
  {
    name: 'snow',
    aliases: ['nieve'],
    usage: '/snow <on|off|toggle>',
    description: 'Activa o desactiva la nieve navideña',
    args: [TOGGLE_OPTIONS],
  },
  {
    name: 'sound',
    aliases: ['sonido', 'audio'],
    usage: '/sound <on|off|toggle>',
    description: 'Activa o desactiva los efectos de sonido',
    args: [TOGGLE_OPTIONS],
  },
  {
    name: 'clear',
    aliases: ['cls'],
    usage: '/clear',
    description: 'Limpia el historial de mensajes del chat',
  },

  // Admin commands
  {
    name: 'admin',
    aliases: ['panel'],
    usage: '/admin',
    description: 'Abre o cierra el Admin Panel',
    adminOnly: true,
  },
  {
    name: 'players',
    aliases: ['jugadores'],
    usage: '/players',
    description: 'Abre la lista de jugadores registrados',
    adminOnly: true,
  },
  {
    name: 'win',
    usage: '/win',
    description: 'Gana la ronda actual al instante',
    adminOnly: true,
  },
  {
    name: 'winmatch',
    usage: '/winmatch',
    description: 'Gana toda la partida actual al instante',
    adminOnly: true,
  },
  {
    name: 'skip',
    usage: '/skip',
    description: 'Salta la ronda actual',
    adminOnly: true,
  },
  {
    name: 'addpuntos',
    aliases: ['addpunts', 'points', 'pts', 'puntos'],
    usage: '/addpuntos <cantidad>',
    description: 'Suma cualquier cantidad de puntos (1, 10, 100, 1k, 10k, 100k, 1M, 10M, 100M, 1B, 1T, inf)',
    adminOnly: true,
    args: [NUMERIC_PRESET_OPTIONS],
    argLabels: ['Cantidad de puntos (escribe cualquier número o elige)'],
  },
  {
    name: 'setpoints',
    aliases: ['setpts', 'fijarpuntos'],
    usage: '/setpoints <cantidad>',
    description: 'Fija tu balance exacto (acepta k, M, B, T, Qa, inf)',
    adminOnly: true,
    args: [NUMERIC_PRESET_OPTIONS],
    argLabels: ['Saldo exacto (escribe cualquier número o elige)'],
  },
  {
    name: 'xp',
    usage: '/xp <cantidad>',
    description: 'Suma XP a tu cuenta (acepta k, M, B, T, inf)',
    adminOnly: true,
    args: [NUMERIC_PRESET_OPTIONS],
  },
  {
    name: 'level',
    aliases: ['lvl', 'nivel'],
    usage: '/level <cantidad>',
    description: 'Suma niveles a tu cuenta',
    adminOnly: true,
    args: [LEVEL_PRESET_OPTIONS],
  },
  {
    name: 'addracha',
    aliases: ['streak', 'racha'],
    usage: '/addracha <cantidad>',
    description: 'Suma cualquier racha (1, 10, 100, 1k, 10k, 100k, 1M, 10M, 100M, 1B, 1T, inf)',
    adminOnly: true,
    args: [NUMERIC_PRESET_OPTIONS],
    argLabels: ['Cantidad de racha (escribe cualquier número o elige)'],
  },
  {
    name: 'life',
    aliases: ['vida'],
    usage: '/life',
    description: 'Añade +1 vida en la partida actual',
    adminOnly: true,
  },
  {
    name: 'time',
    aliases: ['tiempo'],
    usage: '/time <segundos>',
    description: 'Añade segundos en Blitz o Relámpago',
    adminOnly: true,
    args: [TIME_PRESET_OPTIONS],
  },
  {
    name: 'give',
    aliases: ['dar'],
    usage: '/give <item> [cantidad]',
    description: 'Otorga pistas, escudos, bombas o potenciadores',
    adminOnly: true,
    args: [GIVE_ITEM_OPTIONS, GIVE_AMOUNT_OPTIONS],
  },
  {
    name: 'unlockall',
    usage: '/unlockall',
    description: 'Desbloquea VIP, LiveDelta, perks, temas y +25 000 pts',
    adminOnly: true,
  },
  {
    name: 'rivals',
    aliases: ['mod', 'mods'],
    usage: '/rivals <mod|all|reset>',
    description: 'Alterna modificadores del Admin Panel',
    adminOnly: true,
    args: [RIVAL_MODIFIER_OPTIONS],
  },
  {
    name: 'multiplier',
    aliases: ['mult'],
    usage: '/multiplier <1|2|5|10|25|50|100>',
    description: 'Cambia el multiplicador de puntuación',
    adminOnly: true,
    args: [MULTIPLIER_OPTIONS],
  },
  {
    name: 'announce',
    aliases: ['aviso', 'say'],
    usage: '/announce <texto>',
    description: 'Publica un anuncio global navideño',
    adminOnly: true,
  },
  {
    name: 'announceclear',
    usage: '/announceclear',
    description: 'Oculta y limpia el anuncio global',
    adminOnly: true,
  },
  {
    name: 'resetdaily',
    usage: '/resetdaily',
    description: 'Reinicia regalo diario, ruleta, rasca y misiones',
    adminOnly: true,
  },
  {
    name: 'save',
    aliases: ['guardar'],
    usage: '/save',
    description: 'Guarda todos los ajustes y progreso',
    adminOnly: true,
  },

  // Admin Panel config & extra utility commands
  {
    name: 'rounds',
    aliases: ['rondas'],
    usage: '/rounds <1-50>',
    description: 'Cambia la cantidad de rondas por partida',
    adminOnly: true,
    args: [
      [
        { value: '5', label: '5' },
        { value: '10', label: '10' },
        { value: '15', label: '15' },
        { value: '20', label: '20' },
        { value: '30', label: '30' },
      ],
    ],
  },
  {
    name: 'lives',
    aliases: ['vidas'],
    usage: '/lives <1-20>',
    description: 'Cambia las vidas iniciales en Supervivencia',
    adminOnly: true,
    args: [
      [
        { value: '1', label: '1' },
        { value: '3', label: '3' },
        { value: '5', label: '5' },
        { value: '10', label: '10' },
        { value: '20', label: '20' },
      ],
    ],
  },
  {
    name: 'basepoints',
    aliases: ['ptsbase'],
    usage: '/basepoints <cantidad>',
    description: 'Cambia los puntos base por ronda',
    adminOnly: true,
    args: [
      [
        { value: '100', label: '100' },
        { value: '250', label: '250' },
        { value: '500', label: '500' },
        { value: '1000', label: '1000' },
      ],
    ],
  },
  {
    name: 'hintpenalty',
    aliases: ['penalizacionpista'],
    usage: '/hintpenalty <cantidad>',
    description: 'Cambia la penalización por usar pista',
    adminOnly: true,
    args: [
      [
        { value: '0', label: '0', hint: 'Pistas sin costo' },
        { value: '25', label: '25' },
        { value: '50', label: '50' },
        { value: '100', label: '100' },
      ],
    ],
  },
  {
    name: 'revealcode',
    aliases: ['revelar'],
    usage: '/revealcode <on|off|toggle>',
    description: 'Muestra u oculta el código correcto durante el juego',
    adminOnly: true,
    args: [TOGGLE_OPTIONS],
  },
  {
    name: 'resetconfig',
    aliases: ['reiniciarconfig'],
    usage: '/resetconfig',
    description: 'Restaura los ajustes por defecto del Admin Panel',
    adminOnly: true,
  },
  {
    name: 'unlockshop',
    usage: '/unlockshop',
    description: 'Desbloquea todos los perks y temas de la Tienda',
    adminOnly: true,
  },
  {
    name: 'archive',
    aliases: ['colores'],
    usage: '/archive <cantidad>',
    description: 'Añade colores descubiertos aleatorios al archivo',
    adminOnly: true,
    args: [
      [
        { value: '5', label: '5' },
        { value: '10', label: '10' },
        { value: '25', label: '25' },
        { value: '50', label: '50' },
      ],
    ],
  },
  {
    name: 'color',
    aliases: ['objetivo', 'setcolor'],
    usage: '/color <#HEX> [nombre]',
    description: 'Inyecta un color objetivo en la ronda actual',
    adminOnly: true,
    args: [
      [
        { value: '#B91C1C', label: '#B91C1C', hint: 'Rojo Acebo' },
        { value: '#0F5132', label: '#0F5132', hint: 'Verde Pino' },
        { value: '#FBBF24', label: '#FBBF24', hint: 'Oro Estrella' },
        { value: '#4285F4', label: '#4285F4', hint: 'Azul Google' },
        { value: '#EA4335', label: '#EA4335', hint: 'Rojo Google' },
        { value: '#34A853', label: '#34A853', hint: 'Verde Google' },
      ],
    ],
  },

  // Redeem codes (Admin Panel)
  {
    name: 'addcode',
    aliases: ['crearcodigo', 'codigo'],
    usage: '/addcode <CODIGO> [puntos] [usos]',
    description: 'Crea un código canjeable para la Tienda',
    adminOnly: true,
  },
  {
    name: 'togglecode',
    aliases: ['activarcodigo'],
    usage: '/togglecode <CODIGO>',
    description: 'Activa o desactiva un código canjeable',
    adminOnly: true,
    dynamicFirstArg: 'codes',
  },
  {
    name: 'delcode',
    aliases: ['borrarcodigo'],
    usage: '/delcode <CODIGO>',
    description: 'Elimina un código canjeable',
    adminOnly: true,
    dynamicFirstArg: 'codes',
  },
  {
    name: 'codes',
    aliases: ['codigos'],
    usage: '/codes',
    description: 'Muestra la lista de códigos canjeables',
    adminOnly: true,
  },

  // Owner / Moderation commands (AddBan, Advertencias, AddGift, Admins)
  {
    name: 'addban',
    aliases: ['ban', 'banear'],
    usage: '/addban <jugador> <razón> <duración>',
    description: 'Bloquea a un jugador eligiendo razón y duración (s/m/h/d)',
    adminOnly: true,
    ownerOnly: true,
    dynamicFirstArg: 'players',
    args: [BAN_REASON_OPTIONS, BAN_DURATION_OPTIONS],
    argLabels: [
      'Paso 1 · Lista de jugadores',
      'Paso 2 · Razón del bloqueo',
      'Paso 3 · Duración (segundos / minutos / horas / días)',
    ],
  },
  {
    name: 'unban',
    aliases: ['quitarban', 'desbanear'],
    usage: '/unban <correo|uid|banId>',
    description: 'Desactiva el AddBan de un jugador',
    adminOnly: true,
    ownerOnly: true,
    dynamicFirstArg: 'bans',
    argLabels: ['Lista de bloqueados (AddBan)'],
  },
  {
    name: 'delban',
    aliases: ['borrarban'],
    usage: '/delban <correo|uid|banId>',
    description: 'Elimina un registro de AddBan',
    adminOnly: true,
    ownerOnly: true,
    dynamicFirstArg: 'bans',
    argLabels: ['Lista de bloqueados (AddBan)'],
  },
  {
    name: 'bans',
    aliases: ['listbans'],
    usage: '/bans',
    description: 'Lista los jugadores con AddBan',
    adminOnly: true,
    ownerOnly: true,
  },
  {
    name: 'añadiradvertencia',
    aliases: ['anadiradvertencia', 'advertencia', 'addwarn', 'warn', 'avisar'],
    usage: '/añadiradvertencia <jugador> <mensaje>',
    description: 'Envía una advertencia oficial a un jugador',
    adminOnly: true,
    ownerOnly: true,
    dynamicFirstArg: 'players',
    args: [WARNING_REASON_OPTIONS],
    argLabels: ['Paso 1 · Lista de jugadores', 'Paso 2 · Mensaje de advertencia'],
  },
  {
    name: 'unwarn',
    aliases: ['quitaradvertencia', 'desadvertir'],
    usage: '/unwarn <correo|uid|warnId>',
    description: 'Desactiva la advertencia de un jugador',
    adminOnly: true,
    ownerOnly: true,
    dynamicFirstArg: 'warnings',
    argLabels: ['Lista de advertencias'],
  },
  {
    name: 'delwarn',
    aliases: ['borraradvertencia'],
    usage: '/delwarn <correo|uid|warnId>',
    description: 'Elimina una advertencia guardada',
    adminOnly: true,
    ownerOnly: true,
    dynamicFirstArg: 'warnings',
    argLabels: ['Lista de advertencias'],
  },
  {
    name: 'warnings',
    aliases: ['advertencias', 'warns'],
    usage: '/warnings',
    description: 'Lista las advertencias registradas',
    adminOnly: true,
    ownerOnly: true,
  },
  {
    name: 'addgift',
    aliases: ['regalar', 'gift', 'añadirregalo', 'enviaregalo'],
    usage: '/addgift <jugador> <puntos> [mensaje]',
    description: 'Envía una caja de regalo a un jugador (AddGift)',
    adminOnly: true,
    ownerOnly: true,
    dynamicFirstArg: 'players',
    args: [GIFT_POINTS_OPTIONS, GIFT_MESSAGE_OPTIONS],
    argLabels: [
      'Paso 1 · Lista de jugadores',
      'Paso 2 · Cantidad de puntos',
      'Paso 3 · Mensaje del regalo',
    ],
  },
  {
    name: 'delgift',
    aliases: ['borraregalo'],
    usage: '/delgift <correo|uid|giftBoxId>',
    description: 'Elimina un regalo enviado',
    adminOnly: true,
    ownerOnly: true,
    dynamicFirstArg: 'gifts',
  },
  {
    name: 'gifts',
    aliases: ['regalos'],
    usage: '/gifts',
    description: 'Lista los regalos enviados (AddGift)',
    adminOnly: true,
    ownerOnly: true,
  },
  {
    name: 'addadmin',
    aliases: ['daradmin'],
    usage: '/addadmin <correo>',
    description: 'Añade un correo a la lista de administradores',
    adminOnly: true,
    ownerOnly: true,
    dynamicFirstArg: 'players',
  },
  {
    name: 'removeadmin',
    aliases: ['quitaradmin'],
    usage: '/removeadmin <correo>',
    description: 'Quita un correo de la lista de administradores',
    adminOnly: true,
    ownerOnly: true,
    dynamicFirstArg: 'adminUsers',
    argLabels: ['Lista de administradores'],
  },
  {
    name: 'addadminpanel',
    aliases: ['añadiradminpanel', 'anadiradminpanel', 'darpanel', 'grantadminpanel'],
    usage: '/addadminpanel <jugador> [mensaje]',
    description: 'Da acceso al Admin Panel a un jugador (regalo + rol)',
    adminOnly: true,
    ownerOnly: true,
    dynamicFirstArg: 'players',
    args: [
      [
        { value: 'Acceso_Admin_Panel', label: 'Acceso Admin Panel', hint: 'Mensaje de bienvenida' },
        { value: 'Feliz_Navidad_Admin', label: 'Feliz Navidad Admin', hint: 'Regalo navideño' },
      ],
    ],
    argLabels: ['Paso 1 · Lista de jugadores', 'Paso 2 · Mensaje de activación'],
  },
  {
    name: 'addtop',
    aliases: ['añadirtop', 'anadirtop', 'settop'],
    usage: '/addtop <jugador|nombre> <puntos> [nota]',
    description: 'Agrega un jugador o marca oficial a la Tabla de Top',
    adminOnly: true,
    ownerOnly: true,
    dynamicFirstArg: 'players',
    args: [
      [
        { value: '1000', label: '1000', hint: '1 000 pts' },
        { value: '2500', label: '2500', hint: '2 500 pts' },
        { value: '5000', label: '5000', hint: '5 000 pts' },
        { value: '10000', label: '10000', hint: '10 000 pts' },
        { value: '25000', label: '25000', hint: '25 000 pts' },
        { value: '50000', label: '50000', hint: '50 000 pts' },
        { value: '100000', label: '100000', hint: '100 000 pts' },
      ],
      [
        { value: 'Campeon_Navidad', label: 'Campeón Navidad', hint: 'Nota del podio' },
        { value: 'Top_Oficial', label: 'Top Oficial', hint: 'Marca destacada' },
        { value: 'Leyenda_Croma', label: 'Leyenda Croma', hint: 'Mejor marca' },
      ],
    ],
    argLabels: [
      'Paso 1 · Jugador o nombre',
      'Paso 2 · Puntuación para el Top',
      'Paso 3 · Nota o título',
    ],
  },
  {
    name: 'removetop',
    aliases: ['deltop', 'quitartop'],
    usage: '/removetop <nombre>',
    description: 'Quita un registro manual de la Tabla de Top',
    adminOnly: true,
    ownerOnly: true,
    dynamicFirstArg: 'topEntries',
    argLabels: ['Registros del Top oficial'],
  },
  {
    name: 'cleartop',
    usage: '/cleartop',
    description: 'Limpia todos los registros manuales de la Tabla de Top',
    adminOnly: true,
    ownerOnly: true,
  },
  {
    name: 'giveverification',
    aliases: [
      'giveverication',
      'verify',
      'verificar',
      'addverify',
      'insignia',
      'badge',
    ],
    usage: '/giveverification <jugador> [estilo] [etiqueta]',
    description: 'Otorga una insignia de verificación personalizada a un jugador',
    adminOnly: true,
    dynamicFirstArg: 'players',
    args: [VERIFICATION_STYLE_OPTIONS, VERIFICATION_LABEL_OPTIONS],
    argLabels: [
      'Paso 1 · Lista de jugadores (o escribe yo / UID / correo)',
      'Paso 2 · Estilo de insignia personalizada',
      'Paso 3 · Etiqueta personalizada (opcional)',
    ],
  },
  {
    name: 'removeverification',
    aliases: [
      'unverify',
      'quitarverificacion',
      'delverify',
      'removeverication',
    ],
    usage: '/removeverification <jugador>',
    description: 'Quita la insignia de verificación de un jugador',
    adminOnly: true,
    dynamicFirstArg: 'verifiedPlayers',
    argLabels: ['Jugadores verificados actualmente'],
  },
  {
    name: 'owner',
    aliases: ['owners', 'ownerhelp'],
    usage: '/owner',
    description: 'Muestra todos los comandos exclusivos de Owner',
    adminOnly: true,
    ownerOnly: true,
  },
];

export const ALL_VALID_MODES = MODE_OPTIONS.map((o) => o.value as GameMode);
export const ALL_VALID_MATCH_TYPES = MATCH_TYPE_OPTIONS.map(
  (o) => o.value as MatchType
);
export const ALL_VALID_DIFFICULTIES = DIFFICULTY_OPTIONS.map(
  (o) => o.value as Difficulty
);
export const ALL_VALID_FORMATS = FORMAT_OPTIONS.map(
  (o) => o.value as ColorFormat
);
export const ALL_VALID_THEMES = THEME_OPTIONS.map(
  (o) => o.value as ArenaThemeId
);

interface SuggestionItem {
  key: string;
  insertText: string;
  displayLabel: string;
  description: string;
  adminOnly?: boolean;
  ownerOnly?: boolean;
  hasTrailingSpace: boolean;
  keepOpenAfterComplete: boolean;
}

interface ChatLogLine {
  id: number;
  text: string;
  tone: CommandTone;
  createdAt: number;
}

interface CommandBarProps {
  isAdmin: boolean;
  isOwner?: boolean;
  disabled?: boolean;
  playerSuggestions?: CommandArgOption[];
  banSuggestions?: CommandArgOption[];
  warningSuggestions?: CommandArgOption[];
  giftSuggestions?: CommandArgOption[];
  codeSuggestions?: CommandArgOption[];
  adminUserSuggestions?: CommandArgOption[];
  topSuggestions?: CommandArgOption[];
  verifiedSuggestions?: CommandArgOption[];
  playersLoading?: boolean;
  onOpenBar?: () => void;
  onExecuteCommand: (raw: string) => CommandResult | Promise<CommandResult>;
}

const LOG_VISIBLE_MS = 9000;
const MAX_LOGS = 18;
const MAX_HISTORY = 30;

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (target.isContentEditable) return true;
  return Boolean(target.closest('[contenteditable="true"]'));
}

export function CommandBar({
  isAdmin,
  isOwner = false,
  disabled = false,
  playerSuggestions = [],
  banSuggestions = [],
  warningSuggestions = [],
  giftSuggestions = [],
  codeSuggestions = [],
  adminUserSuggestions = [],
  topSuggestions = [],
  verifiedSuggestions = [],
  playersLoading = false,
  onOpenBar,
  onExecuteCommand,
}: CommandBarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isRendered, setIsRendered] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [openSeq, setOpenSeq] = useState(0);
  const [input, setInput] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [history, setHistory] = useState<string[]>([]);
  const [historyCursor, setHistoryCursor] = useState<number>(-1);
  const [logs, setLogs] = useState<ChatLogLine[]>([]);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [busy, setBusy] = useState(false);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const activeItemRef = useRef<HTMLButtonElement | null>(null);
  const logIdRef = useRef(1);
  const draftBeforeHistoryRef = useRef('');
  const arrowSelectedRef = useRef(false);
  const closeTimerRef = useRef<number | null>(null);
  const prevIsOpenRef = useRef(false);

  // Sync mount/exit animation lifecycle with isOpen
  useEffect(() => {
    const wasOpen = prevIsOpenRef.current;
    prevIsOpenRef.current = isOpen;

    if (isOpen) {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
      if (!wasOpen) {
        setIsClosing(false);
        setIsRendered(true);
        setOpenSeq((n) => n + 1);
      }
      return;
    }

    if (isRendered) {
      setIsClosing(true);
      closeTimerRef.current = window.setTimeout(() => {
        setIsRendered(false);
        setIsClosing(false);
        closeTimerRef.current = null;
      }, 170);
    }

    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
    };
  }, [isOpen, isRendered]);

  // Keep a lightweight clock running only when fading logs exist while closed
  useEffect(() => {
    if (isOpen || logs.length === 0) return;
    const hasRecent = logs.some((l) => Date.now() - l.createdAt < LOG_VISIBLE_MS);
    if (!hasRecent) return;
    const timer = window.setInterval(() => setNowMs(Date.now()), 500);
    return () => window.clearInterval(timer);
  }, [isOpen, logs]);

  // Close command bar automatically if disabled (e.g., banned or intro opens)
  useEffect(() => {
    if (disabled && isOpen) {
      setIsOpen(false);
    }
  }, [disabled, isOpen]);

  // Focus input, notify parent (e.g. refresh player list), and place caret at end whenever opened
  useEffect(() => {
    if (!isOpen) return;
    onOpenBar?.();
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !isRendered) return;
    const frame = window.requestAnimationFrame(() => {
      const el = inputRef.current;
      if (el) {
        el.focus();
        const len = el.value.length;
        el.setSelectionRange(len, len);
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, [isOpen, isRendered]);

  // Global Minecraft-style hotkeys: `Tab` or `/` opens with slash & list, `T` opens chat empty
  useEffect(() => {
    if (disabled) return;
    const handleGlobalKey = (e: KeyboardEvent) => {
      if (e.key === 'F2' && !e.repeat) {
        e.preventDefault();
        if (isOpen) {
          setIsOpen(false);
        } else {
          arrowSelectedRef.current = false;
          setInput('/');
          setSelectedIndex(0);
          setHistoryCursor(-1);
          setIsOpen(true);
        }
        return;
      }

      if (isOpen) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (isEditableElement(e.target)) return;

      if (e.key === 'Tab' || e.key === '/') {
        e.preventDefault();
        arrowSelectedRef.current = false;
        setInput('/');
        setSelectedIndex(0);
        setHistoryCursor(-1);
        setIsOpen(true);
      } else if (e.key === 't' || e.key === 'T') {
        e.preventDefault();
        arrowSelectedRef.current = false;
        setInput('');
        setSelectedIndex(0);
        setHistoryCursor(-1);
        setIsOpen(true);
      }
    };
    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, [disabled, isOpen]);

  const pushLog = (text: string, tone: CommandTone = 'info') => {
    const now = Date.now();
    setNowMs(now);
    const id = logIdRef.current++;
    setLogs((prev) => [...prev.slice(-(MAX_LOGS - 1)), { id, text, tone, createdAt: now }]);
  };

  // Compute Minecraft-style autocomplete suggestions whenever input starts with `/`
  const suggestionMeta = useMemo<{
    items: SuggestionItem[];
    headerLabel: string;
    emptyHint: string | null;
  }>(() => {
    if (!input.startsWith('/')) {
      return { items: [], headerLabel: 'Comandos', emptyHint: null };
    }
    const withoutSlash = input.slice(1);
    const endsWithSpace = /\s$/.test(withoutSlash);
    const tokens = withoutSlash.trimStart().split(/\s+/).filter(Boolean);

    // Completing command name
    if (tokens.length === 0 || (tokens.length === 1 && !endsWithSpace)) {
      const query = normalizeText(tokens[0] ?? '');
      const matched = COMMAND_SPECS.filter((cmd) => {
        if (!query) return true;
        const normName = normalizeText(cmd.name);
        if (normName.startsWith(query)) return true;
        if (cmd.aliases?.some((a) => normalizeText(a).startsWith(query))) return true;
        if (normName.includes(query)) return true;
        return normalizeText(cmd.description).includes(query);
      });

      // Sort: exact prefix on name first, then alias prefix, then substring; public first when empty
      matched.sort((a, b) => {
        if (!query) {
          const rankA = a.ownerOnly ? 2 : a.adminOnly ? 1 : 0;
          const rankB = b.ownerOnly ? 2 : b.adminOnly ? 1 : 0;
          if (rankA !== rankB) return rankA - rankB;
          return a.name.localeCompare(b.name);
        }
        const aStarts = normalizeText(a.name).startsWith(query) ? 0 : 1;
        const bStarts = normalizeText(b.name).startsWith(query) ? 0 : 1;
        if (aStarts !== bStarts) return aStarts - bStarts;
        return a.name.localeCompare(b.name);
      });

      const items = matched.map((cmd) => {
        const takesArgs =
          Boolean(cmd.args && cmd.args.length > 0) ||
          Boolean(cmd.dynamicFirstArg) ||
          cmd.usage.includes('<') ||
          cmd.name === 'help';
        return {
          key: `cmd-${cmd.name}`,
          insertText: `/${cmd.name}${takesArgs ? ' ' : ''}`,
          displayLabel: cmd.usage,
          description: cmd.description,
          adminOnly: cmd.adminOnly,
          ownerOnly: cmd.ownerOnly,
          hasTrailingSpace: takesArgs,
          keepOpenAfterComplete: takesArgs,
        };
      });
      return { items, headerLabel: 'Comandos', emptyHint: null };
    }

    // Completing command argument
    const cmdQuery = normalizeText(tokens[0]);
    const spec = COMMAND_SPECS.find(
      (c) =>
        normalizeText(c.name) === cmdQuery ||
        c.aliases?.some((a) => normalizeText(a) === cmdQuery)
    );
    if (!spec) {
      return { items: [], headerLabel: 'Comandos', emptyHint: null };
    }

    // Special case: /help <commandName>
    if (spec.name === 'help') {
      const argQuery = endsWithSpace ? '' : normalizeText(tokens[1] ?? '');
      if (tokens.length > 2 || (tokens.length === 2 && endsWithSpace)) {
        return { items: [], headerLabel: 'Ayuda', emptyHint: null };
      }
      const items = COMMAND_SPECS.filter(
        (c) =>
          !argQuery ||
          normalizeText(c.name).startsWith(argQuery) ||
          normalizeText(c.name).includes(argQuery)
      ).map((c) => ({
        key: `help-${c.name}`,
        insertText: `/help ${c.name}`,
        displayLabel: c.name,
        description: c.description,
        adminOnly: c.adminOnly,
        ownerOnly: c.ownerOnly,
        hasTrailingSpace: false,
        keepOpenAfterComplete: false,
      }));
      return { items, headerLabel: 'Ayuda de comandos', emptyHint: null };
    }

    const argIndex = endsWithSpace ? tokens.length - 1 : tokens.length - 2;
    if (argIndex < 0) {
      return { items: [], headerLabel: 'Comandos', emptyHint: null };
    }

    const totalStaticArgs = spec.args?.length ?? 0;
    let options: CommandArgOption[] | undefined;
    let hasNextArg = false;
    let emptyHint: string | null = null;
    const headerLabel = spec.argLabels?.[argIndex] ?? `Opciones · /${spec.name}`;

    if (spec.dynamicFirstArg) {
      if (argIndex === 0) {
        const dynamicMap: Record<DynamicArgSource, CommandArgOption[]> = {
          players: playerSuggestions,
          bans: banSuggestions,
          warnings: warningSuggestions,
          gifts: giftSuggestions,
          codes: codeSuggestions,
          adminUsers: adminUserSuggestions,
          topEntries: topSuggestions,
          verifiedPlayers: verifiedSuggestions,
        };
        options = dynamicMap[spec.dynamicFirstArg];
        hasNextArg = totalStaticArgs > 0;
        if (!options || options.length === 0) {
          if (spec.dynamicFirstArg === 'players') {
            emptyHint = !isOwner
              ? 'Solo el propietario puede cargar la lista de jugadores.'
              : playersLoading
              ? 'Cargando lista de jugadores...'
              : 'No hay jugadores cargados todavía. Puedes escribir un correo o UID manualmente.';
          } else {
            emptyHint = 'No hay registros guardados para elegir. Escribe el valor manualmente.';
          }
        }
      } else if (spec.args && argIndex - 1 < totalStaticArgs) {
        options = spec.args[argIndex - 1];
        hasNextArg = argIndex < totalStaticArgs;
      }
    } else if (spec.args && argIndex < totalStaticArgs) {
      options = spec.args[argIndex];
      hasNextArg = argIndex + 1 < totalStaticArgs;
    }

    if (!options || options.length === 0) {
      return { items: [], headerLabel, emptyHint };
    }

    const currentArg = endsWithSpace
      ? ''
      : normalizeText(tokens[tokens.length - 1] ?? '');
    const prefixTokens = endsWithSpace ? tokens : tokens.slice(0, -1);

    const matched = options.filter((opt) => {
      if (!currentArg) return true;
      const val = normalizeText(opt.value);
      const lbl = normalizeText(opt.label);
      const hint = normalizeText(opt.hint ?? '');
      return (
        val.startsWith(currentArg) ||
        val.includes(currentArg) ||
        lbl.includes(currentArg) ||
        hint.includes(currentArg)
      );
    });

    matched.sort((a, b) => {
      if (!currentArg) return 0;
      const aStarts = normalizeText(a.value).startsWith(currentArg) ? 0 : 1;
      const bStarts = normalizeText(b.value).startsWith(currentArg) ? 0 : 1;
      return aStarts - bStarts;
    });

    const items = matched.map((opt) => ({
      key: `arg-${spec.name}-${argIndex}-${opt.value}`,
      insertText: `/${prefixTokens.join(' ')} ${opt.value}${hasNextArg ? ' ' : ''}`,
      displayLabel: opt.label,
      description: opt.hint ?? spec.description,
      adminOnly: spec.adminOnly,
      ownerOnly: spec.ownerOnly,
      hasTrailingSpace: hasNextArg,
      keepOpenAfterComplete: hasNextArg,
    }));

    return { items, headerLabel, emptyHint };
  }, [
    input,
    isOwner,
    playersLoading,
    playerSuggestions,
    banSuggestions,
    warningSuggestions,
    giftSuggestions,
    codeSuggestions,
    adminUserSuggestions,
    topSuggestions,
    verifiedSuggestions,
  ]);

  const suggestions = suggestionMeta.items;

  // Clamp selected index when suggestion list changes
  useEffect(() => {
    setSelectedIndex((prev) => {
      if (suggestions.length === 0) return 0;
      return prev >= suggestions.length ? 0 : prev;
    });
  }, [suggestions.length]);

  // Keep active suggestion scrolled into view
  useEffect(() => {
    activeItemRef.current?.scrollIntoView({ block: 'nearest' });
  }, [selectedIndex, suggestions.length]);

  const applySuggestion = (item: SuggestionItem) => {
    arrowSelectedRef.current = false;
    setInput(item.insertText);
    setHistoryCursor(-1);
    setSelectedIndex(0);
    window.requestAnimationFrame(() => {
      const el = inputRef.current;
      if (el) {
        el.focus();
        const len = el.value.length;
        el.setSelectionRange(len, len);
      }
    });
  };

  const handleSubmit = async (overrideCommand?: string) => {
    const trimmed = (overrideCommand ?? input).trim();
    if (!trimmed || busy) {
      if (!trimmed) setIsOpen(false);
      return;
    }

    arrowSelectedRef.current = false;
    setHistory((prev) => {
      const deduped = prev.filter((item) => item !== trimmed);
      return [trimmed, ...deduped].slice(0, MAX_HISTORY);
    });
    setHistoryCursor(-1);

    if (!trimmed.startsWith('/')) {
      pushLog(`Tú: ${trimmed}`, 'info');
      setInput('');
      setIsOpen(false);
      return;
    }

    setBusy(true);
    try {
      const result = await onExecuteCommand(trimmed);
      if (result.clearLogs) {
        setLogs([]);
      } else {
        const tone: CommandTone = result.tone ?? (result.ok ? 'ok' : 'error');
        pushLog(result.text, tone);
      }
    } catch {
      pushLog('Error al ejecutar el comando.', 'error');
    } finally {
      setBusy(false);
      setInput('');
      setIsOpen(false);
    }
  };

  const handleAcceptOrSubmit = () => {
    const trimmed = input.trim();
    if (trimmed.startsWith('/') && suggestions.length > 0) {
      const chosen = suggestions[Math.min(selectedIndex, suggestions.length - 1)];
      const isExactMatchWithRaw =
        chosen.insertText.trim().toLowerCase() === trimmed.toLowerCase();
      if (arrowSelectedRef.current || !isExactMatchWithRaw) {
        if (chosen.keepOpenAfterComplete && (!isExactMatchWithRaw || arrowSelectedRef.current)) {
          applySuggestion(chosen);
        } else {
          void handleSubmit(chosen.insertText);
        }
        return;
      }
    }
    void handleSubmit();
  };

  const handleKeyDown = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      setIsOpen(false);
      return;
    }

    if (e.key === 'Tab') {
      if (suggestions.length > 0) {
        e.preventDefault();
        e.stopPropagation();
        const exactCurrentIdx = suggestions.findIndex(
          (s) => s.insertText.trimEnd() === input.trimEnd()
        );
        // If input already matches a suggestion exactly, cycle to next/previous suggestion
        if (exactCurrentIdx !== -1 && suggestions.length > 1) {
          const step = e.shiftKey ? -1 : 1;
          const nextIdx =
            (exactCurrentIdx + step + suggestions.length) % suggestions.length;
          setSelectedIndex(nextIdx);
          applySuggestion(suggestions[nextIdx]);
          return;
        }
        const safeIdx = Math.min(selectedIndex, suggestions.length - 1);
        applySuggestion(suggestions[safeIdx]);
      }
      return;
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      e.stopPropagation();
      if (suggestions.length > 0) {
        arrowSelectedRef.current = true;
        setSelectedIndex(
          (prev) => (prev - 1 + suggestions.length) % suggestions.length
        );
      } else if (history.length > 0) {
        if (historyCursor === -1) {
          draftBeforeHistoryRef.current = input;
        }
        const nextCursor = Math.min(history.length - 1, historyCursor + 1);
        setHistoryCursor(nextCursor);
        setInput(history[nextCursor]);
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      e.stopPropagation();
      if (suggestions.length > 0) {
        arrowSelectedRef.current = true;
        setSelectedIndex((prev) => (prev + 1) % suggestions.length);
      } else if (historyCursor > -1) {
        const nextCursor = historyCursor - 1;
        setHistoryCursor(nextCursor);
        setInput(nextCursor === -1 ? draftBeforeHistoryRef.current : history[nextCursor]);
      }
      return;
    }

    if (e.key === 'Enter') {
      e.preventDefault();
      e.stopPropagation();
      handleAcceptOrSubmit();
    }
  };

  if (disabled) return null;

  const visibleLogs = isOpen
    ? logs.slice(-8)
    : logs.filter((l) => nowMs - l.createdAt < LOG_VISIBLE_MS).slice(-5);

  if (!isRendered && visibleLogs.length === 0) return null;

  const activeSuggestion =
    suggestions.length > 0
      ? suggestions[Math.min(selectedIndex, suggestions.length - 1)]
      : null;

  const toneClass = (tone: CommandTone) => {
    if (tone === 'ok') return 'text-[#6EE7B7]';
    if (tone === 'error') return 'text-[#FCA5A5]';
    return 'text-[#E5F2ED]';
  };

  return (
    <div
      className="fixed bottom-2.5 left-3 right-3 z-40 pointer-events-none flex flex-col gap-2"
      aria-live="polite"
    >
      {/* Fading Minecraft-style chat/command output lines */}
      {visibleLogs.length > 0 && (
        <div
          className={`flex flex-col gap-1 transition-opacity duration-300 ${
            isOpen ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
        >
          {visibleLogs.map((line) => {
            const age = nowMs - line.createdAt;
            const fading = !isOpen && age > LOG_VISIBLE_MS - 1800;
            return (
              <div
                key={line.id}
                className={`px-3 py-1.5 rounded-md bg-[#0B1F1A]/90 border border-[#0F5132]/70 backdrop-blur-sm text-xs font-mono leading-snug shadow-lg whitespace-pre-wrap break-words transition-opacity duration-500 ${toneClass(
                  line.tone
                )} ${fading ? 'opacity-25' : 'opacity-100'}`}
              >
                {line.text}
              </div>
            );
          })}
        </div>
      )}

      {/* Open state: Animated autocomplete dropdown + command input bar */}
      {isRendered ? (
        <div
          key={`open-panel-${openSeq}`}
          className={`pointer-events-auto flex flex-col gap-1.5 ${
            isClosing ? 'pointer-events-none' : ''
          }`}
        >
          {input.startsWith('/') && suggestions.length > 0 && (
            <div
              role="listbox"
              aria-label="Sugerencias de comandos"
              className={`rounded-xl bg-[#0B1F1A]/95 border border-[#0F5132] backdrop-blur-md shadow-2xl overflow-hidden ${
                isClosing ? 'animate-cmd-list-out' : 'animate-cmd-list-in'
              }`}
            >
              <div className="flex items-center justify-between px-3 py-1.5 border-b border-[#0F5132]/70 bg-[#081713]/80 text-[11px] text-[#9AC2B3]">
                <span className="font-semibold text-[#FBBF24]">
                  {suggestionMeta.headerLabel} ({suggestions.length})
                </span>
                <span className="hidden sm:inline font-mono text-[10px] text-[#9AC2B3]">
                  Tab completar · ↑↓ navegar · Enter aceptar · Esc cerrar
                </span>
              </div>
              <div className="max-h-[290px] overflow-y-auto divide-y divide-[#0F5132]/35">
                {suggestions.map((item, idx) => {
                  const isActive = idx === selectedIndex;
                  const locked = Boolean(
                    (item.ownerOnly && !isOwner) ||
                      (item.adminOnly && !item.ownerOnly && !isAdmin)
                  );
                  return (
                    <button
                      key={item.key}
                      ref={isActive ? activeItemRef : undefined}
                      type="button"
                      role="option"
                      aria-selected={isActive}
                      onMouseEnter={() => setSelectedIndex(idx)}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        applySuggestion(item);
                      }}
                      className={`w-full flex items-center justify-between gap-3 px-3 py-2 text-left transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#0F5132] text-[#FBBF24]'
                          : 'text-[#E5F2ED] hover:bg-[#123027]'
                      }`}
                    >
                      <div className="min-w-0 flex items-center gap-2">
                        <ChevronRight
                          className={`w-3.5 h-3.5 shrink-0 transition-opacity ${
                            isActive
                              ? 'opacity-100 text-[#FBBF24]'
                              : 'opacity-0'
                          }`}
                        />
                        <span
                          className={`font-mono text-xs font-semibold truncate ${
                            isActive ? 'text-[#FBBF24]' : 'text-[#ECFDF5]'
                          }`}
                        >
                          {item.displayLabel}
                        </span>
                        {item.adminOnly && (
                          <span
                            className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider shrink-0 ${
                              locked
                                ? 'bg-[#7F1D1D]/80 text-[#FECACA]'
                                : item.ownerOnly
                                ? 'bg-[#991B1B]/85 text-[#FDE68A]'
                                : 'bg-[#78350F]/80 text-[#FDE68A]'
                            }`}
                          >
                            {locked ? (
                              <Lock className="w-2.5 h-2.5" />
                            ) : (
                              <ShieldCheck className="w-2.5 h-2.5" />
                            )}
                            {item.ownerOnly ? 'Owner' : 'Admin'}
                          </span>
                        )}
                      </div>
                      <span
                        className={`text-[11px] truncate text-right ${
                          isActive ? 'text-[#FEF3C7]' : 'text-[#9AC2B3]'
                        }`}
                      >
                        {item.description}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {input.startsWith('/') && suggestions.length === 0 && (
            <div
              className={`px-3 py-2 rounded-lg bg-[#0B1F1A]/95 border border-[#0F5132] text-xs text-[#E5F2ED] font-mono shadow-xl ${
                isClosing ? 'animate-cmd-list-out' : 'animate-cmd-list-in'
              }`}
            >
              {suggestionMeta.emptyHint ?? (
                <span className="text-[#FCA5A5]">
                  Sin coincidencias para &ldquo;{input}&rdquo;. Prueba /help.
                </span>
              )}
            </div>
          )}

          {/* Input bar */}
          <div
            className={`relative overflow-hidden flex items-center gap-2 px-3 py-2 rounded-xl bg-[#0B1F1A]/95 border-2 border-[#0F5132] focus-within:border-[#FBBF24] backdrop-blur-md shadow-2xl transition-colors ${
              isClosing ? 'animate-cmd-bar-out' : 'animate-cmd-bar-in'
            }`}
          >
            {!isClosing && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-[#FBBF24]/20 to-transparent animate-cmd-sheen"
              />
            )}
            <Terminal
              className={`relative z-10 w-4 h-4 text-[#FBBF24] shrink-0 ${
                !isClosing ? 'animate-cmd-icon-pop' : ''
              }`}
            />
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => {
                arrowSelectedRef.current = false;
                setInput(e.target.value);
                setSelectedIndex(0);
                setHistoryCursor(-1);
              }}
              onKeyDown={handleKeyDown}
              placeholder="Escribe / para ver comandos, usa ↑↓ para elegir y Tab para completar..."
              aria-label="Barra de comandos estilo Minecraft"
              autoComplete="off"
              spellCheck={false}
              className="relative z-10 flex-1 min-w-0 bg-transparent text-sm font-mono text-[#F8FAFC] placeholder-[#7BA696] focus:outline-none"
            />
            {activeSuggestion && (
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  applySuggestion(activeSuggestion);
                }}
                title="Autocompletar con Tab"
                className="relative z-10 hidden sm:inline-flex items-center px-2 py-0.5 rounded bg-[#0F5132] hover:bg-[#156C43] text-[10px] font-mono font-bold text-[#FBBF24] border border-[#1E7A4F] transition-colors cursor-pointer shrink-0"
              >
                TAB
              </button>
            )}
            <button
              type="button"
              onClick={handleAcceptOrSubmit}
              disabled={busy}
              title="Aceptar y ejecutar con Enter"
              className="relative z-10 px-3 py-1 rounded-lg bg-[#B91C1C] hover:bg-[#991B1B] text-white text-xs font-mono font-semibold transition-colors cursor-pointer shrink-0 disabled:opacity-50"
            >
              Aceptar ↵
            </button>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Cerrar barra de comandos"
              className="relative z-10 p-1 rounded-lg text-[#9AC2B3] hover:text-white hover:bg-[#123027] transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
