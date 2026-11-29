import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpen,
  Check,
  FileText,
  Layers,
  MessageSquare,
  ShoppingBag,
  Star,
  Tablet,
  Type,
  X
} from 'lucide-react';
import { apiRequest, formatCLP, getBookPriceForFormat } from '../lib/api';
import { Book, CartFormat, Review } from '../types';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { BookCover } from './BookCover';

interface BookDetailModalProps {
  bookId: number | null;
  onClose: () => void;
  onSelectBook: (id: number) => void;
  onOpenAuth: () => void;
}

export function BookDetailModal({
  bookId,
  onClose,
  onSelectBook,
  onOpenAuth
}: BookDetailModalProps) {
  const { user } = useAuth();
  const { addItem } = useCart();

  const [book, setBook] = useState<Book | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [similar, setSimilar] = useState<Book[]>([]);
  const [loading, setLoading] = useState(false);

  const [tab, setTab] = useState<'overview' | 'excerpt' | 'reviews'>('overview');
  const [chosenFormat, setChosenFormat] = useState<CartFormat>('Físico');
  const [readerFontSize, setReaderFontSize] = useState<'sm' | 'base' | 'lg'>('base');
  const [readerWarm, setReaderWarm] = useState(true);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    if (!bookId) return;
    setLoading(true);
    setTab('overview');
    setAddedFeedback(false);

    apiRequest<{ book: Book; reviews: Review[]; similar: Book[] }>(`/books/${bookId}`)
      .then((res) => {
        setBook(res.book);
        setReviews(res.reviews);
        setSimilar(res.similar);
        if (res.book.format === 'E-book') {
          setChosenFormat('E-book');
        } else {
          setChosenFormat('Físico');
        }
      })
      .catch(() => {
        setBook(null);
      })
      .finally(() => setLoading(false));
  }, [bookId]);

  const handleAddToCart = () => {
    if (!book) return;
    addItem(book, chosenFormat, 1);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1800);
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!book) return;
    setReviewError('');
    setSubmittingReview(true);
    try {
      const res = await apiRequest<{
        review: Review;
        rating_avg: number;
        rating_count: number;
      }>(`/books/${book.id}/reviews`, {
        method: 'POST',
        body: JSON.stringify({ rating, comment })
      });
      setReviews((prev) => [res.review, ...prev]);
      setBook((prev) =>
        prev
          ? { ...prev, rating_avg: res.rating_avg, rating_count: res.rating_count }
          : prev
      );
      setComment('');
      setRating(5);
    } catch (err) {
      setReviewError(err instanceof Error ? err.message : 'No se pudo publicar la reseña');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (!bookId) return null;

  const activePrice = book ? getBookPriceForFormat(book.price, chosenFormat) : 0;
  const physicalUnavailable =
    book && chosenFormat === 'Físico' && (book.format === 'E-book' || book.stock <= 0);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.97 }}
          onClick={(e) => e.stopPropagation()}
          className="relative my-auto w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-3xl border shadow-2xl"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            borderColor: 'var(--border-strong)',
            color: 'var(--text-primary)'
          }}
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar detalle"
            className="sticky top-4 float-right mr-4 mt-4 z-30 rounded-full border p-2 backdrop-blur-md hover:border-amber-500 transition-colors"
            style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-subtle)' }}
          >
            <X className="w-5 h-5" />
          </button>

          {loading || !book ? (
            <div className="p-12 text-center opacity-70">Cargando ficha literaria...</div>
          ) : (
            <div className="p-5 sm:p-8 space-y-8">
              {/* Top Hero Split */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                <div className="md:col-span-4 flex justify-center">
                  <BookCover
                    src={book.cover_url}
                    title={book.title}
                    author={book.author}
                    genre={book.genre}
                    accentColor={book.accent_color}
                    className="h-80 w-56 shadow-2xl"
                  />
                </div>

                <div className="md:col-span-8 space-y-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-500">
                      {book.genre}
                    </span>
                    {book.mood_tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border px-2.5 py-0.5 text-[11px] opacity-75"
                        style={{ borderColor: 'var(--border-subtle)' }}
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>

                  <div>
                    <h2 className="font-editorial text-2xl sm:text-3xl font-bold leading-tight">
                      {book.title}
                    </h2>
                    <p className="text-base mt-1" style={{ color: 'var(--text-secondary)' }}>
                      por <strong className="font-semibold">{book.author}</strong>
                    </p>
                  </div>

                  <div className="flex items-center gap-4 text-sm">
                    <span className="inline-flex items-center gap-1.5 font-semibold">
                      <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                      {book.rating_avg.toFixed(1)}
                    </span>
                    <span className="opacity-65">({book.rating_count} reseñas)</span>
                    <span className="opacity-40">•</span>
                    <span className="font-mono-tech text-xs opacity-75">ISBN {book.isbn}</span>
                  </div>

                  {/* Format Selector */}
                  <div className="pt-2">
                    <span className="block text-xs font-semibold uppercase tracking-wider opacity-70 mb-2">
                      Selecciona el formato
                    </span>
                    <div className="grid grid-cols-2 gap-3 max-w-md">
                      {(book.format === 'Físico' || book.format === 'Ambos') && (
                        <button
                          type="button"
                          onClick={() => setChosenFormat('Físico')}
                          className={`rounded-2xl border p-3 text-left transition-all ${
                            chosenFormat === 'Físico' ? 'border-amber-500 ring-1 ring-amber-500' : ''
                          }`}
                          style={{
                            backgroundColor: 'var(--bg-secondary)',
                            borderColor: chosenFormat === 'Físico' ? 'var(--accent-primary)' : 'var(--border-subtle)'
                          }}
                        >
                          <div className="flex items-center justify-between text-xs font-semibold">
                            <span className="inline-flex items-center gap-1.5">
                              <BookOpen className="w-3.5 h-3.5 text-amber-500" />
                              Edición Física
                            </span>
                            <span className={book.stock > 0 ? 'text-emerald-400' : 'text-red-400'}>
                              {book.stock > 0 ? `${book.stock} disp.` : 'Agotado'}
                            </span>
                          </div>
                          <div className="text-base font-bold mt-1 text-amber-500">
                            {formatCLP(book.price)}
                          </div>
                        </button>
                      )}

                      {(book.format === 'E-book' || book.format === 'Ambos') && (
                        <button
                          type="button"
                          onClick={() => setChosenFormat('E-book')}
                          className={`rounded-2xl border p-3 text-left transition-all ${
                            chosenFormat === 'E-book' ? 'border-amber-500 ring-1 ring-amber-500' : ''
                          }`}
                          style={{
                            backgroundColor: 'var(--bg-secondary)',
                            borderColor: chosenFormat === 'E-book' ? 'var(--accent-primary)' : 'var(--border-subtle)'
                          }}
                        >
                          <div className="flex items-center justify-between text-xs font-semibold">
                            <span className="inline-flex items-center gap-1.5">
                              <Tablet className="w-3.5 h-3.5 text-amber-500" />
                              E-book Digital
                            </span>
                            <span className="text-emerald-400">Inmediato</span>
                          </div>
                          <div className="text-base font-bold mt-1 text-amber-500">
                            {formatCLP(getBookPriceForFormat(book.price, 'E-book'))}
                          </div>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Primary CTA */}
                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      type="button"
                      disabled={Boolean(physicalUnavailable)}
                      onClick={handleAddToCart}
                      className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-amber-900/30 hover:from-amber-500 hover:to-orange-500 transition-all disabled:opacity-45"
                    >
                      {addedFeedback ? (
                        <>
                          <Check className="w-4 h-4" />
                          ¡Agregado al carrito!
                        </>
                      ) : (
                        <>
                          <ShoppingBag className="w-4 h-4" />
                          Agregar {chosenFormat} · {formatCLP(activePrice)}
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setTab('excerpt')}
                      className="inline-flex items-center gap-2 rounded-xl border px-5 py-3 text-sm font-semibold hover:border-amber-500 transition-colors"
                      style={{ borderColor: 'var(--border-strong)', backgroundColor: 'var(--bg-secondary)' }}
                    >
                      <FileText className="w-4 h-4 text-amber-500" />
                      Leer fragmento
                    </button>
                  </div>
                </div>
              </div>

              {/* Navigation Tabs */}
              <div className="flex items-center gap-2 border-b pb-2" style={{ borderColor: 'var(--border-subtle)' }}>
                {[
                  { id: 'overview', label: 'Sinopsis y Ficha', icon: Layers },
                  { id: 'excerpt', label: 'Leer Fragmento', icon: BookOpen },
                  { id: 'reviews', label: `Reseñas (${reviews.length})`, icon: MessageSquare }
                ].map((item) => {
                  const Icon = item.icon;
                  const active = tab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTab(item.id as typeof tab)}
                      className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition-all ${
                        active ? 'bg-amber-600 text-white shadow' : 'opacity-75 hover:opacity-100'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {item.label}
                    </button>
                  );
                })}
              </div>

              {/* Tab Content */}
              {tab === 'overview' && (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                  <div className="md:col-span-7 space-y-3">
                    <h3 className="font-editorial text-lg font-bold">Sinopsis Editorial</h3>
                    <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                      {book.synopsis}
                    </p>
                  </div>
                  <div
                    className="md:col-span-5 rounded-2xl border p-4 space-y-2.5 text-xs"
                    style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-subtle)' }}
                  >
                    <h4 className="font-semibold uppercase tracking-wider text-amber-500 mb-2">
                      Ficha Técnica
                    </h4>
                    <div className="flex justify-between py-1 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
                      <span className="opacity-65">Editorial</span>
                      <span className="font-medium">{book.publisher}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
                      <span className="opacity-65">Páginas</span>
                      <span className="font-medium">{book.pages} pp.</span>
                    </div>
                    <div className="flex justify-between py-1 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
                      <span className="opacity-65">Año publicación</span>
                      <span className="font-medium">{book.year}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
                      <span className="opacity-65">Idioma</span>
                      <span className="font-medium">{book.language}</span>
                    </div>
                    <div className="flex justify-between py-1">
                      <span className="opacity-65">ISBN-13</span>
                      <span className="font-mono-tech font-medium">{book.isbn}</span>
                    </div>
                  </div>
                </div>
              )}

              {tab === 'excerpt' && (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-amber-500">
                      Vista Previa Interactiva — Primeras Páginas
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setReaderWarm((w) => !w)}
                        className="rounded-lg border px-2.5 py-1 text-xs font-medium"
                        style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-secondary)' }}
                      >
                        Papel: {readerWarm ? 'Sepia Cálido' : 'Nocturno'}
                      </button>
                      <div className="flex items-center gap-1 rounded-lg border px-2 py-1" style={{ borderColor: 'var(--border-subtle)' }}>
                        <Type className="w-3.5 h-3.5 opacity-60 mr-1" />
                        {(['sm', 'base', 'lg'] as const).map((sz) => (
                          <button
                            key={sz}
                            type="button"
                            onClick={() => setReaderFontSize(sz)}
                            className={`px-1.5 rounded text-xs font-semibold ${
                              readerFontSize === sz ? 'bg-amber-600 text-white' : 'opacity-65'
                            }`}
                          >
                            {sz === 'sm' ? 'A-' : sz === 'base' ? 'A' : 'A+'}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div
                    className="rounded-2xl border p-6 sm:p-8 shadow-inner transition-colors"
                    style={{
                      backgroundColor: readerWarm ? '#fcf5e5' : '#14110f',
                      color: readerWarm ? '#291d12' : '#ebe4d5',
                      borderColor: 'var(--border-strong)'
                    }}
                  >
                    <div
                      className={`font-editorial whitespace-pre-line leading-relaxed max-w-2xl mx-auto ${
                        readerFontSize === 'sm'
                          ? 'text-sm'
                          : readerFontSize === 'lg'
                          ? 'text-lg'
                          : 'text-base'
                      }`}
                    >
                      {book.excerpt}
                    </div>
                  </div>
                </div>
              )}

              {tab === 'reviews' && (
                <div className="space-y-5">
                  {user ? (
                    <form
                      onSubmit={handleSubmitReview}
                      className="rounded-2xl border p-4 space-y-3"
                      style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-subtle)' }}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase tracking-wider text-amber-500">
                          Publicar tu reseña como {user.name}
                        </span>
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() => setRating(star)}
                              className="p-0.5"
                            >
                              <Star
                                className={`w-4 h-4 ${
                                  star <= rating
                                    ? 'fill-amber-500 text-amber-500'
                                    : 'opacity-30'
                                }`}
                              />
                            </button>
                          ))}
                        </div>
                      </div>
                      <textarea
                        rows={2}
                        required
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="¿Qué te pareció esta obra?"
                        className="w-full rounded-xl border p-3 text-sm outline-none focus:border-amber-500"
                        style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)' }}
                      />
                      {reviewError && <p className="text-xs text-red-400">{reviewError}</p>}
                      <button
                        type="submit"
                        disabled={submittingReview}
                        className="rounded-xl bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-500 transition-colors disabled:opacity-50"
                      >
                        {submittingReview ? 'Publicando...' : 'Publicar Reseña'}
                      </button>
                    </form>
                  ) : (
                    <div
                      className="flex items-center justify-between rounded-2xl border p-4 text-sm"
                      style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-subtle)' }}
                    >
                      <span style={{ color: 'var(--text-secondary)' }}>
                        Inicia sesión para compartir tu reseña con otros lectores.
                      </span>
                      <button
                        type="button"
                        onClick={onOpenAuth}
                        className="rounded-xl bg-amber-600 px-3.5 py-1.5 text-xs font-semibold text-white"
                      >
                        Ingresar
                      </button>
                    </div>
                  )}

                  <div className="space-y-3">
                    {reviews.length === 0 ? (
                      <p className="text-sm opacity-65">Sé el primero en reseñar este título.</p>
                    ) : (
                      reviews.map((rev) => (
                        <div
                          key={rev.id}
                          className="rounded-2xl border p-4"
                          style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-subtle)' }}
                        >
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="text-sm font-semibold">{rev.user_name}</span>
                            <div className="flex items-center gap-0.5">
                              {Array.from({ length: rev.rating }).map((_, idx) => (
                                <Star key={idx} className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                              ))}
                            </div>
                          </div>
                          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                            {rev.comment}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* Similar Books */}
              {similar.length > 0 && (
                <div className="pt-4 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                  <h3 className="font-editorial text-lg font-bold mb-3">
                    También podría fascinarte
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {similar.map((sim) => (
                      <button
                        key={sim.id}
                        type="button"
                        onClick={() => onSelectBook(sim.id)}
                        className="group rounded-xl border p-2.5 text-left hover:border-amber-500/60 transition-colors"
                        style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-subtle)' }}
                      >
                        <BookCover
                          src={sim.cover_url}
                          title={sim.title}
                          author={sim.author}
                          genre={sim.genre}
                          accentColor={sim.accent_color}
                          className="h-32 w-full mb-2"
                        />
                        <p className="font-editorial text-xs font-bold truncate group-hover:text-amber-500">
                          {sim.title}
                        </p>
                        <p className="text-[11px] opacity-65 truncate">{sim.author}</p>
                        <p className="text-xs font-semibold text-amber-500 mt-1">{formatCLP(sim.price)}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
