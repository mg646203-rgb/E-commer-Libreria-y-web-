import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  BookPlus,
  Edit3,
  Package,
  Plus,
  RefreshCw,
  ShieldAlert,
  Trash2,
  TrendingUp,
  X
} from 'lucide-react';
import { apiRequest, formatCLP } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { AdminMetrics, Book, BookFormat, Order } from '../types';

interface AdminPageProps {
  onOpenAuth: () => void;
  onCatalogMutated: () => void;
}

const EMPTY_BOOK_FORM = {
  title: '',
  author: '',
  genre: 'Ficción',
  price: 15990,
  original_price: '',
  format: 'Ambos' as BookFormat,
  isbn: '',
  pages: 320,
  publisher: 'Editorial Infinita',
  year: 2026,
  language: 'Español',
  stock: 12,
  cover_url: '',
  accent_color: '#d97706',
  mood_tags: 'reflexivo, curioso',
  synopsis: '',
  excerpt: '',
  featured: false
};

export function AdminPage({ onOpenAuth, onCatalogMutated }: AdminPageProps) {
  const { user, loading: authLoading } = useAuth();
  const [metrics, setMetrics] = useState<AdminMetrics | null>(null);
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'inventory' | 'orders'>('dashboard');
  const [searchFilter, setSearchFilter] = useState('');

  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [showBookModal, setShowBookModal] = useState(false);
  const [form, setForm] = useState(EMPTY_BOOK_FORM);
  const [savingBook, setSavingBook] = useState(false);
  const [formError, setFormError] = useState('');

  const loadData = useCallback(async () => {
    if (!user || user.role !== 'admin') return;
    setLoading(true);
    try {
      const [metricsRes, booksRes] = await Promise.all([
        apiRequest<AdminMetrics>('/admin/metrics'),
        apiRequest<{ items: Book[] }>('/books?limit=50&sort=newest')
      ]);
      setMetrics(metricsRes);
      setBooks(booksRes.items);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  if (authLoading) {
    return <div className="p-16 text-center opacity-70">Verificando permisos...</div>;
  }

  if (!user || user.role !== 'admin') {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center space-y-4">
        <ShieldAlert className="w-12 h-12 text-orange-500 mx-auto" />
        <h1 className="font-editorial text-3xl font-bold">Acceso Restringido</h1>
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          El Panel de Administración requiere una sesión con rol <strong>Administrador</strong>.
        </p>
        <div className="flex justify-center gap-3">
          <Link to="/" className="rounded-xl border px-4 py-2.5 text-sm font-medium" style={{ borderColor: 'var(--border-subtle)' }}>
            Volver al inicio
          </Link>
          <button
            type="button"
            onClick={onOpenAuth}
            className="rounded-xl bg-amber-600 px-5 py-2.5 text-sm font-semibold text-white"
          >
            Ingresar como Admin
          </button>
        </div>
      </div>
    );
  }

  const openCreateModal = () => {
    setEditingBook(null);
    setForm(EMPTY_BOOK_FORM);
    setFormError('');
    setShowBookModal(true);
  };

  const openEditModal = (book: Book) => {
    setEditingBook(book);
    setForm({
      title: book.title,
      author: book.author,
      genre: book.genre,
      price: book.price,
      original_price: book.original_price ? String(book.original_price) : '',
      format: book.format,
      isbn: book.isbn,
      pages: book.pages,
      publisher: book.publisher,
      year: book.year,
      language: book.language,
      stock: book.stock,
      cover_url: book.cover_url,
      accent_color: book.accent_color,
      mood_tags: book.mood_tags.join(', '),
      synopsis: book.synopsis,
      excerpt: book.excerpt,
      featured: book.featured
    });
    setFormError('');
    setShowBookModal(true);
  };

  const handleSaveBook = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setSavingBook(true);

    const payload = {
      ...form,
      price: Number(form.price),
      original_price: form.original_price ? Number(form.original_price) : null,
      pages: Number(form.pages),
      year: Number(form.year),
      stock: Number(form.stock)
    };

    try {
      if (editingBook) {
        await apiRequest(`/books/${editingBook.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload)
        });
      } else {
        await apiRequest('/books', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
      }
      setShowBookModal(false);
      await loadData();
      onCatalogMutated();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Error guardando libro.');
    } finally {
      setSavingBook(false);
    }
  };

  const handleDeleteBook = async (book: Book) => {
    if (!window.confirm(`¿Eliminar "${book.title}" del catálogo?`)) return;
    await apiRequest(`/books/${book.id}`, { method: 'DELETE' });
    await loadData();
    onCatalogMutated();
  };

  const handleQuickRestock = async (bookId: number, currentStock: number, delta = 10) => {
    await apiRequest(`/books/${bookId}`, {
      method: 'PUT',
      body: JSON.stringify({ stock: Math.max(0, currentStock + delta) })
    });
    await loadData();
    onCatalogMutated();
  };

  const handleUpdateOrderStatus = async (orderId: number, status: Order['status']) => {
    await apiRequest(`/admin/orders/${orderId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    });
    await loadData();
  };

  const filteredBooks = books.filter(
    (b) =>
      b.title.toLowerCase().includes(searchFilter.toLowerCase()) ||
      b.author.toLowerCase().includes(searchFilter.toLowerCase()) ||
      b.isbn.includes(searchFilter)
  );

  const maxTimelineRev = Math.max(1, ...(metrics?.salesTimeline.map((d) => d.revenue) || [1]));
  const maxGenreRev = Math.max(1, ...(metrics?.salesByGenre.map((g) => g.revenue) || [1]));

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-500 hover:underline mb-2">
            <ArrowLeft className="w-3.5 h-3.5" />
            Volver a la tienda
          </Link>
          <h1 className="font-editorial text-3xl font-bold">Panel de Administración</h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Métricas en tiempo real, alertas de inventario y gestión CRUD de La Estantería Infinita.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void loadData()}
            className="inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-xs font-semibold hover:border-amber-500"
            style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-secondary)' }}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Actualizar
          </button>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg"
          >
            <BookPlus className="w-4 h-4" />
            Nuevo Libro
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b pb-3" style={{ borderColor: 'var(--border-subtle)' }}>
        {[
          { id: 'dashboard', label: 'Métricas y Analítica', icon: BarChart3 },
          { id: 'inventory', label: `Inventario (${books.length})`, icon: Package },
          { id: 'orders', label: `Pedidos (${metrics?.recentOrders.length || 0})`, icon: TrendingUp }
        ].map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id as typeof activeTab)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition-all ${
                active ? 'bg-amber-600 text-white shadow' : 'opacity-75 hover:opacity-100'
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* DASHBOARD TAB */}
      {activeTab === 'dashboard' && metrics && (
        <div className="space-y-6">
          {/* KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl border p-5" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }}>
              <span className="text-xs uppercase tracking-wider opacity-65">Ingresos Totales</span>
              <div className="font-editorial text-2xl font-bold text-amber-500 mt-1">
                {formatCLP(metrics.summary.totalRevenue)}
              </div>
              <span className="text-xs opacity-60">{metrics.summary.totalOrders} pedidos registrados</span>
            </div>

            <div className="rounded-2xl border p-5" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }}>
              <span className="text-xs uppercase tracking-wider opacity-65">Ticket Promedio</span>
              <div className="font-editorial text-2xl font-bold mt-1">
                {formatCLP(metrics.summary.avgOrderValue)}
              </div>
              <span className="text-xs opacity-60">Por orden completada</span>
            </div>

            <div className="rounded-2xl border p-5" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }}>
              <span className="text-xs uppercase tracking-wider opacity-65">Catálogo Activo</span>
              <div className="font-editorial text-2xl font-bold mt-1">
                {metrics.summary.totalBooks} títulos
              </div>
              <span className="text-xs opacity-60">{metrics.summary.totalUnits} unidades físicas/digitales</span>
            </div>

            <div
              className="rounded-2xl border p-5"
              style={{
                backgroundColor: metrics.summary.lowStockCount > 0 ? 'rgba(234, 88, 12, 0.1)' : 'var(--bg-card)',
                borderColor: metrics.summary.lowStockCount > 0 ? 'rgba(234, 88, 12, 0.45)' : 'var(--border-subtle)'
              }}
            >
              <span className="text-xs uppercase tracking-wider text-orange-400 font-semibold">Alertas Bajo Stock</span>
              <div className="font-editorial text-2xl font-bold text-orange-400 mt-1">
                {metrics.summary.lowStockCount} libros
              </div>
              <span className="text-xs opacity-70">Con 5 o menos unidades</span>
            </div>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Sales Timeline Chart */}
            <div className="lg:col-span-7 rounded-2xl border p-5 space-y-4" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }}>
              <div>
                <h3 className="font-editorial text-lg font-bold">Evolución de Ventas</h3>
                <p className="text-xs opacity-65">Ingresos diarios por fecha de orden</p>
              </div>
              <div className="flex items-end gap-3 h-48 pt-4">
                {metrics.salesTimeline.map((point) => {
                  const heightPct = Math.max(12, Math.round((point.revenue / maxTimelineRev) * 100));
                  return (
                    <div key={point.date} className="flex-1 flex flex-col items-center justify-end h-full group">
                      <span className="text-[10px] font-semibold text-amber-500 opacity-0 group-hover:opacity-100 transition-opacity mb-1">
                        {formatCLP(point.revenue)}
                      </span>
                      <div
                        className="w-full max-w-[44px] rounded-t-xl bg-gradient-to-t from-amber-600 to-orange-400 transition-all group-hover:brightness-110"
                        style={{ height: `${heightPct}%` }}
                      />
                      <span className="text-[10px] opacity-60 mt-2 font-mono-tech">
                        {point.date.slice(5)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Sales by Genre */}
            <div className="lg:col-span-5 rounded-2xl border p-5 space-y-4" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }}>
              <div>
                <h3 className="font-editorial text-lg font-bold">Ventas por Género</h3>
                <p className="text-xs opacity-65">Participación de ingresos por categoría</p>
              </div>
              <div className="space-y-3">
                {metrics.salesByGenre.map((g) => (
                  <div key={g.genre} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold">{g.genre} ({g.units} ud.)</span>
                      <span className="text-amber-500 font-semibold">{formatCLP(g.revenue)}</span>
                    </div>
                    <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-secondary)' }}>
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-amber-500 to-orange-500"
                        style={{ width: `${Math.max(8, Math.round((g.revenue / maxGenreRev) * 100))}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Best Sellers & Low Stock */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 rounded-2xl border p-5 space-y-3" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }}>
              <h3 className="font-editorial text-lg font-bold">Libros Más Vendidos</h3>
              <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                {metrics.bestSellers.map((item, idx) => (
                  <div key={item.title} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-500/15 font-bold text-amber-500 shrink-0">
                        {idx + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="font-semibold truncate">{item.title}</p>
                        <p className="opacity-65 truncate">{item.author}</p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-bold text-amber-500">{item.unitsSold} vendidos</p>
                      <p className="opacity-65">{formatCLP(item.revenue)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6 rounded-2xl border p-5 space-y-3" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }}>
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-orange-500" />
                <h3 className="font-editorial text-lg font-bold">Alertas de Bajo Stock (≤ 5)</h3>
              </div>
              {metrics.lowStockBooks.length === 0 ? (
                <p className="text-sm opacity-65 py-4">Todo el inventario físico cuenta con stock saludable.</p>
              ) : (
                <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                  {metrics.lowStockBooks.map((b) => (
                    <div key={b.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                      <div className="min-w-0">
                        <p className="font-semibold truncate">{b.title}</p>
                        <p className="opacity-65 truncate">{b.author} · {b.genre}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="rounded-full bg-red-500/15 px-2.5 py-0.5 font-bold text-red-400">
                          {b.stock} disp.
                        </span>
                        <button
                          type="button"
                          onClick={() => void handleQuickRestock(b.id, b.stock, 10)}
                          className="inline-flex items-center gap-1 rounded-lg bg-amber-600/20 border border-amber-500/40 px-2.5 py-1 font-semibold text-amber-400 hover:bg-amber-600/30"
                        >
                          <Plus className="w-3 h-3" /> 10 ud.
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* INVENTORY CRUD TAB */}
      {activeTab === 'inventory' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <input
              type="text"
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              placeholder="Filtrar inventario por título, autor o ISBN..."
              className="w-full sm:max-w-sm rounded-xl border px-3.5 py-2 text-sm outline-none focus:border-amber-500"
              style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-subtle)' }}
            />
          </div>

          <div className="overflow-x-auto rounded-2xl border" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }}>
            <table className="w-full text-left text-xs">
              <thead className="border-b uppercase tracking-wider opacity-70" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-secondary)' }}>
                <tr>
                  <th className="px-4 py-3">Libro</th>
                  <th className="px-4 py-3">Género</th>
                  <th className="px-4 py-3">Formato</th>
                  <th className="px-4 py-3">Precio</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                {filteredBooks.map((book) => (
                  <tr key={book.id} className="hover:bg-amber-500/5">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-sm">{book.title}</div>
                      <div className="opacity-65">{book.author} · <span className="font-mono-tech">{book.isbn}</span></div>
                    </td>
                    <td className="px-4 py-3">{book.genre}</td>
                    <td className="px-4 py-3">{book.format}</td>
                    <td className="px-4 py-3 font-semibold text-amber-500">{formatCLP(book.price)}</td>
                    <td className="px-4 py-3">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => void handleQuickRestock(book.id, book.stock, -1)}
                          className="rounded border px-1.5 py-0.5 hover:border-amber-500"
                          style={{ borderColor: 'var(--border-subtle)' }}
                        >
                          -
                        </button>
                        <span className={`font-bold min-w-6 text-center ${book.stock <= 5 && book.format !== 'E-book' ? 'text-orange-400' : ''}`}>
                          {book.format === 'E-book' ? '∞' : book.stock}
                        </span>
                        <button
                          type="button"
                          onClick={() => void handleQuickRestock(book.id, book.stock, 1)}
                          className="rounded border px-1.5 py-0.5 hover:border-amber-500"
                          style={{ borderColor: 'var(--border-subtle)' }}
                        >
                          +
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(book)}
                          className="rounded-lg border p-1.5 hover:border-amber-500 hover:text-amber-500"
                          style={{ borderColor: 'var(--border-subtle)' }}
                          title="Editar libro"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteBook(book)}
                          className="rounded-lg border p-1.5 hover:border-red-500 hover:text-red-400"
                          style={{ borderColor: 'var(--border-subtle)' }}
                          title="Eliminar libro"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ORDERS TAB */}
      {activeTab === 'orders' && metrics && (
        <div className="overflow-x-auto rounded-2xl border" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }}>
          <table className="w-full text-left text-xs">
            <thead className="border-b uppercase tracking-wider opacity-70" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-secondary)' }}>
              <tr>
                <th className="px-4 py-3">N° Orden</th>
                <th className="px-4 py-3">Cliente</th>
                <th className="px-4 py-3">Entrega</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
              {metrics.recentOrders.map((ord) => (
                <tr key={ord.id}>
                  <td className="px-4 py-3 font-mono-tech font-semibold text-amber-500">{ord.order_number}</td>
                  <td className="px-4 py-3">
                    <div className="font-semibold">{ord.customer_name}</div>
                    <div className="opacity-65">{ord.customer_email}</div>
                  </td>
                  <td className="px-4 py-3 capitalize">{ord.delivery_method}</td>
                  <td className="px-4 py-3 font-bold">{formatCLP(ord.total)}</td>
                  <td className="px-4 py-3">
                    <select
                      value={ord.status}
                      onChange={(e) => void handleUpdateOrderStatus(ord.id, e.target.value as Order['status'])}
                      className="rounded-lg border px-2.5 py-1 text-xs font-semibold outline-none focus:border-amber-500"
                      style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                    >
                      <option value="Procesando">Procesando</option>
                      <option value="Preparando">Preparando</option>
                      <option value="En camino">En camino</option>
                      <option value="Entregado">Entregado</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* CREATE / EDIT BOOK MODAL */}
      {showBookModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 overflow-y-auto" onClick={() => setShowBookModal(false)}>
          <div
            onClick={(e) => e.stopPropagation()}
            className="my-auto w-full max-w-2xl rounded-3xl border p-6 shadow-2xl space-y-4"
            style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-strong)' }}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-2xl font-bold">
                {editingBook ? `Editar "${editingBook.title}"` : 'Agregar Nuevo Libro'}
              </h2>
              <button type="button" onClick={() => setShowBookModal(false)} className="p-1.5 rounded-lg hover:bg-amber-500/10">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveBook} className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-medium mb-1 opacity-75">Título *</label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full rounded-xl border px-3 py-2 outline-none focus:border-amber-500"
                  style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)' }}
                />
              </div>
              <div>
                <label className="block font-medium mb-1 opacity-75">Autor *</label>
                <input
                  required
                  value={form.author}
                  onChange={(e) => setForm({ ...form, author: e.target.value })}
                  className="w-full rounded-xl border px-3 py-2 outline-none focus:border-amber-500"
                  style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)' }}
                />
              </div>
              <div>
                <label className="block font-medium mb-1 opacity-75">Género *</label>
                <input
                  required
                  value={form.genre}
                  onChange={(e) => setForm({ ...form, genre: e.target.value })}
                  className="w-full rounded-xl border px-3 py-2 outline-none focus:border-amber-500"
                  style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)' }}
                />
              </div>
              <div>
                <label className="block font-medium mb-1 opacity-75">ISBN-13 *</label>
                <input
                  required
                  value={form.isbn}
                  onChange={(e) => setForm({ ...form, isbn: e.target.value })}
                  className="w-full font-mono-tech rounded-xl border px-3 py-2 outline-none focus:border-amber-500"
                  style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)' }}
                />
              </div>
              <div>
                <label className="block font-medium mb-1 opacity-75">Precio (CLP) *</label>
                <input
                  type="number"
                  required
                  min={1000}
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                  className="w-full rounded-xl border px-3 py-2 outline-none focus:border-amber-500"
                  style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)' }}
                />
              </div>
              <div>
                <label className="block font-medium mb-1 opacity-75">Stock Físico *</label>
                <input
                  type="number"
                  required
                  min={0}
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
                  className="w-full rounded-xl border px-3 py-2 outline-none focus:border-amber-500"
                  style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)' }}
                />
              </div>
              <div>
                <label className="block font-medium mb-1 opacity-75">Formato</label>
                <select
                  value={form.format}
                  onChange={(e) => setForm({ ...form, format: e.target.value as BookFormat })}
                  className="w-full rounded-xl border px-3 py-2 outline-none focus:border-amber-500"
                  style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                >
                  <option value="Ambos">Ambos (Físico y E-book)</option>
                  <option value="Físico">Solo Físico</option>
                  <option value="E-book">Solo E-book</option>
                </select>
              </div>
              <div>
                <label className="block font-medium mb-1 opacity-75">Etiquetas de ánimo (coma)</label>
                <input
                  value={form.mood_tags}
                  onChange={(e) => setForm({ ...form, mood_tags: e.target.value })}
                  className="w-full rounded-xl border px-3 py-2 outline-none focus:border-amber-500"
                  style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)' }}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-medium mb-1 opacity-75">Sinopsis</label>
                <textarea
                  rows={2}
                  value={form.synopsis}
                  onChange={(e) => setForm({ ...form, synopsis: e.target.value })}
                  className="w-full rounded-xl border px-3 py-2 outline-none focus:border-amber-500"
                  style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)' }}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-medium mb-1 opacity-75">Fragmento de lectura</label>
                <textarea
                  rows={3}
                  value={form.excerpt}
                  onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                  className="w-full rounded-xl border px-3 py-2 outline-none focus:border-amber-500"
                  style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)' }}
                />
              </div>

              <label className="sm:col-span-2 inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                  className="accent-amber-500"
                />
                <span>Destacar en portada (Hero)</span>
              </label>

              {formError && <p className="sm:col-span-2 text-red-400">{formError}</p>}

              <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowBookModal(false)}
                  className="rounded-xl border px-4 py-2 font-medium"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={savingBook}
                  className="rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 px-5 py-2 font-semibold text-white"
                >
                  {savingBook ? 'Guardando...' : editingBook ? 'Guardar Cambios' : 'Crear Libro'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
