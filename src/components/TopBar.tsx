import { Snowflake, Users } from 'lucide-react';
import type { GameScreen, SocialTab } from '../types/game';
import { GoogleGLogo } from './GoogleGLogo';
import { HolidayGarlandBar } from './HolidayOverlay';

interface TopBarProps {
  currentScreen: GameScreen;
  activeSocialTab?: SocialTab;
  pendingFriendRequestsCount?: number;
  hasActiveMatch: boolean;
  showGoogleLogo: boolean;
  showPlayersButton?: boolean;
  playersCount?: number;
  onOpenPlayers?: () => void;
  onOpenSocial?: (tab: SocialTab) => void;
  onNavigate: (screen: GameScreen) => void;
  onNewGame: () => void;
}

export function TopBar({
  currentScreen,
  activeSocialTab = 'chat',
  pendingFriendRequestsCount = 0,
  hasActiveMatch,
  showGoogleLogo,
  showPlayersButton = false,
  playersCount = 0,
  onOpenPlayers,
  onOpenSocial,
  onNavigate,
  onNewGame,
}: TopBarProps) {
  const navItems: Array<{
    id: GameScreen;
    label: string;
    socialTab?: SocialTab;
    badge?: number;
  }> = [
    {
      id: hasActiveMatch ? 'PLAYING' : 'TITLE_MENU',
      label: 'Jugar',
    },
    {
      id: 'MINIGAMES',
      label: 'Minijuegos',
    },
    {
      id: 'SHOP',
      label: 'Tienda',
    },
    {
      id: 'STATS',
      label: 'Archivo',
    },
    {
      id: 'TOP',
      label: 'Top',
    },
    {
      id: 'SOCIAL',
      label: 'Chat',
      socialTab: 'chat',
    },
    {
      id: 'SOCIAL',
      label: 'Amigos',
      socialTab: 'friends',
      badge: pendingFriendRequestsCount,
    },
    {
      id: 'ADMIN',
      label: 'Admin',
    },
  ];

  const isNavActive = (item: {
    id: GameScreen;
    label: string;
    socialTab?: SocialTab;
  }) => {
    if (item.label === 'Jugar') {
      return (
        currentScreen === 'PLAYING' ||
        currentScreen === 'ROUND_SUMMARY' ||
        currentScreen === 'GAME_OVER'
      );
    }
    if (item.id === 'SOCIAL' && item.socialTab) {
      if (currentScreen !== 'SOCIAL') return false;
      if (item.socialTab === 'chat') return activeSocialTab === 'chat';
      return activeSocialTab !== 'chat';
    }
    return currentScreen === item.id;
  };

  return (
    <header className="sticky top-0 z-30 bg-[#F4F8F6]/95 backdrop-blur-sm border-b border-[#C6DDD3]">
      <HolidayGarlandBar count={20} />
      <div className="max-w-[1140px] mx-auto px-4 sm:px-6 h-15 flex items-center justify-between gap-3 md:gap-6">
        {/* Zone 1: Single-element Brand wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('TITLE_MENU')}
          className="inline-flex items-center gap-2 text-xl font-bold tracking-tight text-[#0B3B2E] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B91C1C]"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {showGoogleLogo && (
            <GoogleGLogo className="w-5 h-5 shrink-0 animate-croma-google" />
          )}
          <span>croma.uy</span>
          <Snowflake className="w-4 h-4 text-[#B91C1C] shrink-0" />
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Navegación principal"
          className="min-w-0 flex-1 flex items-center gap-2.5 sm:gap-5 overflow-x-auto"
        >
          {navItems.map((item) => {
            const active = isNavActive(item);
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  if (item.id === 'SOCIAL' && item.socialTab && onOpenSocial) {
                    onOpenSocial(
                      item.socialTab === 'friends' && pendingFriendRequestsCount > 0
                        ? 'requests'
                        : item.socialTab
                    );
                    return;
                  }
                  onNavigate(item.id);
                }}
                title={
                  item.id === 'ADMIN'
                    ? 'Abrir o cerrar el Admin Panel'
                    : undefined
                }
                className={`inline-flex items-center gap-1 py-1 text-xs sm:text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer border-b-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B91C1C] ${
                  active
                    ? 'text-[#B91C1C] border-[#B91C1C]'
                    : 'text-[#3F594E] border-transparent hover:text-[#0B3B2E]'
                }`}
              >
                <span>{item.label}</span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="px-1.5 py-0.5 rounded bg-[#B91C1C] text-white font-mono text-[10px] font-bold leading-none">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Players quick button + primary action */}
        <div className="shrink-0 flex items-center gap-2">
          {showPlayersButton && onOpenPlayers && (
            <button
              type="button"
              onClick={onOpenPlayers}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 text-xs font-semibold text-[#0F5132] bg-[#ECFDF5] hover:bg-[#D1FAE5] border border-[#A7F3D0] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5132]"
            >
              <Users className="w-3.5 h-3.5 shrink-0" />
              <span>
                Jugadores{playersCount > 0 ? ` (${playersCount})` : ''}
              </span>
            </button>
          )}
          <button
            type="button"
            onClick={onNewGame}
            className="hidden sm:inline-flex px-4 py-2 text-xs font-semibold text-white bg-[#B91C1C] rounded-lg hover:bg-[#991B1B] active:scale-[0.98] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C1C]"
          >
            Nueva partida
          </button>
        </div>
      </div>
    </header>
  );
}
