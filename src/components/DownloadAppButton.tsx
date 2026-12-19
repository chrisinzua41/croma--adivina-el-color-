import { ArrowDownToLine, Check } from 'lucide-react';
import { useState } from 'react';

interface DownloadAppButtonProps {
  compact?: boolean;
}

export function DownloadAppButton({ compact = false }: DownloadAppButtonProps) {
  const [downloaded, setDownloaded] = useState(false);

  if (typeof window !== 'undefined' && window.location.protocol === 'file:') {
    return null;
  }

  const handleDownload = async () => {
    try {
      const response = await fetch('/croma-app.html');
      if (!response.ok) {
        throw new Error('No disponible');
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'croma.uy-Adivina-el-Color.html';
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      setDownloaded(true);
      window.setTimeout(() => setDownloaded(false), 2500);
    } catch {
      const fallbackLink = document.createElement('a');
      fallbackLink.href = '/croma-app.html';
      fallbackLink.download = 'croma.uy-Adivina-el-Color.html';
      fallbackLink.click();
    }
  };

  return (
    <button
      type="button"
      onClick={handleDownload}
      className={
        compact
          ? 'inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#121417] bg-white border border-[#E2E5EA] hover:bg-[#F5F6F8] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#121417]'
          : 'inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#121417] bg-[#F5F6F8] hover:bg-[#EAECEF] border border-[#E2E5EA] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#121417]'
      }
    >
      {downloaded ? (
        <Check className="w-3.5 h-3.5 text-[#059669]" />
      ) : (
        <ArrowDownToLine className="w-3.5 h-3.5" />
      )}
      <span>{downloaded ? 'Descargado' : 'Descargar app'}</span>
    </button>
  );
}
