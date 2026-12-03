import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  Award,
  Building2,
  Calendar,
  ChevronLeft,
  ChevronRight,
  PartyPopper,
  RotateCcw,
  User,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { ExhibitItem } from '../data/museumData';

interface ExhibitModalProps {
  item: ExhibitItem | null;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  hasPrev: boolean;
  hasNext: boolean;
}

export const ExhibitModal: React.FC<ExhibitModalProps> = ({
  item,
  onClose,
  onPrev,
  onNext,
  hasPrev,
  hasNext,
}) => {
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    setZoom(1);
  }, [item?.id]);

  useEffect(() => {
    if (!item) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && hasPrev) onPrev();
      if (e.key === 'ArrowRight' && hasNext) onNext();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [item, onClose, onPrev, onNext, hasPrev, hasNext]);

  const fireCelebrate = () => {
    confetti({
      particleCount: 55,
      spread: 70,
      origin: { y: 0.65 },
      colors: ['#fbbf24', '#38bdf8', '#f59e0b', '#fef08a'],
    });
  };

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          key="exhibit-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-2 backdrop-blur-lg sm:p-5"
        >
          <motion.div
            key={item.id}
            layoutId={`exhibit-frame-${item.id}`}
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 280, damping: 28 }}
            className="relative flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-amber-400/35 bg-[#0e1424] shadow-[0_25px_80px_-15px_rgba(0,0,0,0.95)] lg:flex-row"
          >
            {/* Top-right close button */}
            <button
              onClick={onClose}
              aria-label="Cerrar vista"
              className="absolute right-3 top-3 z-30 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-slate-950/80 text-slate-200 backdrop-blur-md transition hover:border-amber-400/60 hover:text-amber-200"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Left / Top: Interactive Zoomable Diploma Canvas */}
            <div className="relative flex min-h-[42vh] flex-1 flex-col items-center justify-center overflow-hidden bg-[#060911] p-3 sm:min-h-[55vh] sm:p-5">
              {/* Prev / Next floating buttons */}
              {hasPrev && (
                <button
                  onClick={onPrev}
                  aria-label="Anterior"
                  className="absolute left-2.5 top-1/2 z-20 -translate-y-1/2 rounded-full border border-white/15 bg-slate-950/75 p-2 text-slate-200 backdrop-blur-md transition hover:border-amber-400/60 hover:text-amber-200"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
              )}
              {hasNext && (
                <button
                  onClick={onNext}
                  aria-label="Siguiente"
                  className="absolute right-2.5 top-1/2 z-20 -translate-y-1/2 rounded-full border border-white/15 bg-slate-950/75 p-2 text-slate-200 backdrop-blur-md transition hover:border-amber-400/60 hover:text-amber-200"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              )}

              {/* Zoomable & draggable image container */}
              <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-xl border border-amber-500/20 bg-slate-950/60">
                <motion.img
                  src={item.image}
                  alt={item.title}
                  drag={zoom > 1}
                  dragConstraints={{ left: -260, right: 260, top: -220, bottom: 220 }}
                  dragElastic={0.12}
                  animate={{ scale: zoom }}
                  transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                  onClick={() => setZoom((z) => (z === 1 ? 1.85 : 1))}
                  className={`max-h-[52vh] w-auto select-none rounded-lg object-contain shadow-2xl lg:max-h-[76vh] ${
                    zoom > 1 ? 'cursor-grab active:cursor-grabbing' : 'cursor-zoom-in'
                  }`}
                />
              </div>

              {/* Zoom toolbar */}
              <div className="mt-3 flex flex-wrap items-center justify-center gap-2 rounded-full border border-white/10 bg-slate-900/90 px-3 py-1.5 text-xs text-slate-200 backdrop-blur-md">
                <button
                  onClick={() => setZoom((z) => Math.max(1, +(z - 0.5).toFixed(2)))}
                  disabled={zoom <= 1}
                  className="flex items-center gap-1 rounded-full px-2 py-1 transition hover:bg-white/10 disabled:opacity-35"
                >
                  <ZoomOut className="h-3.5 w-3.5 text-amber-300" />
                  <span>Alejar</span>
                </button>
                <span className="min-w-[3.2rem] text-center font-semibold text-amber-300">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  onClick={() => setZoom((z) => Math.min(3, +(z + 0.5).toFixed(2)))}
                  disabled={zoom >= 3}
                  className="flex items-center gap-1 rounded-full px-2 py-1 transition hover:bg-white/10 disabled:opacity-35"
                >
                  <ZoomIn className="h-3.5 w-3.5 text-amber-300" />
                  <span>Acercar</span>
                </button>
                {zoom > 1 && (
                  <button
                    onClick={() => setZoom(1)}
                    className="flex items-center gap-1 rounded-full bg-amber-400/15 px-2.5 py-1 text-amber-200 transition hover:bg-amber-400/25"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Reiniciar</span>
                  </button>
                )}
              </div>
              {zoom > 1 && (
                <p className="mt-1.5 text-[11px] text-slate-400">
                  Arrastra la imagen con el dedo o el mouse para leer cada detalle.
                </p>
              )}
            </div>

            {/* Right / Bottom: Museum Plaque Details */}
            <div className="flex w-full flex-col justify-between overflow-y-auto border-t border-amber-400/15 bg-gradient-to-b from-[#121a2d] to-[#0b101d] p-5 lg:w-[360px] lg:border-l lg:border-t-0 lg:p-6">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-amber-400/10 px-3 py-1 text-xs font-semibold text-amber-200">
                  <Award className="h-3.5 w-3.5 text-amber-400" />
                  {item.categoryLabel}
                </span>

                <h2 className="mt-3 font-display text-xl font-bold leading-snug text-white sm:text-2xl">
                  {item.title}
                </h2>
                <p className="mt-1 text-sm font-medium text-amber-300">{item.subtitle}</p>

                <div className="mt-4 space-y-2.5 rounded-xl border border-white/10 bg-slate-950/50 p-3.5 text-xs sm:text-sm">
                  <div className="flex items-start gap-2.5">
                    <User className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                    <div>
                      <span className="block text-[11px] uppercase tracking-wider text-slate-400">
                        Otorgado a
                      </span>
                      <span className="font-semibold text-slate-100">{item.recipient}</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                    <div>
                      <span className="block text-[11px] uppercase tracking-wider text-slate-400">
                        Fecha
                      </span>
                      <span className="font-medium text-slate-200">{item.date}</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                    <div>
                      <span className="block text-[11px] uppercase tracking-wider text-slate-400">
                        Institución / Firma
                      </span>
                      <span className="font-medium text-slate-200">{item.issuer}</span>
                    </div>
                  </div>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-slate-300">{item.description}</p>
              </div>

              <button
                onClick={fireCelebrate}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 px-4 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-amber-500/20 transition hover:brightness-105 active:scale-[0.98]"
              >
                <PartyPopper className="h-4 w-4" />
                <span>¡Celebrar este logro!</span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
