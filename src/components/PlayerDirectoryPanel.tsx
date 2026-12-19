import {
  AlertTriangle,
  Ban,
  Gift,
  RefreshCw,
  Search,
  ShieldCheck,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import { getFriendPairId } from '../firebase';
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
import { findVerifiedPlayer } from '../utils/verification';
import { VerificationBadge } from './VerificationBadge';

interface PlayerDirectoryPanelProps {
  registeredPlayers: RegisteredPlayerEntry[];
  playersLoading?: boolean;
  currentOwnerUid?: string;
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
  onNotify?: (msg: string) => void;
  onActionFeedback?: (
    kind: 'warn' | 'ban' | 'gift',
    res: { ok: boolean; message: string }
  ) => void;
  maxListHeightClass?: string;
}

export function PlayerDirectoryPanel({
  registeredPlayers,
  playersLoading = false,
  currentOwnerUid,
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
  onNotify,
  onActionFeedback,
  maxListHeightClass = 'max-h-[420px]',
}: PlayerDirectoryPanelProps) {
  const [playerSearch, setPlayerSearch] = useState('');
  const [quickWarnNote, setQuickWarnNote] = useState('');
  const [quickBanNote, setQuickBanNote] = useState('');
  const [playerActionUid, setPlayerActionUid] = useState<string | null>(null);
  const [giftComposerUid, setGiftComposerUid] = useState<string | null>(null);
  const [inlineGiftPoints, setInlineGiftPoints] = useState('1000');
  const [inlineGiftMessage, setInlineGiftMessage] = useState('');
  const [localFeedback, setLocalFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  const emitFeedback = (
    kind: 'warn' | 'ban' | 'gift',
    res: { ok: boolean; message: string }
  ) => {
    setLocalFeedback(res);
    onActionFeedback?.(kind, res);
  };

  const sendPresetGift = async (
    target: string,
    uid: string,
    playerName: string,
    payload: GiftPayload
  ) => {
    if (!onGiftPlayer) return;
    setPlayerActionUid(uid);
    try {
      const res = await onGiftPlayer(target, payload);
      emitFeedback('gift', res);
      if (res.ok) {
        onNotify?.(`Regalo enviado a ${playerName}`);
        setGiftComposerUid(null);
      }
    } finally {
      setPlayerActionUid(null);
    }
  };

  const queryText = playerSearch.trim().toLowerCase();
  const filteredPlayers = registeredPlayers.filter((player) => {
    if (!queryText) return true;
    return (
      player.displayName.toLowerCase().includes(queryText) ||
      player.email.toLowerCase().includes(queryText) ||
      player.uid.toLowerCase().includes(queryText)
    );
  });

  return (
    <div
      id="admin-player-list"
      className="p-4 rounded-xl bg-[#F5F6F8] border border-[#E2E5EA] space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-[#2563EB]" />
          <div>
            <h3 className="text-sm font-bold text-[#121417]">
              Lista de jugadores ({registeredPlayers.length})
            </h3>
            <p className="text-[11px] text-[#5A6270]">
              Aplica Advertencia, AddBan, AddGift o + Admin con 1 clic, sin
              escribir correos ni UIDs.
            </p>
          </div>
        </div>

        {onRefreshRegisteredPlayers && (
          <button
            type="button"
            disabled={playersLoading}
            onClick={() => {
              void onRefreshRegisteredPlayers().then(() => {
                onNotify?.('Lista de jugadores actualizada');
              });
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#121417] bg-white border border-[#E2E5EA] hover:bg-[#EAECEF] rounded-lg transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${playersLoading ? 'animate-spin' : ''}`}
            />
            <span>{playersLoading ? 'Cargando...' : 'Actualizar lista'}</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={playerSearch}
            onChange={(e) => setPlayerSearch(e.target.value)}
            placeholder="Filtrar por nombre, correo o UID..."
            aria-label="Filtrar jugadores"
            className="w-full pl-8 pr-3 py-2 text-xs bg-white border border-[#E2E5EA] rounded-lg text-[#121417] placeholder:text-[#6B7280] focus:outline-none focus:border-[#2563EB]"
          />
        </div>
        <input
          type="text"
          maxLength={250}
          value={quickWarnNote}
          onChange={(e) => setQuickWarnNote(e.target.value)}
          placeholder="Mensaje rápido de advertencia (opcional)"
          aria-label="Mensaje rápido de advertencia"
          className="w-full px-3 py-2 text-xs bg-white border border-[#E2E5EA] rounded-lg text-[#121417] placeholder:text-[#6B7280] focus:outline-none focus:border-[#D97706]"
        />
        <input
          type="text"
          maxLength={200}
          value={quickBanNote}
          onChange={(e) => setQuickBanNote(e.target.value)}
          placeholder="Motivo rápido de AddBan (opcional)"
          aria-label="Motivo rápido de AddBan"
          className="w-full px-3 py-2 text-xs bg-white border border-[#E2E5EA] rounded-lg text-[#121417] placeholder:text-[#6B7280] focus:outline-none focus:border-[#DC2626]"
        />
      </div>

      {localFeedback && (
        <p
          className={`text-xs font-medium ${
            localFeedback.ok ? 'text-[#059669]' : 'text-[#DC2626]'
          }`}
        >
          {localFeedback.message}
        </p>
      )}

      {playersLoading && registeredPlayers.length === 0 ? (
        <p className="text-xs text-[#5A6270] py-2">
          Cargando lista de jugadores registrados...
        </p>
      ) : filteredPlayers.length === 0 ? (
        <p className="text-xs text-[#5A6270] py-2">
          {registeredPlayers.length === 0
            ? 'Todavía no hay jugadores registrados en el directorio. Aparecerán automáticamente al iniciar sesión con Google.'
            : 'Ningún jugador coincide con el filtro actual.'}
        </p>
      ) : (
        <div
          className={`divide-y divide-[#ECEEF2] bg-white border border-[#E2E5EA] rounded-lg ${maxListHeightClass} overflow-y-auto`}
        >
          {filteredPlayers.map((player) => {
            const emailLower = player.email.trim().toLowerCase();
            const isOwnerRow =
              emailLower === OWNER_ADMIN_EMAIL ||
              (Boolean(currentOwnerUid) && player.uid === currentOwnerUid);
            const isListedAdmin = Boolean(
              emailLower &&
                adminConfig.adminUsers.some(
                  (entry) => entry.trim().toLowerCase() === emailLower
                )
            );
            const actionTarget = emailLower || player.uid;
            const warningMatches = warnedPlayers.filter(
              (entry) =>
                (entry.targetType === 'email' &&
                  Boolean(emailLower) &&
                  entry.targetLabel.toLowerCase() === emailLower) ||
                (entry.targetType === 'uid' && entry.targetLabel === player.uid)
            );
            const activeWarning =
              warningMatches.find((w) => w.active) ?? warningMatches[0];
            const banMatches = bannedPlayers.filter(
              (entry) =>
                (entry.targetType === 'email' &&
                  Boolean(emailLower) &&
                  entry.targetLabel.toLowerCase() === emailLower) ||
                (entry.targetType === 'uid' && entry.targetLabel === player.uid)
            );
            const activeBan =
              banMatches.find((b) => b.active) ?? banMatches[0];
            const isBusyRow = playerActionUid === player.uid;
            const isGiftOpen = giftComposerUid === player.uid;
            const initialLetter = (
              player.displayName.trim()[0] ||
              emailLower[0] ||
              'J'
            ).toUpperCase();

            return (
              <div key={player.uid} className="px-4 py-3 text-sm space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    {player.photoURL ? (
                      <img
                        src={player.photoURL}
                        alt={player.displayName}
                        referrerPolicy="no-referrer"
                        className="w-9 h-9 rounded-full object-cover border border-[#E2E5EA] shrink-0"
                      />
                    ) : (
                      <div className="w-9 h-9 rounded-full bg-[#EAECEF] text-[#121417] text-xs font-bold flex items-center justify-center shrink-0">
                        {initialLetter}
                      </div>
                    )}

                    <div className="min-w-0 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-semibold text-[#121417] truncate max-w-[200px]">
                          {player.displayName}
                        </span>
                        <VerificationBadge
                          badge={findVerifiedPlayer(verifiedPlayers, {
                            uid: player.uid,
                            displayName: player.displayName,
                          })}
                          size="xs"
                          showLabel
                        />
                        {isOwnerRow && (
                          <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#121417] text-white">
                            Propietario
                          </span>
                        )}
                        {isListedAdmin && !isOwnerRow && (
                          <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#EFF6FF] text-[#2563EB]">
                            Admin
                          </span>
                        )}
                        {activeWarning?.active && (
                          <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#FEF3C7] text-[#B45309]">
                            Advertido {activeWarning.warningCount}×
                          </span>
                        )}
                        {activeBan?.active && (
                          <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#FEF2F2] text-[#DC2626]">
                            Baneado
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#5A6270]">
                        <span className="truncate max-w-[240px]">
                          {emailLower || `UID: ${player.uid}`}
                        </span>
                        <span>·</span>
                        <span className="font-mono tabular-nums">
                          Nv. {player.level} · Récord{' '}
                          {player.bestScore.toLocaleString('es-ES')} ·{' '}
                          {player.gamesPlayed} part. ·{' '}
                          {player.pointsBalance.toLocaleString('es-ES')} pts
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    {onAddFriend &&
                      currentOwnerUid &&
                      player.uid !== currentOwnerUid && (() => {
                        const pairId = getFriendPairId(
                          currentOwnerUid,
                          player.uid
                        );
                        const rel = friendRequests.find(
                          (r) => r.requestId === pairId
                        );
                        if (rel?.status === 'accepted') {
                          return (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#065F46] bg-[#ECFDF5] border border-[#A7F3D0] rounded-md">
                              <UserCheck className="w-3.5 h-3.5" />
                              <span>Amigo</span>
                            </span>
                          );
                        }
                        if (rel?.status === 'pending') {
                          return (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#B45309] bg-[#FFFBEB] border border-[#FDE68A] rounded-md">
                              <span>
                                {rel.fromUid === currentOwnerUid
                                  ? 'Solicitud enviada'
                                  : 'Te envió solicitud'}
                              </span>
                            </span>
                          );
                        }
                        return (
                          <button
                            type="button"
                            disabled={isBusyRow}
                            onClick={async () => {
                              setPlayerActionUid(player.uid);
                              try {
                                const res = await onAddFriend({
                                  uid: player.uid,
                                  displayName: player.displayName,
                                  photoURL: player.photoURL,
                                });
                                setLocalFeedback(res);
                                if (res.ok) {
                                  onNotify?.(res.message);
                                }
                              } finally {
                                setPlayerActionUid(null);
                              }
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-white bg-[#0F5132] hover:bg-[#0B3B2E] rounded-md transition-colors cursor-pointer disabled:opacity-50"
                          >
                            <UserPlus className="w-3.5 h-3.5" />
                            <span>Añadir amigo</span>
                          </button>
                        );
                      })()}

                    {onVerifyPlayer && (() => {
                      const currentBadge = findVerifiedPlayer(verifiedPlayers, {
                        uid: player.uid,
                        displayName: player.displayName,
                      });
                      return currentBadge && onRevokeVerification ? (
                        <button
                          type="button"
                          disabled={isBusyRow}
                          onClick={async () => {
                            setPlayerActionUid(player.uid);
                            try {
                              const res = await onRevokeVerification(player.uid);
                              setLocalFeedback(res);
                              if (res.ok) onNotify?.(res.message);
                            } finally {
                              setPlayerActionUid(null);
                            }
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#0369A1] bg-[#F0F9FF] hover:bg-[#E0F2FE] border border-[#BAE6FD] rounded-md transition-colors cursor-pointer disabled:opacity-50"
                          title="Quitar insignia de verificación"
                        >
                          <VerificationBadge badge={currentBadge} size="xs" />
                          <span>Quitar insignia</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={isBusyRow}
                          onClick={async () => {
                            setPlayerActionUid(player.uid);
                            try {
                              const res = await onVerifyPlayer({
                                uid: player.uid,
                                displayName: player.displayName,
                                style: isOwnerRow ? 'owner' : 'christmas',
                                label: isOwnerRow
                                  ? 'Oficial Owner'
                                  : 'Verificado',
                              });
                              setLocalFeedback(res);
                              if (res.ok) onNotify?.(res.message);
                            } finally {
                              setPlayerActionUid(null);
                            }
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-md transition-colors cursor-pointer disabled:opacity-50"
                          title="Otorgar insignia de verificación"
                        >
                          <VerificationBadge
                            styleVariant={isOwnerRow ? 'owner' : 'blue'}
                            size="xs"
                          />
                          <span>Verificar</span>
                        </button>
                      );
                    })()}

                    {onGiftPlayer && (
                      <button
                        type="button"
                        disabled={isBusyRow}
                        onClick={() =>
                          setGiftComposerUid((prev) =>
                            prev === player.uid ? null : player.uid
                          )
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-white bg-[#DB2777] hover:bg-[#BE185D] rounded-md transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <Gift className="w-3.5 h-3.5" />
                        <span>AddGift</span>
                      </button>
                    )}

                    {!isOwnerRow && (
                      <>
                        <button
                          type="button"
                          disabled={isBusyRow}
                          onClick={async () => {
                            setPlayerActionUid(player.uid);
                            try {
                              const res = await onWarnPlayer(
                                actionTarget,
                                quickWarnNote
                              );
                              emitFeedback('warn', res);
                              if (res.ok) {
                                onNotify?.(
                                  `Advertencia enviada a ${player.displayName}`
                                );
                              }
                            } finally {
                              setPlayerActionUid(null);
                            }
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-white bg-[#D97706] hover:bg-[#B45309] rounded-md transition-colors cursor-pointer disabled:opacity-50"
                        >
                          <AlertTriangle className="w-3.5 h-3.5" />
                          <span>Advertir</span>
                        </button>

                        {activeWarning?.active && (
                          <button
                            type="button"
                            disabled={isBusyRow}
                            onClick={async () => {
                              setPlayerActionUid(player.uid);
                              try {
                                await onToggleWarningActive(
                                  activeWarning.warnId,
                                  false
                                );
                                onNotify?.(
                                  `Advertencia retirada a ${player.displayName}`
                                );
                              } finally {
                                setPlayerActionUid(null);
                              }
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#121417] bg-[#F5F6F8] hover:bg-[#EAECEF] rounded-md transition-colors cursor-pointer disabled:opacity-50"
                          >
                            <span>Retirar aviso</span>
                          </button>
                        )}

                        {activeBan?.active ? (
                          <button
                            type="button"
                            disabled={isBusyRow}
                            onClick={async () => {
                              setPlayerActionUid(player.uid);
                              try {
                                await onToggleBanActive(
                                  activeBan.banId,
                                  false
                                );
                                onNotify?.(`${player.displayName} desbaneado`);
                              } finally {
                                setPlayerActionUid(null);
                              }
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#059669] bg-[#ECFDF5] hover:bg-[#D1FAE5] rounded-md transition-colors cursor-pointer disabled:opacity-50"
                          >
                            <ShieldCheck className="w-3.5 h-3.5" />
                            <span>Desbanear</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={isBusyRow}
                            onClick={async () => {
                              setPlayerActionUid(player.uid);
                              try {
                                const res = await onBanPlayer(
                                  actionTarget,
                                  quickBanNote
                                );
                                emitFeedback('ban', res);
                                if (res.ok) {
                                  onNotify?.(
                                    `AddBan aplicado a ${player.displayName}`
                                  );
                                }
                              } finally {
                                setPlayerActionUid(null);
                              }
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-white bg-[#DC2626] hover:bg-[#B91C1C] rounded-md transition-colors cursor-pointer disabled:opacity-50"
                          >
                            <Ban className="w-3.5 h-3.5" />
                            <span>AddBan</span>
                          </button>
                        )}

                        {emailLower && !isListedAdmin && (
                          <button
                            type="button"
                            disabled={isBusyRow}
                            onClick={() => {
                              onUpdateConfig({
                                ...adminConfig,
                                adminUsers: [
                                  ...adminConfig.adminUsers,
                                  emailLower,
                                ],
                              });
                              onNotify?.(
                                `${emailLower} agregado como administrador`
                              );
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#2563EB] bg-[#EFF6FF] hover:bg-[#DBEAFE] rounded-md transition-colors cursor-pointer disabled:opacity-50"
                          >
                            <UserPlus className="w-3.5 h-3.5" />
                            <span>+ Admin</span>
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>

                {onGiftPlayer && isGiftOpen && (
                  <div className="p-3 rounded-lg bg-[#FDF2F8] border border-[#FBCFE8] space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#9D174D]">
                        Regalar a {player.displayName}
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          disabled={isBusyRow}
                          onClick={() =>
                            void sendPresetGift(
                              actionTarget,
                              player.uid,
                              player.displayName,
                              {
                                points: 1000,
                                freeHints: 2,
                                streakShields: 1,
                                eliminators: 1,
                                xp: 150,
                                unlockVip: false,
                                unlockLiveDelta: false,
                                unlockAdmin: false,
                                message:
                                  inlineGiftMessage.trim() ||
                                  '¡Regalo de apoyo para tus próximas partidas!',
                              }
                            )
                          }
                          className="px-2.5 py-1 text-[11px] font-semibold bg-white border border-[#F9A8D4] text-[#9D174D] hover:bg-[#FCE7F3] rounded-md cursor-pointer"
                        >
                          1,000 pts + Objetos
                        </button>
                        <button
                          type="button"
                          disabled={isBusyRow}
                          onClick={() =>
                            void sendPresetGift(
                              actionTarget,
                              player.uid,
                              player.displayName,
                              {
                                points: 5000,
                                freeHints: 5,
                                streakShields: 3,
                                eliminators: 3,
                                xp: 500,
                                unlockVip: true,
                                unlockLiveDelta: true,
                                unlockAdmin: false,
                                message:
                                  inlineGiftMessage.trim() ||
                                  '¡Regalo VIP especial del propietario!',
                              }
                            )
                          }
                          className="px-2.5 py-1 text-[11px] font-semibold bg-white border border-[#F9A8D4] text-[#9D174D] hover:bg-[#FCE7F3] rounded-md cursor-pointer"
                        >
                          VIP + 5,000 pts
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                      <input
                        type="number"
                        min={1}
                        max={1000000}
                        value={inlineGiftPoints}
                        onChange={(e) => setInlineGiftPoints(e.target.value)}
                        placeholder="Puntos"
                        aria-label="Puntos a regalar"
                        className="sm:col-span-3 px-2.5 py-1.5 text-xs bg-white border border-[#F9A8D4] rounded-md text-[#121417]"
                      />
                      <input
                        type="text"
                        maxLength={250}
                        value={inlineGiftMessage}
                        onChange={(e) => setInlineGiftMessage(e.target.value)}
                        placeholder="Mensaje del regalo (opcional)"
                        aria-label="Mensaje del regalo"
                        className="sm:col-span-6 px-2.5 py-1.5 text-xs bg-white border border-[#F9A8D4] rounded-md text-[#121417]"
                      />
                      <button
                        type="button"
                        disabled={isBusyRow}
                        onClick={() => {
                          const pts = Math.min(
                            1000000,
                            Math.max(10, Math.round(Number(inlineGiftPoints) || 500))
                          );
                          void sendPresetGift(
                            actionTarget,
                            player.uid,
                            player.displayName,
                            {
                              points: pts,
                              freeHints: 1,
                              streakShields: 0,
                              eliminators: 0,
                              xp: 100,
                              unlockVip: false,
                              unlockLiveDelta: false,
                              unlockAdmin: false,
                              message:
                                inlineGiftMessage.trim() ||
                                '¡Un regalo especial del propietario para ti!',
                            }
                          );
                        }}
                        className="sm:col-span-3 inline-flex items-center justify-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-[#DB2777] hover:bg-[#BE185D] rounded-md cursor-pointer disabled:opacity-50"
                      >
                        <Gift className="w-3.5 h-3.5" />
                        <span>Enviar regalo</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

