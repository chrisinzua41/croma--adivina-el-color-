import {
  CheckCircle2,
  Gift,
  Send,
  Users,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { FriendRequest, VerifiedPlayerEntry } from '../types/game';
import {
  GIFTABLE_SHOP_ITEMS,
  type GiftableShopItem,
} from '../utils/shopGifts';
import { findVerifiedPlayer } from '../utils/verification';
import { VerificationBadge } from './VerificationBadge';

export interface AcceptedFriendSummary {
  friendshipId: string;
  uid: string;
  displayName: string;
  photoURL: string;
}

interface ShopGiftModalProps {
  isSignedIn: boolean;
  currentUserUid?: string;
  pointsBalance: number;
  friendRequests: FriendRequest[];
  verifiedPlayers: VerifiedPlayerEntry[];
  initialItemId?: string | null;
  onSendGift: (payload: {
    friend: AcceptedFriendSummary;
    item: GiftableShopItem;
    message: string;
  }) => Promise<{ ok: boolean; message: string }>;
  onOpenSocial?: () => void;
  onSignInGoogle?: () => void;
  onClose: () => void;
}

export function ShopGiftModal({
  isSignedIn,
  currentUserUid,
  pointsBalance,
  friendRequests,
  verifiedPlayers,
  initialItemId,
  onSendGift,
  onOpenSocial,
  onSignInGoogle,
  onClose,
}: ShopGiftModalProps) {
  const acceptedFriends = useMemo<AcceptedFriendSummary[]>(() => {
    if (!currentUserUid) return [];
    const seen = new Set<string>();
    const list: AcceptedFriendSummary[] = [];
    for (const req of friendRequests) {
      if (req.status !== 'accepted') continue;
      const isSender: boolean = req.fromUid === currentUserUid;
      const friendUid: string = isSender ? req.toUid : req.fromUid;
      if (!friendUid || friendUid === currentUserUid || seen.has(friendUid)) {
        continue;
      }
      seen.add(friendUid);
      list.push({
        friendshipId: req.requestId,
        uid: friendUid,
        displayName: (isSender ? req.toName : req.fromName) || 'Amigo',
        photoURL: (isSender ? req.toPhotoURL : req.fromPhotoURL) || '',
      });
    }
    return list;
  }, [friendRequests, currentUserUid]);

  const [selectedFriendUid, setSelectedFriendUid] = useState<string>(
    acceptedFriends[0]?.uid ?? ''
  );
  const [selectedItemId, setSelectedItemId] = useState<string>(
    initialItemId && GIFTABLE_SHOP_ITEMS.some((i) => i.id === initialItemId)
      ? initialItemId
      : GIFTABLE_SHOP_ITEMS[0].id
  );
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  useEffect(() => {
    if (!selectedFriendUid && acceptedFriends.length > 0) {
      setSelectedFriendUid(acceptedFriends[0].uid);
    }
  }, [acceptedFriends, selectedFriendUid]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const selectedFriend =
    acceptedFriends.find((f) => f.uid === selectedFriendUid) ?? null;
  const selectedItem =
    GIFTABLE_SHOP_ITEMS.find((i) => i.id === selectedItemId) ??
    GIFTABLE_SHOP_ITEMS[0];
  const canAfford = pointsBalance >= selectedItem.price;
  const remaining = Math.max(0, selectedItem.price - pointsBalance);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFriend || !canAfford || sending) return;
    setSending(true);
    setFeedback(null);
    try {
      const res = await onSendGift({
        friend: selectedFriend,
        item: selectedItem,
        message: message.trim() || `¡Un regalo especial para ti!`,
      });
      setFeedback(res);
      if (res.ok) {
        setMessage('');
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="shop-gift-modal-title"
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/55 backdrop-blur-[2px] p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[540px] max-h-[90vh] overflow-y-auto bg-white border-2 border-[#0F5132]/25 rounded-2xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-1.5 w-full holiday-stripe" aria-hidden="true" />
        <div className="p-5 sm:p-6 space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B91C1C]">
                <Gift className="w-3.5 h-3.5" />
                <span>Tienda · Regalar a un amigo</span>
              </p>
              <h2
                id="shop-gift-modal-title"
                className="text-xl font-bold text-[#121417]"
              >
                Envía un regalo sorpresa
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar ventana de regalo"
              className="p-1.5 rounded-lg text-[#5A6270] hover:text-[#121417] hover:bg-[#F5F6F8] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {!isSignedIn ? (
            <div className="bg-[#F5F6F8] border border-[#E2E5EA] rounded-xl p-5 text-center space-y-3">
              <p className="text-sm font-semibold text-[#121417]">
                Inicia sesión para enviar regalos a tus amigos
              </p>
              <p className="text-xs text-[#5A6270]">
                Los regalos llegan en tiempo real al buzón de tu amigo cuando se
                conecta.
              </p>
              {onSignInGoogle && (
                <button
                  type="button"
                  onClick={onSignInGoogle}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg cursor-pointer"
                >
                  Iniciar sesión con Google
                </button>
              )}
            </div>
          ) : acceptedFriends.length === 0 ? (
            <div className="bg-[#F5F6F8] border border-[#E2E5EA] rounded-xl p-5 text-center space-y-3">
              <Users className="w-7 h-7 mx-auto text-[#5A6270]" />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-[#121417]">
                  Aún no tienes amigos agregados
                </p>
                <p className="text-xs text-[#5A6270]">
                  Envía una solicitud de amistad y cuando la acepten podrás
                  regalarles puntos, pistas, combos o mejoras.
                </p>
              </div>
              {onOpenSocial && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenSocial();
                  }}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#0F5132] hover:bg-[#0B3B2E] rounded-lg cursor-pointer"
                >
                  Ir a Amigos y Chat
                </button>
              )}
            </div>
          ) : (
            <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
              {/* Step 1: Select Friend */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-[#121417]">
                  1. Elige a tu amigo
                </label>
                <div className="flex flex-wrap gap-2">
                  {acceptedFriends.map((friend) => {
                    const active = friend.uid === selectedFriendUid;
                    const verified = findVerifiedPlayer(verifiedPlayers, {
                      uid: friend.uid,
                      displayName: friend.displayName,
                    });
                    return (
                      <button
                        key={friend.uid}
                        type="button"
                        onClick={() => {
                          setSelectedFriendUid(friend.uid);
                          setFeedback(null);
                        }}
                        className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#0F5132] text-white border-[#0F5132]'
                            : 'bg-[#F5F6F8] text-[#121417] border-[#E2E5EA] hover:bg-[#EAECEF]'
                        }`}
                      >
                        {friend.photoURL ? (
                          <img
                            src={friend.photoURL}
                            alt={friend.displayName}
                            referrerPolicy="no-referrer"
                            className="w-5 h-5 rounded-full object-cover"
                          />
                        ) : (
                          <span className="w-5 h-5 rounded-full bg-black/15 flex items-center justify-center text-[10px] font-bold">
                            {friend.displayName.charAt(0).toUpperCase()}
                          </span>
                        )}
                        <span className="max-w-[140px] truncate">
                          {friend.displayName}
                        </span>
                        {verified && (
                          <VerificationBadge badge={verified} size="xs" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 2: Select Gift Item */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <label
                    htmlFor="gift-item-select"
                    className="font-semibold text-[#121417]"
                  >
                    2. Elige qué regalar
                  </label>
                  <span className="font-mono text-[#5A6270] tabular-nums">
                    Tu saldo: {pointsBalance.toLocaleString('es-ES')} pts
                  </span>
                </div>
                <select
                  id="gift-item-select"
                  value={selectedItemId}
                  onChange={(e) => {
                    setSelectedItemId(e.target.value);
                    setFeedback(null);
                  }}
                  className="w-full px-3 py-2.5 text-sm bg-[#F5F6F8] border border-[#E2E5EA] rounded-xl text-[#121417] focus:outline-none focus:border-[#121417]"
                >
                  <optgroup label="Puntos directos">
                    {GIFTABLE_SHOP_ITEMS.filter(
                      (i) => i.category === 'puntos'
                    ).map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.title} — {item.price.toLocaleString('es-ES')} pts
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Suministros y potenciadores">
                    {GIFTABLE_SHOP_ITEMS.filter(
                      (i) => i.category === 'consumible'
                    ).map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.title} — {item.price.toLocaleString('es-ES')} pts
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Combos especiales">
                    {GIFTABLE_SHOP_ITEMS.filter(
                      (i) => i.category === 'combo'
                    ).map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.title} — {item.price.toLocaleString('es-ES')} pts
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Mejoras permanentes">
                    {GIFTABLE_SHOP_ITEMS.filter(
                      (i) => i.category === 'mejora'
                    ).map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.title} — {item.price.toLocaleString('es-ES')} pts
                      </option>
                    ))}
                  </optgroup>
                </select>
                <p className="text-xs text-[#5A6270]">
                  {selectedItem.shortDesc}
                </p>
              </div>

              {/* Step 3: Optional message */}
              <div className="space-y-1.5">
                <label
                  htmlFor="gift-message-input"
                  className="text-xs font-semibold text-[#121417]"
                >
                  3. Mensaje para tu amigo (opcional)
                </label>
                <input
                  id="gift-message-input"
                  type="text"
                  maxLength={200}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Ej: ¡Para que sigas rompiendo récords!"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F5F6F8] border border-[#E2E5EA] rounded-xl text-[#121417] placeholder:text-[#6B7280] focus:outline-none focus:border-[#121417]"
                />
              </div>

              {feedback && (
                <div
                  className={`flex items-center gap-2 text-xs font-medium px-3.5 py-2.5 rounded-xl border ${
                    feedback.ok
                      ? 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]'
                      : 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]'
                  }`}
                >
                  {feedback.ok && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                  <span>{feedback.message}</span>
                </div>
              )}

              <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-[#ECEEF2]">
                <div className="text-xs tabular-nums">
                  <p className="text-[#5A6270]">Coste total</p>
                  <p className="text-base font-bold font-mono text-[#121417]">
                    {selectedItem.price.toLocaleString('es-ES')} pts
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={!selectedFriend || !canAfford || sending}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-[#B91C1C] hover:bg-[#991B1B] rounded-xl transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>
                    {sending
                      ? 'Enviando...'
                      : !canAfford
                      ? `Faltan ${remaining.toLocaleString('es-ES')} pts`
                      : `Enviar regalo a ${selectedFriend?.displayName ?? ''}`}
                  </span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
