import { motion } from 'framer-motion';
import { ArrowDown, BookOpen, Sparkles, Star } from 'lucide-react';
import { Book } from '../types';
import { formatCLP } from '../lib/api';
import { BookCover } from './BookCover';

interface HeroSectionProps {
  featuredBooks: Book[];
  onOpenBook: (id: number) => void;
}

export function HeroSection({ featuredBooks, onOpenBook }: HeroSectionProps) {
  const spotlight = featuredBooks.slice(0, 3);

  return (
    <section className="relative overflow-hidden border-b" style={{ borderColor: 'var(--border-subtle)' }}>
      {/* Ambient glow */}
      <div
        className="pointer-events-none absolute -top-36 left-1/2 -translate-x-1/2 h-96 w-[780px] rounded-full blur-[120px] opacity-30"
        style={{ background: 'radial-gradient(circle, #f59e0b 0%, #ea580c 45%, transparent 75%)' }}
      />

      <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-7 space-y-6"
          >
            <div
              className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-amber-500"
              style={{ borderColor: 'var(--border-strong)', backgroundColor: 'var(--accent-glow)' }}
            >
              <Sparkles className="h-3.5 w-3.5" />
              Ediciones Físicas & Digitales Instantáneas
            </div>

            <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.08] tracking-tight">
              Donde cada libro abre un{' '}
              <span className="bg-gradient-to-r from-amber-400 via-orange-400 to-amber-500 bg-clip-text text-transparent">
                universo infinito
              </span>
              .
            </h1>

            <p className="text-base sm:text-lg max-w-2xl leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              Explora clásicos inmortales, ciencia de frontera, arquitectura de software y ficción especulativa.
              Lee fragmentos interactivos antes de comprar, alterna a modo sepia y recibe tus ejemplares o e-books al instante.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#catalogo"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-amber-900/30 hover:from-amber-500 hover:to-orange-500 transition-all"
              >
                Explorar Estantería
                <ArrowDown className="h-4 w-4" />
              </a>
              <a
                href="#mapa-lectura"
                className="inline-flex items-center gap-2 rounded-xl border px-5 py-3 text-sm font-semibold hover:border-amber-500 transition-colors"
                style={{ borderColor: 'var(--border-strong)', backgroundColor: 'var(--bg-secondary)' }}
              >
                <BookOpen className="h-4 w-4 text-amber-500" />
                Probar Mapa de Lectura
              </a>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-4 max-w-lg border-t" style={{ borderColor: 'var(--border-subtle)' }}>
              <div>
                <div className="font-editorial text-xl font-bold text-amber-500">10% – 15%</div>
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Descuento por volumen</div>
              </div>
              <div>
                <div className="font-editorial text-xl font-bold text-amber-500">Envío Gratis</div>
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Desde $35.000 CLP</div>
              </div>
              <div>
                <div className="font-editorial text-xl font-bold text-amber-500">E-Books</div>
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Descarga inmediata</div>
              </div>
            </div>
          </motion.div>

          {/* Featured Shelf Showcase */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-5"
          >
            <div
              className="rounded-3xl border p-5 sm:p-6"
              style={{
                backgroundColor: 'var(--bg-card)',
                borderColor: 'var(--border-subtle)',
                boxShadow: 'var(--shadow-card)'
              }}
            >
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-semibold uppercase tracking-widest text-amber-500">
                  Destacados del Librero
                </span>
                <span className="text-xs opacity-65">Haz clic para leer fragmento</span>
              </div>

              <div className="space-y-3">
                {spotlight.map((book) => (
                  <button
                    key={book.id}
                    type="button"
                    onClick={() => onOpenBook(book.id)}
                    className="group w-full flex items-center gap-4 rounded-2xl border p-3 text-left transition-all hover:border-amber-500/70"
                    style={{
                      backgroundColor: 'var(--bg-secondary)',
                      borderColor: 'var(--border-subtle)'
                    }}
                  >
                    <BookCover
                      src={book.cover_url}
                      title={book.title}
                      author={book.author}
                      genre={book.genre}
                      accentColor={book.accent_color}
                      className="h-24 w-16 shrink-0 shadow-lg transition-transform group-hover:scale-105"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 text-[11px] text-amber-500 font-medium">
                        <span>{book.genre}</span>
                        <span>•</span>
                        <span className="inline-flex items-center gap-0.5">
                          <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                          {book.rating_avg.toFixed(1)}
                        </span>
                      </div>
                      <h3 className="font-editorial font-bold text-base truncate mt-0.5 group-hover:text-amber-500 transition-colors">
                        {book.title}
                      </h3>
                      <p className="text-xs truncate" style={{ color: 'var(--text-secondary)' }}>
                        {book.author}
                      </p>
                      <div className="mt-2 flex items-center gap-2">
                        <span className="text-sm font-bold text-amber-500">{formatCLP(book.price)}</span>
                        {book.original_price && (
                          <span className="text-xs line-through opacity-50">
                            {formatCLP(book.original_price)}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
