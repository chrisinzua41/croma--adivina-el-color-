import { Users, X } from 'lucide-react';
import type {
  AdminConfig,
  BannedPlayerEntry,
  FriendRequest,
  GiftPayload,
  RegisteredPlayerEntry,
  VerificationBadgeStyle,
  VerifiedPlayerEntry,
  WarnedPlayerEntry,
} from '../types/game';
import { OWNER_ADMIN_EMAIL } from '../utils/storage';
import { GoogleGLogo } from './GoogleGLogo';
import { PlayerDirectoryPanel } from './PlayerDirectoryPanel';

interface PlayerListModalProps {
  registeredPlayers: RegisteredPlayerEntry[];
  playersLoading?: boolean;
  currentOwnerUid?: string;
  isSignedIn?: boolean;
  isSupremeOwner?: boolean;
  authBusy?: boolean;
  onSignInGoogle?: () => void;
  adminConfig: AdminConfig;
  warnedPlayers: WarnedPlayerEntry[];
  bannedPlayers: BannedPlayerEntry[];
  onRefreshRegisteredPlayers?: () => Promise<void>;
  onWarnPlayer: (
    target: string,
    message: string
  ) => Promise<{ ok: boolean; message: string }>;
  onToggleWarningActive: (warnId: string, active: boolean) => Promise<void>;
  onBanPlayer: (
    target: string,
    reason: string
  ) => Promise<{ ok: boolean; message: string }>;
  onToggleBanActive: (banId: string, active: boolean) => Promise<void>;
  onGiftPlayer?: (
    target: string,
    gift: GiftPayload
  ) => Promise<{ ok: boolean; message: string }>;
  friendRequests?: FriendRequest[];
  verifiedPlayers?: VerifiedPlayerEntry[];
  onVerifyPlayer?: (target: {
    uid: string;
    displayName: string;
    style: VerificationBadgeStyle;
    label?: string;
  }) => Promise<{ ok: boolean; message: string }>;
  onRevokeVerification?: (uid: string) => Promise<{ ok: boolean; message: string }>;
  onAddFriend?: (target: {
    uid: string;
    displayName: string;
    photoURL?: string;
  }) => Promise<{ ok: boolean; message: string }>;
  onUpdateConfig: (next: AdminConfig) => void;
  onOpenAdminPanel?: () => void;
  onClose: () => void;
}

export function PlayerListModal({
  registeredPlayers,
  playersLoading = false,
  currentOwnerUid,
  isSignedIn = true,
  isSupremeOwner = true,
  authBusy = false,
  onSignInGoogle,
  adminConfig,
  warnedPlayers,
  bannedPlayers,
  onRefreshRegisteredPlayers,
  onWarnPlayer,
  onToggleWarningActive,
  onBanPlayer,
  onToggleBanActive,
  onGiftPlayer,
  friendRequests = [],
  verifiedPlayers = [],
  onVerifyPlayer,
  onRevokeVerification,
  onAddFriend,
  onUpdateConfig,
  onOpenAdminPanel,
  onClose,
}: PlayerListModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-[2px] p-4">
      <div className="w-full max-w-[820px] max-h-[90vh] flex flex-col bg-white border border-[#E2E5EA] rounded-2xl shadow-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E2E5EA] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#121417]">
                Jugadores registrados ({registeredPlayers.length})
              </h2>
              <p className="text-xs text-[#5A6270]">
                Elige jugadores con 1 clic para advertir, regalar, dar Admin o
                aplicar AddBan sin escribir correos.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onOpenAdminPanel && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenAdminPanel();
                }}
                className="px-3 py-1.5 text-xs font-semibold text-[#121417] bg-[#F5F6F8] hover:bg-[#EAECEF] border border-[#E2E5EA] rounded-lg transition-colors cursor-pointer"
              >
                Abrir Admin Panel
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar lista de jugadores"
              className="p-2 rounded-lg text-[#5A6270] hover:text-[#121417] hover:bg-[#F5F6F8] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-5 overflow-y-auto">
          {!isSupremeOwner ? (
            <div className="p-6 rounded-xl bg-[#F5F6F8] border border-[#E2E5EA] text-center space-y-4">
              <div className="w-11 h-11 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center mx-auto">
                <Users className="w-5 h-5" />
              </div>
              <div className="space-y-1.5 max-w-[440px] mx-auto">
                <h3 className="text-base font-bold text-[#121417]">
                  {isSignedIn
                    ? 'Lista exclusiva del propietario'
                    : 'Conecta tu cuenta de Google'}
                </h3>
                <p className="text-xs text-[#5A6270] leading-relaxed">
                  {isSignedIn ? (
                    <>
                      La lista de cuentas registradas está protegida en la nube
                      exclusivamente para{' '}
                      <span className="font-mono font-semibold text-[#121417]">
                        {OWNER_ADMIN_EMAIL}
                      </span>
                      .
                    </>
                  ) : (
                    <>
                      Inicia sesión con tu cuenta de Google (
                      <span className="font-mono font-semibold text-[#121417]">
                        {OWNER_ADMIN_EMAIL}
                      </span>
                      ) para ver automáticamente a todos los jugadores y
                      administrarlos sin escribir correos.
                    </>
                  )}
                </p>
              </div>
              {onSignInGoogle && !isSignedIn && (
                <button
                  type="button"
                  onClick={onSignInGoogle}
                  disabled={authBusy}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#121417] bg-white hover:bg-[#EAECEF] border border-[#E2E5EA] rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                >
                  <GoogleGLogo className="w-4 h-4 shrink-0" />
                  <span>
                    {authBusy ? 'Conectando...' : 'Iniciar sesión con Google'}
                  </span>
                </button>
              )}
            </div>
          ) : (
            <PlayerDirectoryPanel
              registeredPlayers={registeredPlayers}
              playersLoading={playersLoading}
              currentOwnerUid={currentOwnerUid}
              adminConfig={adminConfig}
              warnedPlayers={warnedPlayers}
              bannedPlayers={bannedPlayers}
              onRefreshRegisteredPlayers={onRefreshRegisteredPlayers}
              onWarnPlayer={onWarnPlayer}
              onToggleWarningActive={onToggleWarningActive}
              onBanPlayer={onBanPlayer}
              onToggleBanActive={onToggleBanActive}
              onGiftPlayer={onGiftPlayer}
              friendRequests={friendRequests}
              verifiedPlayers={verifiedPlayers}
              onVerifyPlayer={onVerifyPlayer}
              onRevokeVerification={onRevokeVerification}
              onAddFriend={onAddFriend}
              onUpdateConfig={onUpdateConfig}
              maxListHeightClass="max-h-[52vh]"
            />
          )}
        </div>
      </div>
    </div>
  );
}
