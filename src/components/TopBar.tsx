import type { GameScreen } from '../types/game';

interface TopBarProps {
  currentScreen: GameScreen;
  hasActiveMatch: boolean;
  onNavigate: (screen: GameScreen) => void;
  onNewGame: () => void;
}

export function TopBar({
  currentScreen,
  hasActiveMatch,
  onNavigate,
  onNewGame,
}: TopBarProps) {
  const navItems: Array<{ id: GameScreen; label: string; disabled?: boolean }> = [
    {
      id: hasActiveMatch ? 'PLAYING' : 'TITLE_MENU',
      label: 'Jugar',
    },
    {
      id: 'TITLE_MENU',
      label: 'Modos',
    },
    {
      id: 'STATS',
      label: 'Archivo',
    },
    {
      id: 'RULES',
      label: 'Reglas',
    },
    {
      id: 'ADMIN',
      label: 'Admin',
    },
  ];

  const isNavActive = (item: { id: GameScreen; label: string }) => {
    if (item.label === 'Jugar') {
      return (
        currentScreen === 'PLAYING' ||
        currentScreen === 'ROUND_SUMMARY' ||
        currentScreen === 'GAME_OVER'
      );
    }
    return currentScreen === item.id;
  };

  return (
    <header className="sticky top-0 z-30 bg-[#F5F6F8]/95 backdrop-blur-sm border-b border-[#E2E5EA]">
      <div className="max-w-[1140px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element Brand wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('TITLE_MENU')}
          className="text-xl font-bold tracking-tight text-[#121417] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#121417]"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Croma
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Navegación principal"
          className="flex items-center gap-4 sm:gap-7 overflow-x-auto"
        >
          {navItems.map((item) => {
            const active = isNavActive(item);
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`py-1 text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer border-b-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#121417] ${
                  active
                    ? 'text-[#121417] border-[#121417]'
                    : 'text-[#5A6270] border-transparent hover:text-[#121417]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="shrink-0 hidden sm:block">
          <button
            type="button"
            onClick={onNewGame}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#121417] rounded-lg hover:bg-[#2A2F38] active:scale-[0.98] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#121417]"
          >
            Nueva partida
          </button>
        </div>
      </div>
    </header>
  );
}
