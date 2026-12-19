import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Download, Smartphone, Share, PlusSquare, MoreVertical, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'header' | 'banner' | 'menu';
  onActionComplete?: () => void;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'header',
  onActionComplete,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  // Suppress completely when already running as an installed standalone app
  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      onActionComplete?.();
    } else {
      setShowGuide(true);
    }
  };

  const renderButton = () => {
    if (variant === 'menu') {
      return (
        <button
          type="button"
          onClick={handleClick}
          className="w-full text-left px-4 py-2.5 md:py-2 text-xs hover:bg-emerald-50 flex items-center gap-2.5 font-bold text-emerald-700 transition-colors cursor-pointer"
        >
          <Smartphone className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Installa come App</span>
        </button>
      );
    }

    if (variant === 'banner') {
      return (
        <button
          type="button"
          onClick={handleClick}
          className="w-full flex items-center justify-center gap-2 rounded-2xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-4 py-2.5 text-xs font-bold text-emerald-800 transition-all cursor-pointer"
        >
          <Smartphone className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Installa The Wellness Hub sul tuo telefono</span>
        </button>
      );
    }

    return (
      <button
        type="button"
        onClick={handleClick}
        className="flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] px-2.5 sm:px-3 py-1.5 sm:py-2 text-xs font-bold text-white shadow-xs transition-all cursor-pointer shrink-0"
        title="Installa The Wellness Hub sulla schermata Home"
      >
        <Download className="w-3.5 h-3.5 shrink-0" />
        <span className="hidden sm:inline">Installa App</span>
        <span className="sm:hidden">App</span>
      </button>
    );
  };

  return (
    <>
      {renderButton()}

      {showGuide &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4"
            onClick={() => setShowGuide(false)}
          >
            <div
              className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl border border-slate-200 space-y-4 text-left max-h-[85dvh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src="/pwa-192x192.png"
                    alt="The Wellness Hub"
                    className="w-12 h-12 rounded-2xl border border-slate-200 shadow-xs object-cover shrink-0"
                  />
                  <div>
                    <h3 className="font-display text-base font-extrabold text-slate-900">
                      Installa The Wellness Hub
                    </h3>
                    <p className="text-xs text-slate-500">
                      Usala a schermo intero come un&apos;app nativa
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowGuide(false)}
                  className="p-1.5 rounded-xl text-slate-500 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
                  aria-label="Chiudi"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {isIOS ? (
                <div className="space-y-3 bg-slate-50 border border-slate-200/80 rounded-2xl p-4 text-xs text-slate-700">
                  <p className="font-bold text-slate-900">Su iPhone / iPad (Safari):</p>
                  <div className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center shrink-0 text-[11px]">
                      1
                    </span>
                    <p>
                      Tocca l&apos;icona <strong className="inline-flex items-center gap-1 text-slate-900"><Share className="w-3.5 h-3.5 text-emerald-600" /> Condividi</strong> nella barra in basso di Safari.
                    </p>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center shrink-0 text-[11px]">
                      2
                    </span>
                    <p>
                      Scorri verso il basso e tocca <strong className="inline-flex items-center gap-1 text-slate-900"><PlusSquare className="w-3.5 h-3.5 text-emerald-600" /> Aggiungi alla schermata Home</strong>.
                    </p>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center shrink-0 text-[11px]">
                      3
                    </span>
                    <p>
                      Tocca <strong>Aggiungi</strong> in alto a destra: troverai l&apos;icona direttamente tra le tue app!
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-3 bg-slate-50 border border-slate-200/80 rounded-2xl p-4 text-xs text-slate-700">
                  <p className="font-bold text-slate-900">Su Android (Chrome) o Desktop:</p>
                  <div className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center shrink-0 text-[11px]">
                      1
                    </span>
                    <p>
                      Apri il link dell&apos;app direttamente in <strong>Chrome</strong> o <strong>Edge</strong> (fuori da eventuali anteprime).
                    </p>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center shrink-0 text-[11px]">
                      2
                    </span>
                    <p>
                      Tocca il menu <strong className="inline-flex items-center gap-0.5 text-slate-900"><MoreVertical className="w-3.5 h-3.5 text-emerald-600" /> (3 puntini)</strong> in alto a destra e scegli <strong>Installa app</strong> oppure <strong>Aggiungi a schermata Home</strong>.
                    </p>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  setShowGuide(false);
                  onActionComplete?.();
                }}
                className="w-full rounded-xl bg-slate-900 hover:bg-slate-800 py-2.5 text-xs font-bold text-white transition-colors cursor-pointer"
              >
                Ho capito
              </button>
            </div>
          </div>,
          document.body
        )}
    </>
  );
};
