import { Download, X } from 'lucide-react';
import { useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const ok = await install();
      if (!ok) {
        setShowGuide(true);
      }
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#121417] bg-[#F5F6F8] hover:bg-[#EAECEF] border border-[#E2E5EA] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#121417]"
      >
        <Download className="w-3.5 h-3.5" />
        <span>Instalar app</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-title"
        >
          <div className="w-full max-w-md bg-white border border-[#E2E5EA] rounded-xl p-6 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#5A6270]">
                  Aplicación instalable
                </p>
                <h3
                  id="pwa-install-title"
                  className="text-xl font-bold text-[#121417] mt-0.5"
                >
                  Cómo instalar croma.uy
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="p-1.5 text-[#5A6270] hover:text-[#121417] rounded-lg hover:bg-[#F5F6F8] cursor-pointer"
                aria-label="Cerrar ventana"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="space-y-2.5 text-sm text-[#4B5563] leading-relaxed list-decimal list-inside">
                <li>
                  Abre el juego en <strong>Safari</strong> en su propia pestaña
                  (fuera de la vista previa).
                </li>
                <li>
                  Pulsa el botón <strong>Compartir</strong> en la barra inferior
                  de Safari.
                </li>
                <li>
                  Elige <strong>Añadir a pantalla de inicio</strong> y confirma
                  con <strong>Añadir</strong>.
                </li>
              </ol>
            ) : (
              <ol className="space-y-2.5 text-sm text-[#4B5563] leading-relaxed list-decimal list-inside">
                <li>
                  Abre la app en una pestaña independiente de{' '}
                  <strong>Chrome o Edge</strong> (usando el enlace compartido o
                  el botón de abrir en nueva pestaña).
                </li>
                <li>
                  Pulsa el ícono de <strong>Instalar</strong> en el lado derecho
                  de la barra de direcciones (o abre el menú <strong>⋮</strong>{' '}
                  → <strong>Instalar croma.uy</strong>).
                </li>
                <li>
                  Confirma <strong>Instalar</strong> para añadirla a tu
                  escritorio o pantalla de inicio y jugar sin conexión.
                </li>
              </ol>
            )}

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#121417] hover:bg-[#2A2F38] rounded-lg transition-colors cursor-pointer"
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
