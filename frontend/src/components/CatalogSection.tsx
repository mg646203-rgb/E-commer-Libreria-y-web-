import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  BookOpen,
  Filter,
  Loader2,
  RotateCcw,
  ShoppingBag,
  SlidersHorizontal,
  Star,
  Tablet
} from 'lucide-react';
import { Book, CartFormat } from '../types';
import { formatCLP } from '../lib/api';
import { BookCover } from './BookCover';

interface CatalogSectionProps {
  books: Book[];
  genres: string[];
  total: number;
  loading: boolean;
  loadingMore: boolean;
  hasMore: boolean;
  selectedGenre: string;
  onGenreChange: (genre: string) => void;
  selectedFormat: string;
  onFormatChange: (format: string) => void;
  inStockOnly: boolean;
  onInStockChange: (val: boolean) => void;
  maxPrice: number;
  onMaxPriceChange: (val: number) => void;
  sortBy: string;
  onSortChange: (sort: string) => void;
  selectedMood: string;
  searchQuery: string;
  onResetFilters: () => void;
  onLoadMore: () => void;
  onOpenBook: (id: number) => void;
  onQuickAdd: (book: Book, format: CartFormat) => void;
}

export function CatalogSection({
  books,
  genres,
  total,
  loading,
  loadingMore,
  hasMore,
  selectedGenre,
  onGenreChange,
  selectedFormat,
  onFormatChange,
  inStockOnly,
  onInStockChange,
  maxPrice,
  onMaxPriceChange,
  sortBy,
  onSortChange,
  selectedMood,
  searchQuery,
  onResetFilters,
  onLoadMore,
  onOpenBook,
  onQuickAdd
}: CatalogSectionProps) {
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !hasMore || loading || loadingMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          onLoadMore();
        }
      },
      { rootMargin: '220px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, loading, loadingMore, onLoadMore]);

  const hasActiveFilters =
    selectedGenre !== 'Todos' ||
    selectedFormat !== 'Todos' ||
    inStockOnly ||
    maxPrice < 50000 ||
    Boolean(selectedMood) ||
    Boolean(searchQuery.trim());

  return (
    <section id="catalogo" className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-500">
            Catálogo Vivo
          </span>
          <h2 className="font-editorial text-3xl font-bold mt-1">
            La Estantería Infinita
          </h2>
          <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
            Mostrando {books.length} de {total} títulos seleccionados
            {selectedMood && ` · Ánimo: "${selectedMood}"`}
            {searchQuery.trim() && ` · Búsqueda: "${searchQuery.trim()}"`}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium hover:border-amber-500 transition-colors"
              style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-secondary)' }}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Restablecer filtros
            </button>
          )}

          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 opacity-60" />
            <select
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value)}
              className="rounded-xl border px-3 py-2 text-xs font-medium outline-none focus:border-amber-500"
              style={{
                backgroundColor: 'var(--bg-secondary)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)'
              }}
            >
              <option value="featured">Destacados</option>
              <option value="rating">Mejor valorados</option>
              <option value="price_asc">Menor precio</option>
              <option value="price_desc">Mayor precio</option>
              <option value="newest">Más recientes</option>
            </select>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div
        className="rounded-2xl border p-4 mb-8 space-y-4"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-subtle)'
        }}
      >
        {/* Genre Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <Filter className="w-4 h-4 text-amber-500 shrink-0 mr-1" />
          {['Todos', ...genres].map((genre) => {
            const active = selectedGenre === genre;
            return (
              <button
                key={genre}
                type="button"
                onClick={() => onGenreChange(genre)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  active
                    ? 'bg-gradient-to-r from-amber-600 to-orange-600 text-white shadow'
                    : 'border hover:border-amber-500/60'
                }`}
                style={
                  active
                    ? undefined
                    : {
                        backgroundColor: 'var(--bg-secondary)',
                        borderColor: 'var(--border-subtle)'
                      }
                }
              >
                {genre}
              </button>
            );
          })}
        </div>

        {/* Format, Price & Availability Controls */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3 border-t items-center" style={{ borderColor: 'var(--border-subtle)' }}>
          {/* Format */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium opacity-70 shrink-0">Formato:</span>
            <div className="flex rounded-xl p-1 gap-1" style={{ backgroundColor: 'var(--bg-secondary)' }}>
              {['Todos', 'Físico', 'E-book'].map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => onFormatChange(fmt)}
                  className={`rounded-lg px-3 py-1 text-xs font-medium transition-all ${
                    selectedFormat === fmt ? 'bg-amber-600 text-white shadow-sm' : 'opacity-75 hover:opacity-100'
                  }`}
                >
                  {fmt}
                </button>
              ))}
            </div>
          </div>

          {/* Price Range */}
          <div className="flex items-center gap-3">
            <span className="text-xs font-medium opacity-70 shrink-0">
              Hasta <strong className="text-amber-500">{formatCLP(maxPrice)}</strong>
            </span>
            <input
              type="range"
              min={10000}
              max={50000}
              step={2000}
              value={maxPrice}
              onChange={(e) => onMaxPriceChange(Number(e.target.value))}
              className="w-full accent-amber-500 cursor-pointer"
            />
          </div>

          {/* Stock toggle */}
          <div className="flex md:justify-end">
            <label className="inline-flex items-center gap-2.5 cursor-pointer text-xs font-medium">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => onInStockChange(e.target.checked)}
                className="h-4 w-4 rounded accent-amber-500"
              />
              <span>Solo disponibles ahora</span>
            </label>
          </div>
        </div>
      </div>

      {/* Book Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="h-[420px] rounded-2xl border animate-pulse"
              style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }}
            />
          ))}
        </div>
      ) : books.length === 0 ? (
        <div
          className="rounded-3xl border p-12 text-center"
          style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }}
        >
          <BookOpen className="w-10 h-10 text-amber-500 mx-auto mb-3 opacity-80" />
          <h3 className="font-editorial text-xl font-bold">No encontramos libros con esos filtros</h3>
          <p className="text-sm mt-1 mb-5" style={{ color: 'var(--text-secondary)' }}>
            Prueba ajustando el rango de precio, género o término de búsqueda.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="rounded-xl bg-amber-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-amber-500 transition-colors"
          >
            Ver todo el catálogo
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {books.map((book, idx) => {
              const preferredFormat: CartFormat =
                book.format === 'E-book' || (book.format === 'Ambos' && book.stock <= 0)
                  ? 'E-book'
                  : 'Físico';
              const isOutOfPhysical = book.format === 'Físico' && book.stock <= 0;

              return (
                <motion.article
                  key={book.id}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: Math.min(idx % 8, 7) * 0.04 }}
                  className="group flex flex-col rounded-2xl border overflow-hidden transition-all hover:border-amber-500/60 hover:-translate-y-1"
                  style={{
                    backgroundColor: 'var(--bg-card)',
                    borderColor: 'var(--border-subtle)',
                    boxShadow: 'var(--shadow-card)'
                  }}
                >
                  {/* Cover */}
                  <div
                    onClick={() => onOpenBook(book.id)}
                    className="relative p-4 pb-2 cursor-pointer flex justify-center"
                    style={{
                      background: `linear-gradient(180deg, ${book.accent_color}18 0%, transparent 100%)`
                    }}
                  >
                    <BookCover
                      src={book.cover_url}
                      title={book.title}
                      author={book.author}
                      genre={book.genre}
                      accentColor={book.accent_color}
                      className="h-60 w-42 shadow-xl transition-transform duration-300 group-hover:scale-[1.03]"
                    />

                    {/* Badges */}
                    <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                      {book.original_price && (
                        <span className="rounded-full bg-orange-600 px-2.5 py-0.5 text-[10px] font-bold text-white shadow">
                          -{Math.round((1 - book.price / book.original_price) * 100)}%
                        </span>
                      )}
                      {book.format !== 'E-book' && book.stock > 0 && book.stock <= 4 && (
                        <span className="rounded-full bg-amber-500/90 px-2.5 py-0.5 text-[10px] font-bold text-black shadow">
                          Últimas {book.stock} ud.
                        </span>
                      )}
                    </div>

                    <div className="absolute top-3 right-3">
                      <span
                        className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold backdrop-blur-md"
                        style={{
                          backgroundColor: 'rgba(0,0,0,0.55)',
                          borderColor: 'rgba(255,255,255,0.16)',
                          color: '#fde68a'
                        }}
                      >
                        {book.format === 'E-book' && <Tablet className="w-2.5 h-2.5" />}
                        {book.format}
                      </span>
                    </div>
                  </div>

                  {/* Info */}
                  <div className="flex flex-1 flex-col p-4 pt-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-amber-500 truncate">{book.genre}</span>
                      <span className="inline-flex items-center gap-1 opacity-80 shrink-0">
                        <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                        {book.rating_avg.toFixed(1)}
                      </span>
                    </div>

                    <h3
                      onClick={() => onOpenBook(book.id)}
                      className="font-editorial text-lg font-bold leading-snug mt-1 cursor-pointer line-clamp-2 group-hover:text-amber-500 transition-colors"
                    >
                      {book.title}
                    </h3>
                    <p className="text-xs mt-0.5 truncate" style={{ color: 'var(--text-secondary)' }}>
                      {book.author}
                    </p>

                    <div className="mt-auto pt-4 flex items-center justify-between gap-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                      <div>
                        <div className="text-base font-bold text-amber-500">{formatCLP(book.price)}</div>
                        {book.original_price && (
                          <div className="text-[11px] line-through opacity-50">
                            {formatCLP(book.original_price)}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onOpenBook(book.id)}
                          title="Leer fragmento y ficha"
                          className="rounded-xl border px-2.5 py-2 text-xs font-medium hover:border-amber-500 transition-colors"
                          style={{ borderColor: 'var(--border-subtle)' }}
                        >
                          <BookOpen className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          disabled={isOutOfPhysical}
                          onClick={() => onQuickAdd(book, preferredFormat)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 px-3 py-2 text-xs font-semibold text-white hover:from-amber-500 hover:to-orange-500 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                          <span>{isOutOfPhysical ? 'Agotado' : 'Añadir'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>

          {/* Infinite scroll sentinel & Load More fallback */}
          <div ref={sentinelRef} className="mt-10 flex flex-col items-center justify-center gap-3">
            {loadingMore && (
              <div className="inline-flex items-center gap-2 text-sm text-amber-500">
                <Loader2 className="w-4 h-4 animate-spin" />
                Desplegando más volúmenes de la estantería...
              </div>
            )}
            {hasMore && !loadingMore && (
              <button
                type="button"
                onClick={onLoadMore}
                className="rounded-xl border px-6 py-2.5 text-sm font-semibold hover:border-amber-500 transition-colors"
                style={{ borderColor: 'var(--border-strong)', backgroundColor: 'var(--bg-secondary)' }}
              >
                Cargar más libros
              </button>
            )}
            {!hasMore && books.length > 0 && (
              <p className="text-xs opacity-55">
                Has recorrido los {books.length} títulos disponibles para esta selección.
              </p>
            )}
          </div>
        </>
      )}
    </section>
  );
}
