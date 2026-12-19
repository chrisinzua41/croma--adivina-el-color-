import type { User } from 'firebase/auth';
import {
  Check,
  Crown,
  Globe,
  MessageCircle,
  RefreshCw,
  Search,
  Send,
  Snowflake,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { getFriendPairId } from '../firebase';
import type {
  ChatMessage,
  FriendRequest,
  PublicPlayerProfile,
  SocialTab,
  VerifiedPlayerEntry,
} from '../types/game';
import { findVerifiedPlayer } from '../utils/verification';
import { GoogleGLogo } from './GoogleGLogo';
import { VerificationBadge } from './VerificationBadge';

interface SocialViewProps {
  authUser: User | null;
  authBusy: boolean;
  isSupremeOwner: boolean;
  activeTab: SocialTab;
  onTabChange: (tab: SocialTab) => void;
  publicPlayers: PublicPlayerProfile[];
  publicPlayersLoading: boolean;
  onRefreshPublicPlayers: () => Promise<void>;
  friendRequests: FriendRequest[];
  activeChatRoomId: string;
  onSelectChatRoom: (roomId: string) => void;
  chatMessages: ChatMessage[];
  onSendChatMessage: (roomId: string, text: string) => Promise<void>;
  onSendFriendRequest: (target: {
    uid: string;
    displayName: string;
    photoURL?: string;
  }) => Promise<{ ok: boolean; message: string }>;
  onAcceptFriendRequest: (request: FriendRequest) => Promise<void>;
  onRejectFriendRequest: (request: FriendRequest) => Promise<void>;
  onDeleteFriendRequest: (requestId: string) => Promise<void>;
  onSignInGoogle: () => void;
  verifiedPlayers?: VerifiedPlayerEntry[];
}

interface ResolvedFriend {
  requestId: string;
  uid: string;
  name: string;
  photoURL: string;
  roomId: string;
}

export function SocialView({
  authUser,
  authBusy,
  isSupremeOwner,
  activeTab,
  onTabChange,
  publicPlayers,
  publicPlayersLoading,
  onRefreshPublicPlayers,
  friendRequests,
  activeChatRoomId,
  onSelectChatRoom,
  chatMessages,
  onSendChatMessage,
  onSendFriendRequest,
  onAcceptFriendRequest,
  onRejectFriendRequest,
  onDeleteFriendRequest,
  onSignInGoogle,
  verifiedPlayers = [],
}: SocialViewProps) {
  const [messageInput, setMessageInput] = useState('');
  const [sendingMsg, setSendingMsg] = useState(false);
  const [playerSearch, setPlayerSearch] = useState('');
  const [busyUid, setBusyUid] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(
    null
  );
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const incomingPending = useMemo(
    () =>
      authUser
        ? friendRequests.filter(
            (r) => r.status === 'pending' && r.toUid === authUser.uid
          )
        : [],
    [friendRequests, authUser]
  );

  const outgoingPending = useMemo(
    () =>
      authUser
        ? friendRequests.filter(
            (r) => r.status === 'pending' && r.fromUid === authUser.uid
          )
        : [],
    [friendRequests, authUser]
  );

  const friends = useMemo<ResolvedFriend[]>(() => {
    if (!authUser) return [];
    return friendRequests
      .filter((r) => r.status === 'accepted')
      .map((r) => {
        const isSender = r.fromUid === authUser.uid;
        return {
          requestId: r.requestId,
          uid: isSender ? r.toUid : r.fromUid,
          name: isSender ? r.toName : r.fromName,
          photoURL: isSender ? r.toPhotoURL : r.fromPhotoURL,
          roomId: r.requestId,
        };
      });
  }, [friendRequests, authUser]);

  const activeFriend = useMemo(
    () => friends.find((f) => f.roomId === activeChatRoomId) ?? null,
    [friends, activeChatRoomId]
  );

  const requestByPairId = useMemo(() => {
    const map = new Map<string, FriendRequest>();
    for (const req of friendRequests) {
      map.set(req.requestId, req);
    }
    return map;
  }, [friendRequests]);

  const filteredPlayers = useMemo(() => {
    const q = playerSearch.trim().toLowerCase();
    return publicPlayers.filter((p) => {
      if (authUser && p.uid === authUser.uid) return false;
      if (!q) return true;
      return p.displayName.toLowerCase().includes(q);
    });
  }, [publicPlayers, playerSearch, authUser]);

  useEffect(() => {
    if (activeTab !== 'chat') return;
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, activeTab, activeChatRoomId]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authUser) return;
    const trimmed = messageInput.trim();
    if (!trimmed) return;
    setSendingMsg(true);
    setFeedback(null);
    try {
      await onSendChatMessage(activeChatRoomId, trimmed);
      setMessageInput('');
    } catch {
      setFeedback({
        ok: false,
        text: 'No se pudo enviar el mensaje. Inténtalo de nuevo.',
      });
    } finally {
      setSendingMsg(false);
    }
  };

  if (!authUser) {
    return (
      <main className="max-w-[760px] w-full mx-auto px-4 sm:px-6 py-12">
        <div className="bg-white border-2 border-[#C6DDD3] rounded-2xl p-8 text-center space-y-5 shadow-sm">
          <div className="w-12 h-12 rounded-xl bg-[#ECFDF5] text-[#0F5132] flex items-center justify-center mx-auto">
            <MessageCircle className="w-6 h-6" />
          </div>
          <div className="space-y-2 max-w-[460px] mx-auto">
            <h1 className="text-2xl font-bold text-[#0B3B2E]">
              Chat y Amigos
            </h1>
            <p className="text-sm text-[#3F594E] leading-relaxed">
              Inicia sesión con Google para chatear en tiempo real con otros
              jugadores, enviar solicitudes de amistad y conversar por mensajes
              privados.
            </p>
          </div>
          <button
            type="button"
            disabled={authBusy}
            onClick={onSignInGoogle}
            className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-xl bg-[#0F5132] hover:bg-[#0B3B2E] text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50"
          >
            <GoogleGLogo className="w-4 h-4 shrink-0" />
            <span>
              {authBusy ? 'Conectando...' : 'Iniciar sesión con Google'}
            </span>
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-[1080px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#C6DDD3] pb-5">
        <div className="space-y-1">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#B91C1C]">
            <Snowflake className="w-3.5 h-3.5" />
            <span>Edición Navidad · Comunidad en vivo</span>
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0B3B2E] flex items-center gap-2.5">
            <Users className="w-7 h-7 text-[#0F5132]" />
            <span>Chat y Amigos</span>
          </h1>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              {
                id: 'chat',
                label: 'Chat',
                icon: <MessageCircle className="w-3.5 h-3.5" />,
                badge: 0,
              },
              {
                id: 'friends',
                label: 'Amigos',
                icon: <UserCheck className="w-3.5 h-3.5" />,
                badge: friends.length,
              },
              {
                id: 'requests',
                label: 'Solicitudes',
                icon: <UserPlus className="w-3.5 h-3.5" />,
                badge: incomingPending.length,
                alert: incomingPending.length > 0,
              },
              {
                id: 'players',
                label: 'Jugadores',
                icon: <Users className="w-3.5 h-3.5" />,
                badge: filteredPlayers.length,
              },
            ] as Array<{
              id: SocialTab;
              label: string;
              icon: React.ReactNode;
              badge: number;
              alert?: boolean;
            }>
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  onTabChange(tab.id);
                  if (tab.id === 'players' && publicPlayers.length === 0) {
                    void onRefreshPublicPlayers();
                  }
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0B3B2E] text-[#FBBF24] border-[#0B3B2E]'
                    : 'bg-white text-[#3F594E] border-[#C6DDD3] hover:border-[#0F5132] hover:text-[#0B3B2E]'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
                {tab.badge > 0 && (
                  <span
                    className={`px-1.5 py-0.5 rounded font-mono text-[10px] font-bold leading-none ${
                      tab.alert
                        ? 'bg-[#B91C1C] text-white'
                        : active
                        ? 'bg-[#0F5132] text-[#FBBF24]'
                        : 'bg-[#ECFDF5] text-[#0F5132]'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {feedback && (
        <div
          className={`px-4 py-2.5 rounded-xl text-xs font-medium border flex items-center justify-between gap-2 ${
            feedback.ok
              ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
              : 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
          }`}
        >
          <span>{feedback.text}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-current opacity-70 hover:opacity-100 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* CHAT TAB */}
      {activeTab === 'chat' && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          {/* Room selector sidebar */}
          <aside className="md:col-span-4 bg-white border border-[#C6DDD3] rounded-2xl overflow-hidden flex flex-col max-h-[540px]">
            <div className="px-4 py-3 bg-[#0B3B2E] text-white text-xs font-bold uppercase tracking-wider flex items-center justify-between">
              <span>Salas de chat</span>
              <span className="text-[#FBBF24] font-mono">
                {1 + friends.length}
              </span>
            </div>
            <div className="divide-y divide-[#ECF3F0] overflow-y-auto flex-1">
              <button
                type="button"
                onClick={() => onSelectChatRoom('global')}
                className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors cursor-pointer ${
                  activeChatRoomId === 'global'
                    ? 'bg-[#ECFDF5] text-[#0B3B2E]'
                    : 'hover:bg-[#F7FAF8] text-[#121417]'
                }`}
              >
                <div className="w-9 h-9 rounded-full bg-[#0F5132] text-[#FBBF24] flex items-center justify-center shrink-0">
                  <Globe className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold truncate">Chat Global</p>
                  <p className="text-[11px] text-[#3F594E] truncate">
                    Todos los jugadores conectados
                  </p>
                </div>
              </button>

              {friends.map((friend) => {
                const isSelected = activeChatRoomId === friend.roomId;
                return (
                  <button
                    key={friend.roomId}
                    type="button"
                    onClick={() => onSelectChatRoom(friend.roomId)}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#ECFDF5] text-[#0B3B2E]'
                        : 'hover:bg-[#F7FAF8] text-[#121417]'
                    }`}
                  >
                    {friend.photoURL ? (
                      <img
                        src={friend.photoURL}
                        alt={friend.name}
                        referrerPolicy="no-referrer"
                        className="w-9 h-9 rounded-full object-cover border border-[#C6DDD3] shrink-0"
                      />
                    ) : (
                      <div className="w-9 h-9 rounded-full bg-[#B91C1C] text-white text-xs font-bold flex items-center justify-center shrink-0">
                        {(friend.name[0] || 'A').toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold truncate flex items-center gap-1">
                        <span className="truncate">{friend.name}</span>
                        <VerificationBadge
                          badge={findVerifiedPlayer(verifiedPlayers, {
                            uid: friend.uid,
                            displayName: friend.name,
                          })}
                          size="xs"
                        />
                      </p>
                      <p className="text-[11px] text-[#0F5132] truncate">
                        Chat privado de amigos
                      </p>
                    </div>
                  </button>
                );
              })}

              {friends.length === 0 && (
                <div className="p-4 text-center space-y-2">
                  <p className="text-xs text-[#3F594E]">
                    Añade amigos desde la pestaña Jugadores para abrir chats
                    privados.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onTabChange('players');
                      void onRefreshPublicPlayers();
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0F5132] hover:bg-[#0B3B2E] text-white text-xs font-semibold cursor-pointer"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>Buscar amigos</span>
                  </button>
                </div>
              )}
            </div>
          </aside>

          {/* Chat messages panel */}
          <section className="md:col-span-8 bg-white border border-[#C6DDD3] rounded-2xl overflow-hidden flex flex-col h-[540px]">
            <div className="px-4 py-3 bg-[#0B1F1A] text-white flex items-center justify-between gap-3 border-b border-[#0F5132]">
              <div className="flex items-center gap-2.5 min-w-0">
                {activeFriend ? (
                  <>
                    <MessageCircle className="w-4 h-4 text-[#FBBF24] shrink-0" />
                    <span className="font-bold text-sm truncate">
                      {activeFriend.name}
                    </span>
                    <VerificationBadge
                      badge={findVerifiedPlayer(verifiedPlayers, {
                        uid: activeFriend.uid,
                        displayName: activeFriend.name,
                      })}
                      size="xs"
                      onDark
                    />
                    <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#0F5132] text-[#A7F3D0]">
                      Privado
                    </span>
                  </>
                ) : (
                  <>
                    <Globe className="w-4 h-4 text-[#FBBF24] shrink-0" />
                    <span className="font-bold text-sm truncate">
                      Chat Global
                    </span>
                    <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#0F5132] text-[#FBBF24]">
                      En vivo
                    </span>
                  </>
                )}
              </div>
              <span className="text-[11px] font-mono text-[#9AC2B3] shrink-0">
                {chatMessages.length} msg
              </span>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F7FAF8]">
              {chatMessages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-2 text-[#3F594E]">
                  <MessageCircle className="w-8 h-8 text-[#9AC2B3]" />
                  <p className="text-sm font-medium">
                    Aún no hay mensajes aquí.
                  </p>
                  <p className="text-xs">
                    ¡Sé el primero en saludar en{' '}
                    {activeFriend ? activeFriend.name : 'el chat global'}!
                  </p>
                </div>
              ) : (
                chatMessages.map((msg) => {
                  const isMine = msg.senderUid === authUser.uid;
                  const timeStr = msg.createdAtMs
                    ? new Date(msg.createdAtMs).toLocaleTimeString('es-ES', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })
                    : '';
                  return (
                    <div
                      key={msg.messageId}
                      className={`flex items-end gap-2 ${
                        isMine ? 'flex-row-reverse' : 'flex-row'
                      }`}
                    >
                      {msg.senderPhotoURL ? (
                        <img
                          src={msg.senderPhotoURL}
                          alt={msg.senderName}
                          referrerPolicy="no-referrer"
                          className="w-7 h-7 rounded-full object-cover border border-[#C6DDD3] shrink-0"
                        />
                      ) : (
                        <div className="w-7 h-7 rounded-full bg-[#0F5132] text-[#FBBF24] text-[10px] font-bold flex items-center justify-center shrink-0">
                          {(msg.senderName[0] || 'J').toUpperCase()}
                        </div>
                      )}
                      <div
                        className={`max-w-[78%] rounded-2xl px-3.5 py-2 shadow-xs border ${
                          isMine
                            ? 'bg-[#0F5132] text-white border-[#0B3B2E] rounded-br-sm'
                            : 'bg-white text-[#121417] border-[#D7E6DF] rounded-bl-sm'
                        }`}
                      >
                        <div
                          className={`flex items-center gap-1.5 text-[10px] mb-0.5 ${
                            isMine ? 'text-[#A7F3D0]' : 'text-[#3F594E]'
                          }`}
                        >
                          <span className="font-bold truncate max-w-[140px]">
                            {msg.senderName}
                          </span>
                          <VerificationBadge
                            badge={findVerifiedPlayer(verifiedPlayers, {
                              uid: msg.senderUid,
                              displayName: msg.senderName,
                            })}
                            size="xs"
                            onDark={isMine}
                          />
                          {msg.senderIsOwner && (
                            <span className="inline-flex items-center gap-0.5 px-1 py-0.2 rounded bg-[#B91C1C] text-[#FDE68A] font-bold uppercase text-[9px]">
                              <Crown className="w-2.5 h-2.5" />
                              Owner
                            </span>
                          )}
                          <span className="font-mono opacity-80">
                            Nv.{msg.senderLevel}
                          </span>
                          {timeStr && (
                            <span className="font-mono opacity-75 ml-auto">
                              {timeStr}
                            </span>
                          )}
                        </div>
                        <p className="text-sm leading-snug break-words whitespace-pre-wrap">
                          {msg.text}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            <form
              onSubmit={handleSendMessage}
              className="p-3 bg-white border-t border-[#C6DDD3] flex items-center gap-2"
            >
              <input
                type="text"
                maxLength={400}
                value={messageInput}
                onChange={(e) => setMessageInput(e.target.value)}
                placeholder={`Escribe un mensaje para ${
                  activeFriend ? activeFriend.name : 'todos'
                }...`}
                aria-label="Escribir mensaje en el chat"
                className="flex-1 min-w-0 px-3.5 py-2.5 text-sm bg-[#F4F8F6] border border-[#C6DDD3] rounded-xl text-[#121417] placeholder-[#6B857B] focus:outline-none focus:border-[#0F5132]"
              />
              <button
                type="submit"
                disabled={sendingMsg || !messageInput.trim()}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed shrink-0"
              >
                <Send className="w-4 h-4" />
                <span className="hidden sm:inline">Enviar</span>
              </button>
            </form>
          </section>
        </div>
      )}

      {/* FRIENDS TAB */}
      {activeTab === 'friends' && (
        <section className="bg-white border border-[#C6DDD3] rounded-2xl overflow-hidden shadow-sm">
          <div className="px-5 py-3.5 bg-[#0B3B2E] text-white flex items-center justify-between text-xs font-bold uppercase tracking-wider">
            <span>Tus amigos</span>
            <span className="text-[#FBBF24] font-mono">
              {friends.length}
            </span>
          </div>

          {friends.length === 0 ? (
            <div className="p-10 text-center space-y-3 text-[#3F594E]">
              <UserCheck className="w-8 h-8 mx-auto text-[#9AC2B3]" />
              <p className="text-sm font-medium">
                Todavía no tienes amigos agregados.
              </p>
              <button
                type="button"
                onClick={() => {
                  onTabChange('players');
                  void onRefreshPublicPlayers();
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0F5132] hover:bg-[#0B3B2E] text-white text-xs font-semibold cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Ver lista de jugadores</span>
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#ECF3F0]">
              {friends.map((friend) => (
                <div
                  key={friend.requestId}
                  className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {friend.photoURL ? (
                      <img
                        src={friend.photoURL}
                        alt={friend.name}
                        referrerPolicy="no-referrer"
                        className="w-10 h-10 rounded-full object-cover border border-[#C6DDD3] shrink-0"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-[#0F5132] text-[#FBBF24] text-sm font-bold flex items-center justify-center shrink-0">
                        {(friend.name[0] || 'A').toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#0B3B2E] truncate flex items-center gap-1.5">
                        <span className="truncate">{friend.name}</span>
                        <VerificationBadge
                          badge={findVerifiedPlayer(verifiedPlayers, {
                            uid: friend.uid,
                            displayName: friend.name,
                          })}
                          size="xs"
                        />
                      </p>
                      <p className="text-xs text-[#059669]">Amigos</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectChatRoom(friend.roomId);
                        onTabChange('chat');
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0F5132] hover:bg-[#0B3B2E] text-white text-xs font-semibold cursor-pointer"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Chatear</span>
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await onDeleteFriendRequest(friend.requestId);
                        if (activeChatRoomId === friend.roomId) {
                          onSelectChatRoom('global');
                        }
                        setFeedback({
                          ok: true,
                          text: `${friend.name} fue eliminado de tus amigos.`,
                        });
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[#B91C1C] text-xs font-semibold cursor-pointer"
                      title="Eliminar amigo"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Eliminar</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* REQUESTS TAB */}
      {activeTab === 'requests' && (
        <div className="space-y-5">
          {/* Incoming */}
          <section className="bg-white border border-[#C6DDD3] rounded-2xl overflow-hidden shadow-sm">
            <div className="px-5 py-3.5 bg-[#0B3B2E] text-white flex items-center justify-between text-xs font-bold uppercase tracking-wider">
              <span>Solicitudes recibidas</span>
              <span className="text-[#FBBF24] font-mono">
                {incomingPending.length}
              </span>
            </div>
            {incomingPending.length === 0 ? (
              <p className="p-6 text-center text-sm text-[#3F594E]">
                No tienes solicitudes pendientes.
              </p>
            ) : (
              <div className="divide-y divide-[#ECF3F0]">
                {incomingPending.map((req) => (
                  <div
                    key={req.requestId}
                    className="px-5 py-4 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {req.fromPhotoURL ? (
                        <img
                          src={req.fromPhotoURL}
                          alt={req.fromName}
                          referrerPolicy="no-referrer"
                          className="w-10 h-10 rounded-full object-cover border-2 border-[#FBBF24] shrink-0"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-[#0F5132] text-[#FBBF24] text-sm font-bold flex items-center justify-center shrink-0">
                          {(req.fromName[0] || 'J').toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#0B3B2E] flex flex-wrap items-center gap-1">
                          <span>Este</span>
                          <span className="text-[#B91C1C] inline-flex items-center gap-1">
                            <span>{req.fromName}</span>
                            <VerificationBadge
                              badge={findVerifiedPlayer(verifiedPlayers, {
                                uid: req.fromUid,
                                displayName: req.fromName,
                              })}
                              size="xs"
                            />
                          </span>
                          <span>quiere ser tu amigo</span>
                        </p>
                        <p className="text-xs text-[#3F594E]">
                          Elige si deseas aceptarlo o rechazarlo.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => void onAcceptFriendRequest(req)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0F5132] hover:bg-[#0B3B2E] text-white text-xs font-bold cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Aceptar</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void onRejectFriendRequest(req)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#B91C1C] hover:bg-[#991B1B] text-white text-xs font-bold cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Rechazar</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Outgoing */}
          <section className="bg-white border border-[#C6DDD3] rounded-2xl overflow-hidden shadow-sm">
            <div className="px-5 py-3.5 bg-[#123027] text-white flex items-center justify-between text-xs font-bold uppercase tracking-wider">
              <span>Solicitudes enviadas</span>
              <span className="text-[#FBBF24] font-mono">
                {outgoingPending.length}
              </span>
            </div>
            {outgoingPending.length === 0 ? (
              <p className="p-6 text-center text-sm text-[#3F594E]">
                No has enviado solicitudes pendientes.
              </p>
            ) : (
              <div className="divide-y divide-[#ECF3F0]">
                {outgoingPending.map((req) => (
                  <div
                    key={req.requestId}
                    className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {req.toPhotoURL ? (
                        <img
                          src={req.toPhotoURL}
                          alt={req.toName}
                          referrerPolicy="no-referrer"
                          className="w-9 h-9 rounded-full object-cover border border-[#C6DDD3] shrink-0"
                        />
                      ) : (
                        <div className="w-9 h-9 rounded-full bg-[#E6F2EC] text-[#0B3B2E] text-xs font-bold flex items-center justify-center shrink-0">
                          {(req.toName[0] || 'J').toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#121417] truncate">
                          {req.toName}
                        </p>
                        <p className="text-xs text-[#D97706]">
                          Esperando respuesta...
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => void onDeleteFriendRequest(req.requestId)}
                      className="px-3 py-1.5 rounded-lg bg-[#F4F8F6] hover:bg-[#FEE2E2] text-[#B91C1C] text-xs font-semibold cursor-pointer"
                    >
                      Cancelar
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* PLAYERS TAB */}
      {activeTab === 'players' && (
        <section className="bg-white border border-[#C6DDD3] rounded-2xl overflow-hidden shadow-sm">
          <div className="px-5 py-3.5 bg-[#0B3B2E] text-white flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
              <Users className="w-4 h-4 text-[#FBBF24]" />
              <span>Jugadores ({filteredPlayers.length})</span>
            </div>
            <button
              type="button"
              disabled={publicPlayersLoading}
              onClick={() => void onRefreshPublicPlayers()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0F5132] hover:bg-[#156C43] text-[#FBBF24] text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${
                  publicPlayersLoading ? 'animate-spin' : ''
                }`}
              />
              <span>Actualizar</span>
            </button>
          </div>

          <div className="p-4 border-b border-[#ECF3F0] bg-[#F7FAF8]">
            <div className="relative max-w-[420px]">
              <Search className="w-4 h-4 text-[#6B857B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={playerSearch}
                onChange={(e) => setPlayerSearch(e.target.value)}
                placeholder="Buscar jugador por nombre..."
                aria-label="Buscar jugador"
                className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#C6DDD3] rounded-lg text-[#121417] placeholder-[#6B857B] focus:outline-none focus:border-[#0F5132]"
              />
            </div>
          </div>

          {publicPlayersLoading && filteredPlayers.length === 0 ? (
            <p className="p-8 text-center text-sm text-[#3F594E]">
              Cargando jugadores...
            </p>
          ) : filteredPlayers.length === 0 ? (
            <div className="p-8 text-center space-y-1.5 text-[#3F594E]">
              <p className="text-sm font-medium">
                {publicPlayers.length <= 1
                  ? 'Aún no hay otros jugadores conectados en la lista.'
                  : 'Ningún jugador coincide con tu búsqueda.'}
              </p>
              <p className="text-xs">
                Cuando otros jugadores inicien sesión con Google aparecerán aquí
                para añadirlos como amigos.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#ECF3F0]">
              {filteredPlayers.map((player) => {
                const pairId = getFriendPairId(authUser.uid, player.uid);
                const relation = requestByPairId.get(pairId);
                const isBusy = busyUid === player.uid;

                return (
                  <div
                    key={player.uid}
                    className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {player.photoURL ? (
                        <img
                          src={player.photoURL}
                          alt={player.displayName}
                          referrerPolicy="no-referrer"
                          className="w-10 h-10 rounded-full object-cover border border-[#C6DDD3] shrink-0"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-[#0F5132] text-[#FBBF24] text-sm font-bold flex items-center justify-center shrink-0">
                          {(player.displayName[0] || 'J').toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#0B3B2E] truncate flex items-center gap-1.5">
                          <span className="truncate">{player.displayName}</span>
                          <VerificationBadge
                            badge={findVerifiedPlayer(verifiedPlayers, {
                              uid: player.uid,
                              displayName: player.displayName,
                            })}
                            size="sm"
                          />
                          {isSupremeOwner && (
                            <span className="text-[10px] font-mono text-[#5A6270] font-normal">
                              Nv.{player.level}
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-[#3F594E] font-mono tabular-nums">
                          Nivel {player.level} · Récord{' '}
                          {player.bestScore.toLocaleString('es-ES')} pts ·{' '}
                          {player.gamesPlayed} part.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {relation?.status === 'accepted' ? (
                        <button
                          type="button"
                          onClick={() => {
                            onSelectChatRoom(relation.requestId);
                            onTabChange('chat');
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#ECFDF5] hover:bg-[#D1FAE5] text-[#065F46] border border-[#A7F3D0] text-xs font-semibold cursor-pointer"
                        >
                          <UserCheck className="w-3.5 h-3.5" />
                          <span>Amigos · Chatear</span>
                        </button>
                      ) : relation?.status === 'pending' &&
                        relation.fromUid === authUser.uid ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A] text-xs font-semibold">
                          Solicitud enviada
                        </span>
                      ) : relation?.status === 'pending' &&
                        relation.toUid === authUser.uid ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => void onAcceptFriendRequest(relation)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0F5132] hover:bg-[#0B3B2E] text-white text-xs font-bold cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Aceptar</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => void onRejectFriendRequest(relation)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#B91C1C] hover:bg-[#991B1B] text-white text-xs font-bold cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                            <span>Rechazar</span>
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={async () => {
                            setBusyUid(player.uid);
                            try {
                              const res = await onSendFriendRequest(player);
                              setFeedback({ ok: res.ok, text: res.message });
                            } finally {
                              setBusyUid(null);
                            }
                          }}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#B91C1C] hover:bg-[#991B1B] text-white text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
                        >
                          <UserPlus className="w-3.5 h-3.5" />
                          <span>{isBusy ? 'Enviando...' : 'Añadir amigo'}</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}
    </main>
  );
}
