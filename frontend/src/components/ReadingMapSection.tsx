import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Compass, Sparkles, ArrowRight, Eye } from 'lucide-react';
import { Book } from '../types';
import { formatCLP } from '../lib/api';
import { BookCover } from './BookCover';

interface MoodNode {
  id: string;
  label: string;
  subtitle: string;
  tag: string;
  gradient: string;
}

const MOOD_NODES: MoodNode[] = [
  {
    id: 'magico',
    label: 'Asombro & Laberintos',
    subtitle: 'Realismo mágico, espejos y mundos oníricos',
    tag: 'mágico',
    gradient: 'from-amber-500/25 to-orange-600/20'
  },
  {
    id: 'futurista',
    label: 'Horizontes Futuristas',
    subtitle: 'Ciencia ficción dura, ciberespacio y cosmos',
    tag: 'futurista',
    gradient: 'from-cyan-500/25 to-blue-600/20'
  },
  {
    id: 'riguroso',
    label: 'Arquitectura & Código',
    subtitle: 'Sistemas distribuidos, diseño y maestría técnica',
    tag: 'riguroso',
    gradient: 'from-emerald-500/25 to-teal-600/20'
  },
  {
    id: 'reflexivo',
    label: 'Calma Filosófica',
    subtitle: 'Historia humana, estoicismo y grandes preguntas',
    tag: 'reflexivo',
    gradient: 'from-purple-500/25 to-amber-500/20'
  },
  {
    id: 'nostalgico',
    label: 'Memoria & Clásicos',
    subtitle: 'Voces eternas que redefinen el tiempo',
    tag: 'nostálgico',
    gradient: 'from-rose-500/25 to-amber-600/20'
  },
  {
    id: 'curioso',
    label: 'Curiosidad Científica',
    subtitle: 'Estrellas, libros antiguos y divulgación brillante',
    tag: 'curioso',
    gradient: 'from-indigo-500/25 to-sky-500/20'
  }
];

interface ReadingMapSectionProps {
  allBooks: Book[];
  selectedMood: string;
  onSelectMood: (tag: string) => void;
  onOpenBook: (id: number) => void;
}

export function ReadingMapSection({
  allBooks,
  selectedMood,
  onSelectMood,
  onOpenBook
}: ReadingMapSectionProps) {
  const [activeNode, setActiveNode] = useState<MoodNode>(MOOD_NODES[0]);

  const curatedBooks = useMemo(() => {
    const tagToMatch = selectedMood || activeNode.tag;
    const matches = allBooks.filter((b) =>
      b.mood_tags.some((t) => t.toLowerCase().includes(tagToMatch.toLowerCase()))
    );
    return (matches.length > 0 ? matches : allBooks).slice(0, 3);
  }, [allBooks, activeNode, selectedMood]);

  const handleChooseNode = (node: MoodNode) => {
    setActiveNode(node);
    onSelectMood(selectedMood === node.tag ? '' : node.tag);
  };

  return (
    <section
      id="mapa-lectura"
      className="mx-auto max-w-7xl px-4 py-12 sm:px-6"
    >
      <div
        className="relative overflow-hidden rounded-3xl border p-6 sm:p-8"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-subtle)',
          boxShadow: 'var(--shadow-card)'
        }}
      >
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-widest text-amber-500 mb-3" style={{ borderColor: 'var(--border-strong)', backgroundColor: 'var(--accent-glow)' }}>
              <Compass className="w-3.5 h-3.5" />
              Curaduría Inteligente
            </div>
            <h2 className="font-editorial text-2xl sm:text-3xl font-bold">
              Mapa de Lectura según tu estado de ánimo
            </h2>
            <p className="mt-1.5 text-sm max-w-2xl" style={{ color: 'var(--text-secondary)' }}>
              Elige una constelación literaria para trazar tu próxima lectura y filtrar la estantería al instante.
            </p>
          </div>
          {selectedMood && (
            <button
              type="button"
              onClick={() => onSelectMood('')}
              className="self-start lg:self-auto rounded-xl border px-3.5 py-2 text-xs font-semibold hover:border-amber-500 transition-colors"
              style={{ borderColor: 'var(--border-strong)' }}
            >
              Limpiar filtro de ánimo ({selectedMood})
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Interactive Constellation Nodes */}
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {MOOD_NODES.map((node) => {
              const isSelected = selectedMood === node.tag || (!selectedMood && activeNode.id === node.id);
              return (
                <motion.button
                  key={node.id}
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleChooseNode(node)}
                  className={`relative text-left rounded-2xl border p-4 transition-all bg-gradient-to-br ${node.gradient}`}
                  style={{
                    borderColor: isSelected ? 'var(--accent-primary)' : 'var(--border-subtle)',
                    boxShadow: isSelected ? '0 0 0 1px var(--accent-primary)' : 'none'
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-editorial font-semibold text-base">{node.label}</span>
                    <Sparkles
                      className={`w-4 h-4 shrink-0 ${
                        isSelected ? 'text-amber-400' : 'opacity-40'
                      }`}
                    />
                  </div>
                  <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {node.subtitle}
                  </p>
                </motion.button>
              );
            })}
          </div>

          {/* Curated Recommendations */}
          <div
            className="lg:col-span-6 rounded-2xl border p-5"
            style={{
              backgroundColor: 'var(--bg-secondary)',
              borderColor: 'var(--border-subtle)'
            }}
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <span className="text-[11px] uppercase tracking-widest font-semibold text-amber-500">
                  Ruta sugerida
                </span>
                <h3 className="font-editorial text-lg font-bold">
                  {selectedMood
                    ? `Selección "${selectedMood}"`
                    : activeNode.label}
                </h3>
              </div>
              <a
                href="#catalogo"
                className="inline-flex items-center gap-1 text-xs font-semibold text-amber-500 hover:underline"
              >
                Ver en catálogo <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="space-y-3">
              {curatedBooks.map((book) => (
                <div
                  key={book.id}
                  onClick={() => onOpenBook(book.id)}
                  className="group flex items-center gap-4 rounded-xl border p-3 cursor-pointer transition-all hover:border-amber-500/60"
                  style={{
                    backgroundColor: 'var(--bg-card)',
                    borderColor: 'var(--border-subtle)'
                  }}
                >
                  <BookCover
                    src={book.cover_url}
                    title={book.title}
                    author={book.author}
                    genre={book.genre}
                    accentColor={book.accent_color}
                    className="h-20 w-14 shrink-0 shadow-md"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-500">
                        {book.genre}
                      </span>
                      <span className="text-xs opacity-65">★ {book.rating_avg.toFixed(1)}</span>
                    </div>
                    <h4 className="font-editorial font-bold text-sm sm:text-base truncate mt-1 group-hover:text-amber-500 transition-colors">
                      {book.title}
                    </h4>
                    <p className="text-xs truncate" style={{ color: 'var(--text-secondary)' }}>
                      {book.author}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-sm font-bold text-amber-500">{formatCLP(book.price)}</div>
                    <span className="inline-flex items-center gap-1 text-[11px] opacity-70 mt-1">
                      <Eye className="w-3 h-3" /> Explorar
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
