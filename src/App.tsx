import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  Award,
  Box,
  GraduationCap,
  LayoutGrid,
  Lock,
  PartyPopper,
  Sparkles,
  Star,
  Trophy,
} from 'lucide-react';
import {
  GRADE_WINGS,
  STUDENT_PROFILE,
  type ExhibitCategory,
  type ExhibitItem,
} from './data/museumData';
import { ExhibitCard } from './components/ExhibitCard';
import { ExhibitModal } from './components/ExhibitModal';
import { EmptyWing } from './components/EmptyWing';
import { Museum3DView } from './components/Museum3DView';

const CATEGORY_FILTERS: { id: ExhibitCategory; label: string }[] = [
  { id: 'all', label: 'Todo' },
  { id: 'diploma', label: 'Diplomas' },
  { id: 'mencion', label: 'Menciones' },
  { id: 'exaltacion', label: 'Exaltaciones' },
  { id: 'boletin', label: 'Boletín' },
  { id: 'reporte', label: 'PIRA' },
  { id: 'momento', label: 'Fotos' },
];

export function App() {
  const [activeGradeId, setActiveGradeId] = useState<string>('3');
  const [activeCategory, setActiveCategory] = useState<ExhibitCategory>('all');
  const [viewMode, setViewMode] = useState<'3d' | 'grid'>('3d');
  const [selectedExhibit, setSelectedExhibit] = useState<ExhibitItem | null>(null);

  const activeWing = useMemo(
    () => GRADE_WINGS.find((w) => w.id === activeGradeId) ?? GRADE_WINGS[0],
    [activeGradeId]
  );

  const filteredExhibits = useMemo(() => {
    if (activeCategory === 'all') return activeWing.exhibits;
    return activeWing.exhibits.filter((item) => item.category === activeCategory);
  }, [activeWing, activeCategory]);

  const selectedIndex = useMemo(() => {
    if (!selectedExhibit) return -1;
    return filteredExhibits.findIndex((item) => item.id === selectedExhibit.id);
  }, [filteredExhibits, selectedExhibit]);

  const handleGradeChange = (gradeId: string) => {
    setActiveGradeId(gradeId);
    setActiveCategory('all');
    setSelectedExhibit(null);
  };

  const triggerConfetti = () => {
    confetti({
      particleCount: 90,
      spread: 110,
      origin: { x: 0.25, y: 0.7 },
      colors: ['#fbbf24', '#38bdf8', '#f59e0b', '#fef08a', '#ffffff'],
    });
    confetti({
      particleCount: 90,
      spread: 110,
      origin: { x: 0.75, y: 0.7 },
      colors: ['#fbbf24', '#38bdf8', '#f59e0b', '#fef08a', '#ffffff'],
    });
  };

  return (
    <div className="museum-bg min-h-screen w-full overflow-x-hidden pb-16">
      {/* Top Museum Header */}
      <header className="relative border-b border-amber-400/15 bg-[#090d16]/80 backdrop-blur-md">
        <div className="mx-auto max-w-6xl px-4 py-7 sm:px-6 sm:py-10">
          <div className="flex flex-col items-center text-center">
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 rounded-full border border-amber-400/35 bg-amber-400/10 px-3.5 py-1 text-xs font-semibold tracking-wide text-amber-200"
            >
              <Trophy className="h-3.5 w-3.5 text-amber-400" />
              <span>MUSEO ESCOLAR DE EXCELENCIA</span>
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.08 }}
              className="mt-3 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl"
            >
              {STUDENT_PROFILE.name}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.55, delay: 0.16 }}
              className="mt-2 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs font-medium text-slate-300 sm:text-sm"
            >
              <span className="inline-flex items-center gap-1.5 text-amber-200/90">
                <GraduationCap className="h-4 w-4 text-amber-400" />
                {STUDENT_PROFILE.school}
              </span>
              <span className="hidden text-slate-600 sm:inline">•</span>
              <span className="text-slate-400">{STUDENT_PROFILE.campus}</span>
            </motion.p>
          </div>

          {/* Horizontal Scrollable Grade Wings Selector */}
          <nav aria-label="Salas por grado" className="mt-7">
            <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-2 sm:justify-center sm:flex-wrap">
              {GRADE_WINGS.map((wing) => {
                const isActive = wing.id === activeGradeId;
                const isPopulated = wing.status === 'active';
                return (
                  <button
                    key={wing.id}
                    onClick={() => handleGradeChange(wing.id)}
                    className={`relative flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
                      isActive
                        ? 'text-slate-950'
                        : isPopulated
                        ? 'border border-amber-400/30 bg-slate-900/80 text-amber-100 hover:border-amber-300/60'
                        : 'border border-white/10 bg-slate-900/50 text-slate-400 hover:border-white/25 hover:text-slate-200'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="active-grade-pill"
                        transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                        className="absolute inset-0 rounded-full bg-gradient-to-r from-amber-400 to-yellow-300 shadow-md shadow-amber-500/25"
                      />
                    )}
                    <span className="relative z-10 flex items-center gap-1.5">
                      {isPopulated ? (
                        <Star
                          className={`h-3.5 w-3.5 ${
                            isActive ? 'fill-slate-950 text-slate-950' : 'fill-amber-400 text-amber-400'
                          }`}
                        />
                      ) : (
                        <Lock className={`h-3 w-3 ${isActive ? 'text-slate-900' : 'text-slate-500'}`} />
                      )}
                      <span>{wing.shortLabel}</span>
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                          isActive
                            ? 'bg-slate-950/15 text-slate-900'
                            : 'bg-white/5 text-slate-400'
                        }`}
                      >
                        {wing.year}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </nav>
        </div>
      </header>

      {/* Main Museum Hall */}
      <main className="mx-auto max-w-6xl px-4 pt-7 sm:px-6 sm:pt-9">
        <AnimatePresence mode="wait">
          {activeWing.status === 'upcoming' ? (
            <EmptyWing key={activeWing.id} wing={activeWing} />
          ) : (
            <motion.section
              key={activeWing.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.35 }}
            >
              {/* Wing Title & View Mode Toggle */}
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-300">
                    <Award className="h-4 w-4" />
                    <span>Año Escolar {activeWing.year} · Grado 302</span>
                  </div>
                  <h2 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
                    {activeWing.title}
                  </h2>
                  <p className="mt-1.5 max-w-2xl text-sm text-slate-300">{activeWing.summary}</p>
                </div>

                {/* 3D Museum vs 2D Grid Switch */}
                <div className="inline-flex self-start rounded-full border border-amber-400/30 bg-slate-900/90 p-1 shadow-inner sm:self-auto">
                  <button
                    onClick={() => setViewMode('3d')}
                    className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                      viewMode === '3d'
                        ? 'bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 shadow'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    <Box className="h-3.5 w-3.5" />
                    <span>Museo 3D</span>
                  </button>
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                      viewMode === 'grid'
                        ? 'bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 shadow'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    <LayoutGrid className="h-3.5 w-3.5" />
                    <span>Vitrina</span>
                  </button>
                </div>
              </div>

              {/* Achievement Stats Ribbon */}
              {activeWing.stats && (
                <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {activeWing.stats.map((stat, idx) => (
                    <motion.div
                      key={stat.label}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.06 * idx }}
                      className="rounded-2xl border border-amber-400/20 bg-gradient-to-b from-[#131c31] to-[#0c1220] p-3.5 text-center shadow-lg"
                    >
                      <span className="block text-[11px] font-medium uppercase tracking-wider text-slate-400">
                        {stat.label}
                      </span>
                      <span className="mt-1 block font-display text-lg font-bold text-amber-300 sm:text-xl">
                        {stat.value}
                      </span>
                    </motion.div>
                  ))}
                </div>
              )}

              {viewMode === '3d' ? (
                <div className="mt-6">
                  <Museum3DView
                    exhibits={activeWing.exhibits}
                    onInspect={(item) => {
                      setActiveCategory('all');
                      setSelectedExhibit(item);
                    }}
                  />
                </div>
              ) : (
                <>
                  {/* Category Filters */}
                  <div className="no-scrollbar mt-6 flex items-center gap-2 overflow-x-auto pb-1">
                    {CATEGORY_FILTERS.map((cat) => {
                      const count =
                        cat.id === 'all'
                          ? activeWing.exhibits.length
                          : activeWing.exhibits.filter((e) => e.category === cat.id).length;
                      if (cat.id !== 'all' && count === 0) return null;

                      const isSelected = activeCategory === cat.id;
                      return (
                        <button
                          key={cat.id}
                          onClick={() => setActiveCategory(cat.id)}
                          className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                            isSelected
                              ? 'bg-amber-400 text-slate-950 shadow-md shadow-amber-500/20'
                              : 'border border-white/10 bg-slate-900/70 text-slate-300 hover:border-amber-400/40 hover:text-white'
                          }`}
                        >
                          {cat.label} <span className="opacity-75">({count})</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Exhibits Grid */}
                  <motion.div
                    layout
                    className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
                  >
                    <AnimatePresence>
                      {filteredExhibits.map((item, idx) => (
                        <ExhibitCard
                          key={item.id}
                          item={item}
                          index={idx}
                          onSelect={setSelectedExhibit}
                        />
                      ))}
                    </AnimatePresence>
                  </motion.div>
                </>
              )}
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="mx-auto mt-14 max-w-6xl border-t border-white/10 px-4 pt-6 text-center text-xs text-slate-500 sm:px-6">
        <p>
          Museo Digital de Logros · {STUDENT_PROFILE.name} · Toca cualquier diploma para acercarte y
          ver cada detalle.
        </p>
      </footer>

      {/* Floating Celebrate Button (bottom-right) */}
      <motion.button
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.35 }}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
        onClick={triggerConfetti}
        aria-label="¡Celebrar!"
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full border border-amber-300/60 bg-gradient-to-r from-amber-500 to-yellow-400 px-4 py-3 text-xs font-extrabold text-slate-950 shadow-[0_12px_35px_-6px_rgba(251,191,36,0.55)] transition hover:brightness-105 sm:px-5 sm:py-3.5 sm:text-sm"
      >
        <PartyPopper className="h-4 w-4 sm:h-5 sm:w-5" />
        <span>¡Celebrar!</span>
      </motion.button>

      {/* Lightbox Zoom Modal */}
      <ExhibitModal
        item={selectedExhibit}
        onClose={() => setSelectedExhibit(null)}
        hasPrev={selectedIndex > 0}
        hasNext={selectedIndex >= 0 && selectedIndex < filteredExhibits.length - 1}
        onPrev={() => {
          if (selectedIndex > 0) setSelectedExhibit(filteredExhibits[selectedIndex - 1]);
        }}
        onNext={() => {
          if (selectedIndex < filteredExhibits.length - 1) {
            setSelectedExhibit(filteredExhibits[selectedIndex + 1]);
          }
        }}
      />
    </div>
  );
}

export default App;
