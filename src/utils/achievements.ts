import type { PlayerStats } from '../types/game';

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  rewardLabel: string;
  isUnlocked: (stats: PlayerStats) => boolean;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first_match',
    title: 'Primer Trazo',
    description: 'Completa tu primera partida completa en cualquier modo.',
    rewardLabel: 'Insignia de inicio',
    isUnlocked: (stats) => stats.gamesPlayed >= 1,
  },
  {
    id: 'streak_6',
    title: '6 de Racha',
    description: 'Alcanza una racha de al menos 6 aciertos consecutivos.',
    rewardLabel: 'Precisión en racha',
    isUnlocked: (stats) => stats.bestStreak >= 6,
  },
  {
    id: 'streak_12',
    title: 'Imparable',
    description: 'Consigue una racha de 12 o más respuestas seguidas.',
    rewardLabel: 'Élite cromática',
    isUnlocked: (stats) => stats.bestStreak >= 12,
  },
  {
    id: 'mixer_pro',
    title: 'Alquimista ΔE',
    description: 'Logra al menos 94% de similitud en Mezcla Lab.',
    rewardLabel: 'Calibración fina',
    isUnlocked: (stats) => stats.bestMixerAccuracy >= 94,
  },
  {
    id: 'collector_15',
    title: 'Coleccionista',
    description: 'Archiva 15 o más colores distintos acertados.',
    rewardLabel: 'Catálogo vivo',
    isUnlocked: (stats) => stats.discoveredColors.length >= 15,
  },
  {
    id: 'level_10',
    title: 'Veterano Nivel 10',
    description: 'Sube tu cuenta al Nivel 10 o superior.',
    rewardLabel: 'Rango superior',
    isUnlocked: (stats) => stats.level >= 10,
  },
  {
    id: 'score_10k',
    title: 'Diez Mil Puntos',
    description: 'Supera los 10 000 puntos de récord en una partida.',
    rewardLabel: 'Alta puntuación',
    isUnlocked: (stats) => stats.bestScore >= 10000,
  },
  {
    id: 'vip_studio',
    title: 'Estudio VIP',
    description: 'Obtén el Marco VIP Dorado en la Tienda.',
    rewardLabel: '+15% XP pasiva',
    isUnlocked: (stats) => stats.vipUnlocked,
  },
  {
    id: 'collector_25',
    title: 'Maestro del Catálogo',
    description: 'Archiva 25 o más colores distintos acertados en tu historial.',
    rewardLabel: 'Archivo maestro',
    isUnlocked: (stats) => stats.discoveredColors.length >= 25,
  },
  {
    id: 'level_25',
    title: 'Leyenda Cromática',
    description: 'Alcanza el Nivel 25 o superior jugando y superando retos.',
    rewardLabel: 'Prestigio máx.',
    isUnlocked: (stats) => stats.level >= 25,
  },
  {
    id: 'score_50k',
    title: 'Cincuenta Mil',
    description: 'Supera los 50 000 puntos de récord personal en una partida.',
    rewardLabel: 'Élite histórica',
    isUnlocked: (stats) => stats.bestScore >= 50000,
  },
  {
    id: 'rounds_100',
    title: 'Centenario Cromático',
    description: 'Completa al menos 100 rondas totales acumuladas.',
    rewardLabel: 'Constancia pura',
    isUnlocked: (stats) => stats.totalRounds >= 100,
  },
  {
    id: 'score_100k',
    title: 'Cien Mil Puntos',
    description: 'Alcanza un récord superior a 100 000 puntos en una sola partida.',
    rewardLabel: 'Récord titánico',
    isUnlocked: (stats) => stats.bestScore >= 100000,
  },
  {
    id: 'rounds_250',
    title: 'Maratonista 250',
    description: 'Supera las 250 rondas totales jugadas en el estudio.',
    rewardLabel: 'Resistencia cromática',
    isUnlocked: (stats) => stats.totalRounds >= 250,
  },
  {
    id: 'level_50',
    title: 'Gran Maestro Nivel 50',
    description: 'Alcanza el Nivel 50 o superior en tu cuenta.',
    rewardLabel: 'Rango supremo',
    isUnlocked: (stats) => stats.level >= 50,
  },
  {
    id: 'streak_20',
    title: 'Leyenda Sin Fallos',
    description: 'Encadena una racha espectacular de 20 o más aciertos.',
    rewardLabel: 'Precisión mítica',
    isUnlocked: (stats) => stats.bestStreak >= 20,
  },
  {
    id: 'collector_35',
    title: 'Enciclopedia Cromática',
    description: 'Archiva 35 colores distintos en tu colección personal.',
    rewardLabel: 'Museo completo',
    isUnlocked: (stats) => stats.discoveredColors.length >= 35,
  },
  {
    id: 'rich_studio',
    title: 'Magnate del Estudio',
    description: 'Reúne 25 000 puntos disponibles en tu saldo de Tienda.',
    rewardLabel: 'Tesoro cromático',
    isUnlocked: (stats) => stats.pointsBalance >= 25000,
  },
  {
    id: 'games_10',
    title: 'Jugador Habitual',
    description: 'Completa al menos 10 partidas enteras en cualquier modo.',
    rewardLabel: 'Constancia de estudio',
    isUnlocked: (stats) => stats.gamesPlayed >= 10,
  },
  {
    id: 'games_25',
    title: 'Maestro Constante',
    description: 'Alcanza 25 partidas completas registradas en tu historial.',
    rewardLabel: 'Dedicación total',
    isUnlocked: (stats) => stats.gamesPlayed >= 25,
  },
  {
    id: 'correct_50',
    title: 'Ojo Afinado',
    description: 'Acierta 50 rondas en total en cualquiera de los modos.',
    rewardLabel: 'Agudeza probada',
    isUnlocked: (stats) => stats.correctRounds >= 50,
  },
  {
    id: 'correct_150',
    title: 'Francotirador Cromático',
    description: 'Alcanza 150 rondas acertadas en tu carrera de color.',
    rewardLabel: 'Precisión letal',
    isUnlocked: (stats) => stats.correctRounds >= 150,
  },
  {
    id: 'mixer_98',
    title: 'Precisión Absoluta',
    description: 'Logra al menos 98% de similitud en Mezcla Lab.',
    rewardLabel: 'Ojo calibrado',
    isUnlocked: (stats) => stats.bestMixerAccuracy >= 98,
  },
  {
    id: 'rich_100k',
    title: 'Banco del Estudio',
    description: 'Acumula 100 000 puntos disponibles en tu saldo de Tienda.',
    rewardLabel: 'Fortuna cromática',
    isUnlocked: (stats) => stats.pointsBalance >= 100000,
  },
];

export function getUnlockedAchievements(stats: PlayerStats): AchievementDef[] {
  return ACHIEVEMENTS.filter((a) => a.isUnlocked(stats));
}
