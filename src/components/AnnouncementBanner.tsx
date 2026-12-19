import { AlertCircle, Megaphone, X } from 'lucide-react';
import type { AnnouncementTone } from '../types/game';

interface AnnouncementBannerProps {
  text: string;
  tone: AnnouncementTone;
  onDismiss: () => void;
}

export function AnnouncementBanner({
  text,
  tone,
  onDismiss,
}: AnnouncementBannerProps) {
  const toneClasses =
    tone === 'alert'
      ? 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
      : tone === 'highlight'
      ? 'bg-[#121417] border-[#121417] text-white'
      : 'bg-white border-[#E2E5EA] text-[#121417]';

  const labelText =
    tone === 'alert' ? 'Aviso importante' : tone === 'highlight' ? 'Anuncio' : 'Aviso';

  return (
    <div className={`border-b ${toneClasses}`}>
      <div className="max-w-[1140px] mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 min-w-0 text-xs sm:text-sm">
          {tone === 'alert' ? (
            <AlertCircle className="w-4 h-4 shrink-0" />
          ) : (
            <Megaphone className="w-4 h-4 shrink-0" />
          )}
          <p className="truncate sm:whitespace-normal">
            <strong className="font-semibold mr-1.5">{labelText}:</strong>
            <span>{text}</span>
          </p>
        </div>

        <button
          type="button"
          onClick={onDismiss}
          className="p-1 rounded-md opacity-75 hover:opacity-100 transition-opacity shrink-0 cursor-pointer"
          aria-label="Cerrar anuncio"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
