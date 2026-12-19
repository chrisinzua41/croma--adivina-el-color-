import { Check, Snowflake, UserPlus, X } from 'lucide-react';
import { useState } from 'react';
import type { FriendRequest, VerifiedPlayerEntry } from '../types/game';
import { findVerifiedPlayer } from '../utils/verification';
import { VerificationBadge } from './VerificationBadge';

interface FriendRequestModalProps {
  requests: FriendRequest[];
  verifiedPlayers?: VerifiedPlayerEntry[];
  onAccept: (request: FriendRequest) => Promise<void>;
  onReject: (request: FriendRequest) => Promise<void>;
  onDismiss: () => void;
}

export function FriendRequestModal({
  requests,
  verifiedPlayers = [],
  onAccept,
  onReject,
  onDismiss,
}: FriendRequestModalProps) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const current = requests[0];
  if (!current) return null;

  const isBusy = busyId === current.requestId;
  const senderInitial = (current.fromName.trim()[0] || 'J').toUpperCase();

  const handleAction = async (action: 'accept' | 'reject') => {
    setBusyId(current.requestId);
    try {
      if (action === 'accept') {
        await onAccept(current);
      } else {
        await onReject(current);
      }
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="friend-request-title"
      className="fixed inset-0 z-[65] flex items-center justify-center bg-black/55 backdrop-blur-[2px] p-4"
    >
      <div className="w-full max-w-[420px] bg-white border-2 border-[#0F5132] rounded-2xl shadow-2xl overflow-hidden animate-crate-reward">
        {/* Top festive header */}
        <div className="px-5 py-3 bg-[#0B3B2E] text-white flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#FBBF24]">
            <Snowflake className="w-3.5 h-3.5" />
            <span>Solicitud de amistad</span>
            {requests.length > 1 && (
              <span className="px-1.5 py-0.5 rounded bg-[#0F5132] text-[#ECFDF5] font-mono text-[10px]">
                1 / {requests.length}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Cerrar por ahora"
            className="p-1 rounded-md text-[#9AC2B3] hover:text-white hover:bg-[#0F5132] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 text-center space-y-5">
          <div className="flex flex-col items-center gap-3">
            <div className="relative">
              {current.fromPhotoURL ? (
                <img
                  src={current.fromPhotoURL}
                  alt={current.fromName}
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 rounded-full object-cover border-2 border-[#FBBF24] shadow-md"
                />
              ) : (
                <div className="w-16 h-16 rounded-full bg-[#0F5132] text-[#FBBF24] text-2xl font-bold flex items-center justify-center border-2 border-[#FBBF24] shadow-md">
                  {senderInitial}
                </div>
              )}
              <span className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-[#B91C1C] text-white flex items-center justify-center border-2 border-white">
                <UserPlus className="w-3 h-3" />
              </span>
            </div>

            <div className="space-y-1.5">
              <h2
                id="friend-request-title"
                className="text-lg font-bold text-[#0B3B2E] leading-snug"
              >
                Este{' '}
                <span className="text-[#B91C1C] inline-flex items-center gap-1 align-middle">
                  <span>{current.fromName}</span>
                  <VerificationBadge
                    badge={findVerifiedPlayer(verifiedPlayers, {
                      uid: current.fromUid,
                      displayName: current.fromName,
                    })}
                    size="sm"
                  />
                </span>{' '}
                quiere ser tu amigo
              </h2>
              <p className="text-xs text-[#3F594E]">
                ¿Aceptas o rechazas la solicitud de amistad de{' '}
                <strong className="text-[#121417]">{current.fromName}</strong>?
              </p>
            </div>
          </div>

          {/* Two clear options: Aceptar / Rechazar */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              disabled={isBusy}
              onClick={() => void handleAction('accept')}
              className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#0F5132] hover:bg-[#0B3B2E] text-white text-sm font-bold shadow-sm transition-colors cursor-pointer disabled:opacity-50"
            >
              <Check className="w-4 h-4" />
              <span>{isBusy ? 'Procesando...' : 'Aceptar'}</span>
            </button>
            <button
              type="button"
              disabled={isBusy}
              onClick={() => void handleAction('reject')}
              className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] text-white text-sm font-bold shadow-sm transition-colors cursor-pointer disabled:opacity-50"
            >
              <X className="w-4 h-4" />
              <span>{isBusy ? 'Procesando...' : 'Rechazar'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
