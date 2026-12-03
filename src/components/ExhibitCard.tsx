import React, { useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { Award, Calendar, Sparkles, ZoomIn } from 'lucide-react';
import type { ExhibitItem } from '../data/museumData';

interface ExhibitCardProps {
  item: ExhibitItem;
  index: number;
  onSelect: (item: ExhibitItem) => void;
}

export const ExhibitCard: React.FC<ExhibitCardProps> = ({ item, index, onSelect }) => {
  const cardRef = useRef<HTMLDivElement>(null);

  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);

  const rotateX = useSpring(useTransform(mouseY, [0, 1], [7, -7]), { stiffness: 260, damping: 24 });
  const rotateY = useSpring(useTransform(mouseX, [0, 1], [-7, 7]), { stiffness: 260, damping: 24 });
  const sheenX = useTransform(mouseX, [0, 1], ['0%', '100%']);
  const sheenY = useTransform(mouseY, [0, 1], ['0%', '100%']);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width);
    mouseY.set((e.clientY - rect.top) / rect.height);
  };

  const handlePointerLeave = () => {
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  return (
    <motion.div
      ref={cardRef}
      layout
      initial={{ opacity: 0, y: 28, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.92 }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.06, 0.35), ease: [0.22, 1, 0.36, 1] }}
      style={{ perspective: 1000 }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={() => onSelect(item)}
      className="group cursor-pointer select-none"
    >
      <motion.article
        layoutId={`exhibit-frame-${item.id}`}
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        whileHover={{ y: -6 }}
        whileTap={{ scale: 0.98 }}
        className="relative flex flex-col overflow-hidden rounded-2xl border border-amber-400/25 bg-gradient-to-b from-[#131b2e] to-[#0c1220] p-3.5 shadow-[0_18px_45px_-15px_rgba(0,0,0,0.85)] transition-colors duration-300 hover:border-amber-300/60"
      >
        {/* Dynamic spotlight sheen */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background: `radial-gradient(circle at ${sheenX.get()} ${sheenY.get()}, rgba(251,191,36,0.14), transparent 55%)`,
          }}
        />

        {/* Top museum frame mat & image */}
        <div className="relative overflow-hidden rounded-xl border border-amber-500/20 bg-[#070a12] p-2 shadow-inner">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-slate-950">
            <img
              src={item.image}
              alt={item.title}
              loading="lazy"
              className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent opacity-80" />

            {/* Category pill */}
            <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full border border-amber-300/35 bg-slate-950/80 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-amber-200 backdrop-blur-md">
              <Award className="h-3 w-3 text-amber-400" />
              {item.categoryLabel}
            </span>

            {/* Zoom cue */}
            <div className="absolute bottom-2.5 right-2.5 flex items-center gap-1.5 rounded-full border border-white/15 bg-slate-950/80 px-2.5 py-1 text-[11px] font-medium text-slate-100 backdrop-blur-md transition-transform duration-300 group-hover:scale-105">
              <ZoomIn className="h-3.5 w-3.5 text-amber-300" />
              <span>Acercar</span>
            </div>
          </div>
        </div>

        {/* Brass museum plaque */}
        <div className="mt-3.5 flex flex-1 flex-col justify-between px-1 pb-1">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400">
                <Calendar className="h-3 w-3 text-amber-400/80" />
                {item.date}
              </span>
              <span className="inline-flex items-center gap-1 rounded-md bg-amber-400/10 px-2 py-0.5 text-[11px] font-semibold text-amber-300 ring-1 ring-amber-400/20">
                <Sparkles className="h-2.5 w-2.5" />
                {item.highlight}
              </span>
            </div>

            <h3 className="mt-2 font-display text-base font-bold leading-snug text-slate-50 transition-colors group-hover:text-amber-200 sm:text-lg">
              {item.title}
            </h3>
            <p className="mt-0.5 text-xs font-medium text-amber-300/85">{item.subtitle}</p>
            <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-400">
              {item.description}
            </p>
          </div>
        </div>
      </motion.article>
    </motion.div>
  );
};
