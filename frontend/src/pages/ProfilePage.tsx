import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, BookOpen, Download, Package, Shield, Truck } from 'lucide-react';
import { apiRequest, formatCLP, getStoredToken } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { Order } from '../types';
import { BookCover } from '../components/BookCover';

const STATUS_STEPS: Order['status'][] = ['Procesando', 'Preparando', 'En camino', 'Entregado'];

export function ProfilePage({ onOpenAuth }: { onOpenAuth: () => void }) {
  const { user, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    apiRequest<{ orders: Order[] }>('/orders/mine')
      .then((res) => setOrders(res.orders))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, [user]);

  const handleDownloadEbook = async (orderNumber: string, itemId: number, title: string) => {
    const token = getStoredToken();
    const res = await fetch(`/api/orders/${orderNumber}/ebook/${itemId}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    });
    if (!res.ok) return;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title.toLowerCase().replace(/[^a-z0-9]+/gi, '-')}-ebook.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (authLoading) {
    return <div className="mx-auto max-w-5xl px-4 py-16 text-center opacity-70">Cargando perfil...</div>;
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center space-y-4">
        <Package className="w-12 h-12 text-amber-500 mx-auto" />
        <h1 className="font-editorial text-3xl font-bold">Tu Biblioteca Personal</h1>
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          Inicia sesión para consultar tus pedidos anteriores, seguir tus envíos y descargar tus e-books adquiridos.
        </p>
        <button
          type="button"
          onClick={onOpenAuth}
          className="rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 px-6 py-3 text-sm font-semibold text-white"
        >
          Iniciar Sesión
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-500 hover:underline mb-2">
            <ArrowLeft className="w-3.5 h-3.5" />
            Volver a la librería
          </Link>
          <h1 className="font-editorial text-3xl font-bold">Hola, {user.name}</h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            {user.email} · Rol: <span className="uppercase font-semibold text-amber-500">{user.role === 'admin' ? 'Administrador' : 'Cliente Lector'}</span>
          </p>
        </div>

        <div className="flex items-center gap-3">
          {user.role === 'admin' && (
            <Link
              to="/admin"
              className="inline-flex items-center gap-2 rounded-xl border border-orange-500/40 bg-orange-500/15 px-4 py-2.5 text-xs font-semibold text-orange-400 hover:bg-orange-500/25"
            >
              <Shield className="w-4 h-4" />
              Ir al Panel Admin
            </Link>
          )}
        </div>
      </div>

      {/* Orders */}
      <section className="space-y-4">
        <h2 className="font-editorial text-2xl font-bold flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-amber-500" />
          Historial de Pedidos y Biblioteca Digital
        </h2>

        {loading ? (
          <div className="p-8 text-center opacity-70">Cargando pedidos...</div>
        ) : orders.length === 0 ? (
          <div className="rounded-2xl border p-10 text-center" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }}>
            <p className="text-sm opacity-75 mb-4">Aún no has realizado compras en La Estantería Infinita.</p>
            <Link to="/" className="rounded-xl bg-amber-600 px-5 py-2.5 text-sm font-semibold text-white">
              Explorar catálogo
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            {orders.map((order) => {
              const stepIdx = Math.max(0, STATUS_STEPS.indexOf(order.status));
              return (
                <article
                  key={order.id}
                  className="rounded-2xl border p-5 space-y-4"
                  style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3" style={{ borderColor: 'var(--border-subtle)' }}>
                    <div>
                      <span className="font-mono-tech text-xs font-semibold text-amber-500">
                        Pedido #{order.order_number}
                      </span>
                      <p className="text-xs opacity-65 mt-0.5">
                        {new Date(order.created_at).toLocaleDateString('es-CL', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}{' '}
                        · {order.delivery_method === 'domicilio' ? 'Despacho a domicilio' : 'Retiro en tienda'}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-amber-500">{formatCLP(order.total)}</div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-400">
                        <Truck className="w-3 h-3" />
                        {order.status}
                      </span>
                    </div>
                  </div>

                  {/* Shipping Progress Stepper */}
                  <div className="grid grid-cols-4 gap-2 pt-1">
                    {STATUS_STEPS.map((st, idx) => {
                      const active = idx <= stepIdx;
                      return (
                        <div key={st} className="space-y-1">
                          <div
                            className={`h-1.5 rounded-full transition-colors ${
                              active ? 'bg-gradient-to-r from-amber-500 to-orange-500' : 'bg-white/10'
                            }`}
                          />
                          <p className={`text-[11px] ${active ? 'font-semibold text-amber-500' : 'opacity-45'}`}>
                            {st}
                          </p>
                        </div>
                      );
                    })}
                  </div>

                  {/* Items */}
                  <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                    {order.items?.map((item) => (
                      <div key={item.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <BookCover
                            src={item.cover_url}
                            title={item.title}
                            author={item.author}
                            className="h-14 w-10 shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-editorial font-bold text-sm truncate">{item.title}</p>
                            <p className="text-xs opacity-70 truncate">
                              {item.author} · {item.format} × {item.quantity}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          {item.format === 'E-book' && (
                            <button
                              type="button"
                              onClick={() =>
                                handleDownloadEbook(order.order_number, item.id, item.title)
                              }
                              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600/20 border border-amber-500/40 px-3 py-1.5 text-xs font-semibold text-amber-400 hover:bg-amber-600/30 transition-colors"
                            >
                              <Download className="w-3.5 h-3.5" />
                              Descargar E-book
                            </button>
                          )}
                          <span className="text-sm font-semibold">
                            {formatCLP(item.unit_price * item.quantity)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
