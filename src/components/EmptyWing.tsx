import React from 'react';
import { motion } from 'framer-motion';
import { Clock, Lock, Sparkles, Trophy } from 'lucide-react';
import type { GradeWing } from '../data/museumData';

interface EmptyWingProps {
  wing: GradeWing;
}

export const EmptyWing: React.FC<EmptyWingProps> = ({ wing }) => {
  return (
    <motion.div
      key={wing.id}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.45 }}
      className="mx-auto max-w-4xl"
    >
      {/* Main upcoming showcase card */}
      <div className="relative overflow-hidden rounded-3xl border border-amber-400/20 bg-gradient-to-b from-[#12192b]/90 to-[#0a0f1c]/95 p-6 text-center shadow-2xl sm:p-10">
        <div className="pointer-events-none absolute -top-24 left-1/2 h-48 w-96 -translate-x-1/2 rounded-full bg-amber-400/10 blur-3xl" />

        <motion.div
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
          className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-amber-400/35 bg-amber-400/10 text-amber-300 shadow-lg shadow-amber-500/10"
        >
          <Trophy className="h-8 w-8" />
        </motion.div>

        <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-sky-400/30 bg-sky-400/10 px-3 py-1 text-xs font-semibold text-sky-200">
          <Clock className="h-3.5 w-3.5" />
          <span>Próxima Sala · Año {wing.year}</span>
        </div>

        <h2 className="mt-3 font-display text-2xl font-bold text-white sm:text-3xl">
          {wing.title}
        </h2>
        <p className="mx-auto mt-2.5 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
          {wing.summary}
        </p>

        {/* Empty museum frames waiting to be filled */}
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((slot) => (
            <motion.div
              key={slot}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 * slot }}
              className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-amber-400/25 bg-slate-950/50 px-4 py-8 text-slate-500"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-700/80 bg-slate-900/80 text-amber-400/50">
                <Lock className="h-4 w-4" />
              </div>
              <span className="mt-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Vitrina #{slot}
              </span>
              <span className="mt-1 inline-flex items-center gap-1 text-[11px] text-slate-500">
                <Sparkles className="h-3 w-3 text-amber-400/50" />
                Esperando diploma {wing.year}
              </span>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
};
