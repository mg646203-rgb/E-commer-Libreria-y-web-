import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus, ShoppingBag, Sparkles, Trash2, Truck, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatCLP } from '../lib/api';
import { BookCover } from './BookCover';

interface CartDrawerProps {
  onCheckout: () => void;
}

export function CartDrawer({ onCheckout }: CartDrawerProps) {
  const {
    items,
    isOpen,
    closeCart,
    updateQuantity,
    removeItem,
    totalItems,
    subtotal,
    discount,
    discountRate,
    shippingEstimate,
    totalEstimate
  } = useCart();

  const afterDiscount = subtotal - discount;
  const freeShippingRemaining = Math.max(0, 35000 - afterDiscount);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l shadow-2xl"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-strong)',
              color: 'var(--text-primary)'
            }}
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b px-5 py-4" style={{ borderColor: 'var(--border-subtle)' }}>
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5 text-amber-500" />
                <div>
                  <h2 className="font-editorial text-lg font-bold leading-none">Tu Bolsa Literaria</h2>
                  <p className="text-xs opacity-65 mt-0.5">{totalItems} ejemplares seleccionados</p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeCart}
                className="rounded-lg p-1.5 hover:bg-amber-500/10 transition-colors"
                aria-label="Cerrar carrito"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Volume & Shipping Incentive */}
            {items.length > 0 && (
              <div className="border-b px-5 py-3 space-y-2 text-xs" style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-subtle)' }}>
                <div className="flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                  <span>
                    {discountRate === 0.15
                      ? '¡Desbloqueaste el 15% de descuento por 5+ libros!'
                      : discountRate === 0.1
                      ? '10% de descuento activo (lleva 5 libros para 15% off).'
                      : `Agrega ${Math.max(1, 3 - totalItems)} libro(s) más para obtener 10% de descuento.`}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Truck className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                  <span>
                    {freeShippingRemaining === 0
                      ? '¡Envío a domicilio gratis activado!'
                      : `Te faltan ${formatCLP(freeShippingRemaining)} para envío gratis.`}
                  </span>
                </div>
              </div>
            )}

            {/* Item List */}
            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <ShoppingBag className="w-12 h-12 text-amber-500/40 mb-3" />
                  <h3 className="font-editorial text-lg font-bold">Tu carrito está vacío</h3>
                  <p className="text-xs mt-1 max-w-xs" style={{ color: 'var(--text-secondary)' }}>
                    Explora la estantería y añade tus libros físicos o e-books favoritos.
                  </p>
                </div>
              ) : (
                items.map((item) => (
                  <div
                    key={`${item.bookId}-${item.format}`}
                    className="flex gap-3 rounded-2xl border p-3"
                    style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }}
                  >
                    <BookCover
                      src={item.coverUrl}
                      title={item.title}
                      author={item.author}
                      accentColor={item.accentColor}
                      className="h-20 w-14 shrink-0"
                    />
                    <div className="min-w-0 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="font-editorial text-sm font-bold leading-snug line-clamp-1">
                            {item.title}
                          </h4>
                          <button
                            type="button"
                            onClick={() => removeItem(item.bookId, item.format)}
                            className="opacity-50 hover:opacity-100 hover:text-red-400 transition-colors"
                            aria-label="Eliminar"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <p className="text-[11px] opacity-70 truncate">{item.author}</p>
                        <span className="inline-block mt-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-500">
                          {item.format}
                        </span>
                      </div>

                      <div className="flex items-center justify-between mt-2">
                        <div className="inline-flex items-center rounded-lg border" style={{ borderColor: 'var(--border-subtle)' }}>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.bookId, item.format, item.quantity - 1)}
                            className="p-1 hover:text-amber-500"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-2.5 text-xs font-semibold">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.bookId, item.format, item.quantity + 1)}
                            className="p-1 hover:text-amber-500"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <span className="text-sm font-bold text-amber-500">
                          {formatCLP(item.unitPrice * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer Totals */}
            {items.length > 0 && (
              <div className="border-t p-5 space-y-3" style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-subtle)' }}>
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="opacity-70">Subtotal</span>
                    <span>{formatCLP(subtotal)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-emerald-400 font-medium">
                      <span>Descuento volumen ({Math.round(discountRate * 100)}%)</span>
                      <span>-{formatCLP(discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="opacity-70">Envío estimado</span>
                    <span>{shippingEstimate === 0 ? 'Gratis' : formatCLP(shippingEstimate)}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t text-base font-bold" style={{ borderColor: 'var(--border-subtle)' }}>
                    <span>Total estimado</span>
                    <span className="text-amber-500">{formatCLP(totalEstimate)}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    closeCart();
                    onCheckout();
                  }}
                  className="w-full rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 py-3 text-sm font-semibold text-white shadow-lg shadow-amber-900/30 hover:from-amber-500 hover:to-orange-500 transition-all"
                >
                  Finalizar Compra
                </button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
