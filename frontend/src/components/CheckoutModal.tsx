import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Building2,
  CheckCircle2,
  CreditCard,
  Download,
  Landmark,
  MapPin,
  Printer,
  ShieldCheck,
  Truck,
  X
} from 'lucide-react';
import { apiRequest, formatCLP, getStoredToken } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { Order } from '../types';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenAuth: () => void;
  onOrderCompleted: () => void;
}

export function CheckoutModal({
  isOpen,
  onClose,
  onOpenAuth,
  onOrderCompleted
}: CheckoutModalProps) {
  const { user } = useAuth();
  const { items, subtotal, discount, discountRate, clearCart } = useCart();

  const [step, setStep] = useState<'shipping' | 'payment' | 'receipt'>('shipping');
  const [deliveryMethod, setDeliveryMethod] = useState<'domicilio' | 'retiro'>('domicilio');
  const [paymentMethod, setPaymentMethod] = useState<'tarjeta' | 'transferencia'>('tarjeta');

  const [fullName, setFullName] = useState(user?.name || '');
  const [phone, setPhone] = useState('+56 9 ');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('Santiago');
  const [region, setRegion] = useState('Metropolitana');
  const [pickupPoint, setPickupPoint] = useState('Casa Central - Barrio Lastarria 288');

  const [cardNumber, setCardNumber] = useState('4532 •••• •••• 8814');
  const [cardExpiry, setCardExpiry] = useState('09/29');
  const [cardCvv, setCardCvv] = useState('412');

  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);

  if (!isOpen) return null;

  const afterDiscount = subtotal - discount;
  const hasPhysical = items.some((i) => i.format === 'Físico');
  const shippingCost =
    deliveryMethod === 'domicilio' && hasPhysical && afterDiscount < 35000 ? 3990 : 0;
  const finalTotal = afterDiscount + shippingCost;

  const handleShippingNext = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!fullName.trim() || phone.trim().length < 7) {
      setError('Ingresa nombre completo y teléfono de contacto válido.');
      return;
    }
    if (deliveryMethod === 'domicilio' && (!street.trim() || !city.trim())) {
      setError('Ingresa dirección y ciudad para el despacho a domicilio.');
      return;
    }
    setStep('payment');
  };

  const handleConfirmPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onOpenAuth();
      return;
    }
    setError('');
    if (paymentMethod === 'tarjeta' && (cardNumber.replace(/\D/g, '').length < 8 || cardCvv.length < 3)) {
      setError('Verifica los datos de la tarjeta simulada.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiRequest<{ order: Order }>('/orders', {
        method: 'POST',
        body: JSON.stringify({
          items: items.map((i) => ({
            bookId: i.bookId,
            format: i.format,
            quantity: i.quantity
          })),
          deliveryMethod,
          paymentMethod,
          shippingAddress: {
            fullName: fullName.trim() || user.name,
            phone: phone.trim(),
            street: deliveryMethod === 'domicilio' ? street.trim() : pickupPoint,
            city: deliveryMethod === 'domicilio' ? city.trim() : 'Santiago',
            region
          }
        })
      });
      setCompletedOrder(res.order);
      clearCart();
      setStep('receipt');
      onOrderCompleted();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo procesar el pago.');
    } finally {
      setSubmitting(false);
    }
  };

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

  const resetAndClose = () => {
    setStep('shipping');
    setCompletedOrder(null);
    setError('');
    onClose();
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 overflow-y-auto"
        onClick={resetAndClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          onClick={(e) => e.stopPropagation()}
          className="my-auto w-full max-w-2xl rounded-3xl border p-6 sm:p-8 shadow-2xl"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            borderColor: 'var(--border-strong)',
            color: 'var(--text-primary)'
          }}
        >
          <div className="flex items-start justify-between mb-6">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-amber-500">
                Checkout Seguro
              </span>
              <h2 className="font-editorial text-2xl font-bold mt-0.5">
                {step === 'shipping' && '1. Datos de Envío o Retiro'}
                {step === 'payment' && '2. Pasarela de Pago'}
                {step === 'receipt' && 'Boleta Digital Emitida'}
              </h2>
            </div>
            <button
              type="button"
              onClick={resetAndClose}
              className="rounded-lg p-1.5 hover:bg-amber-500/10"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {!user && step !== 'receipt' ? (
            <div className="rounded-2xl border p-6 text-center space-y-4" style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-subtle)' }}>
              <ShieldCheck className="w-10 h-10 text-amber-500 mx-auto" />
              <div>
                <h3 className="font-editorial text-xl font-bold">Inicia sesión para completar tu compra</h3>
                <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
                  Tus libros en el carrito están guardados. Ingresa o regístrate para asociar tu boleta y descargas de e-books.
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenAuth}
                className="rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 px-6 py-2.5 text-sm font-semibold text-white"
              >
                Iniciar Sesión / Registrarme
              </button>
            </div>
          ) : (
            <>
              {step === 'shipping' && (
                <form onSubmit={handleShippingNext} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setDeliveryMethod('domicilio')}
                      className={`flex items-start gap-3 rounded-2xl border p-3.5 text-left transition-all ${
                        deliveryMethod === 'domicilio' ? 'border-amber-500 ring-1 ring-amber-500' : ''
                      }`}
                      style={{ backgroundColor: 'var(--bg-secondary)', borderColor: deliveryMethod === 'domicilio' ? 'var(--accent-primary)' : 'var(--border-subtle)' }}
                    >
                      <Truck className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                      <div>
                        <div className="text-sm font-bold">Despacho a Domicilio</div>
                        <div className="text-xs opacity-70">
                          {afterDiscount >= 35000 || !hasPhysical ? 'Gratis' : '$3.990 CLP'}
                        </div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeliveryMethod('retiro')}
                      className={`flex items-start gap-3 rounded-2xl border p-3.5 text-left transition-all ${
                        deliveryMethod === 'retiro' ? 'border-amber-500 ring-1 ring-amber-500' : ''
                      }`}
                      style={{ backgroundColor: 'var(--bg-secondary)', borderColor: deliveryMethod === 'retiro' ? 'var(--accent-primary)' : 'var(--border-subtle)' }}
                    >
                      <Building2 className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                      <div>
                        <div className="text-sm font-bold">Retiro en Librería</div>
                        <div className="text-xs text-emerald-400 font-medium">Sin costo · Hoy mismo</div>
                      </div>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium mb-1 opacity-75">Nombre quien recibe</label>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full rounded-xl border px-3 py-2 text-sm outline-none focus:border-amber-500"
                        style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)' }}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1 opacity-75">Teléfono</label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full rounded-xl border px-3 py-2 text-sm outline-none focus:border-amber-500"
                        style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)' }}
                      />
                    </div>
                  </div>

                  {deliveryMethod === 'domicilio' ? (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="sm:col-span-3">
                        <label className="block text-xs font-medium mb-1 opacity-75">Dirección completa</label>
                        <input
                          type="text"
                          required
                          placeholder="Calle, número y departamento"
                          value={street}
                          onChange={(e) => setStreet(e.target.value)}
                          className="w-full rounded-xl border px-3 py-2 text-sm outline-none focus:border-amber-500"
                          style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)' }}
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-medium mb-1 opacity-75">Ciudad / Comuna</label>
                        <input
                          type="text"
                          required
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          className="w-full rounded-xl border px-3 py-2 text-sm outline-none focus:border-amber-500"
                          style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)' }}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium mb-1 opacity-75">Región</label>
                        <input
                          type="text"
                          required
                          value={region}
                          onChange={(e) => setRegion(e.target.value)}
                          className="w-full rounded-xl border px-3 py-2 text-sm outline-none focus:border-amber-500"
                          style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)' }}
                        />
                      </div>
                    </div>
                  ) : (
                    <div>
                      <label className="block text-xs font-medium mb-1 opacity-75">Sucursal de retiro</label>
                      <div className="relative">
                        <MapPin className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-amber-500" />
                        <select
                          value={pickupPoint}
                          onChange={(e) => setPickupPoint(e.target.value)}
                          className="w-full rounded-xl border pl-9 pr-3 py-2.5 text-sm outline-none focus:border-amber-500"
                          style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                        >
                          <option value="Casa Central - Barrio Lastarria 288">Casa Central - Barrio Lastarria 288</option>
                          <option value="Sucursal Providencia - Av. Nueva Providencia 1910">Sucursal Providencia - Av. Nueva Providencia 1910</option>
                          <option value="Punto Viña del Mar - Av. Libertad 740">Punto Viña del Mar - Av. Libertad 740</option>
                        </select>
                      </div>
                    </div>
                  )}

                  {error && <p className="text-xs text-red-400">{error}</p>}

                  <div className="flex items-center justify-between pt-3 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                    <div className="text-sm">
                      Total a pagar: <strong className="text-amber-500">{formatCLP(finalTotal)}</strong>
                    </div>
                    <button
                      type="submit"
                      className="rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 px-6 py-2.5 text-sm font-semibold text-white"
                    >
                      Continuar al Pago
                    </button>
                  </div>
                </form>
              )}

              {step === 'payment' && (
                <form onSubmit={handleConfirmPayment} className="space-y-5">
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('tarjeta')}
                      className={`flex items-center gap-2.5 rounded-2xl border p-3.5 text-left ${
                        paymentMethod === 'tarjeta' ? 'border-amber-500 ring-1 ring-amber-500' : ''
                      }`}
                      style={{ backgroundColor: 'var(--bg-secondary)', borderColor: paymentMethod === 'tarjeta' ? 'var(--accent-primary)' : 'var(--border-subtle)' }}
                    >
                      <CreditCard className="w-5 h-5 text-amber-500" />
                      <div>
                        <div className="text-sm font-bold">Tarjeta Crédito/Débito</div>
                        <div className="text-[11px] opacity-65">Confirmación instantánea</div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentMethod('transferencia')}
                      className={`flex items-center gap-2.5 rounded-2xl border p-3.5 text-left ${
                        paymentMethod === 'transferencia' ? 'border-amber-500 ring-1 ring-amber-500' : ''
                      }`}
                      style={{ backgroundColor: 'var(--bg-secondary)', borderColor: paymentMethod === 'transferencia' ? 'var(--accent-primary)' : 'var(--border-subtle)' }}
                    >
                      <Landmark className="w-5 h-5 text-amber-500" />
                      <div>
                        <div className="text-sm font-bold">Transferencia</div>
                        <div className="text-[11px] opacity-65">Validación automática</div>
                      </div>
                    </button>
                  </div>

                  {paymentMethod === 'tarjeta' ? (
                    <div className="rounded-2xl border p-4 space-y-3" style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-subtle)' }}>
                      <div>
                        <label className="block text-xs font-medium mb-1 opacity-75">Número de tarjeta (simulado)</label>
                        <input
                          type="text"
                          value={cardNumber}
                          onChange={(e) => setCardNumber(e.target.value)}
                          className="w-full font-mono-tech rounded-xl border px-3 py-2 text-sm outline-none focus:border-amber-500"
                          style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)' }}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-medium mb-1 opacity-75">Vencimiento</label>
                          <input
                            type="text"
                            value={cardExpiry}
                            onChange={(e) => setCardExpiry(e.target.value)}
                            className="w-full font-mono-tech rounded-xl border px-3 py-2 text-sm outline-none focus:border-amber-500"
                            style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)' }}
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium mb-1 opacity-75">CVV</label>
                          <input
                            type="text"
                            value={cardCvv}
                            onChange={(e) => setCardCvv(e.target.value)}
                            className="w-full font-mono-tech rounded-xl border px-3 py-2 text-sm outline-none focus:border-amber-500"
                            style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)' }}
                          />
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-2xl border p-4 text-xs space-y-1.5" style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-subtle)' }}>
                      <p className="font-semibold text-amber-500">Datos para Transferencia Simulada</p>
                      <p>Banco: <strong>Banco Editorial Infinito</strong> · Cuenta Corriente: <strong className="font-mono-tech">0019-4482-90</strong></p>
                      <p>RUT: <strong className="font-mono-tech">77.450.210-K</strong> · Correo: pagos@estanteria.cl</p>
                      <p className="opacity-70 pt-1">Al confirmar, el sistema simulará la conciliación bancaria instantánea.</p>
                    </div>
                  )}

                  {/* Summary */}
                  <div className="rounded-2xl border p-4 text-xs space-y-1.5" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }}>
                    <div className="flex justify-between"><span>Subtotal ({items.length} títulos)</span><span>{formatCLP(subtotal)}</span></div>
                    {discount > 0 && (
                      <div className="flex justify-between text-emerald-400">
                        <span>Descuento volumen ({Math.round(discountRate * 100)}%)</span>
                        <span>-{formatCLP(discount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between"><span>Envío</span><span>{shippingCost === 0 ? 'Gratis' : formatCLP(shippingCost)}</span></div>
                    <div className="flex justify-between pt-2 border-t text-base font-bold" style={{ borderColor: 'var(--border-subtle)' }}>
                      <span>Total</span>
                      <span className="text-amber-500">{formatCLP(finalTotal)}</span>
                    </div>
                  </div>

                  {error && <p className="text-xs text-red-400">{error}</p>}

                  <div className="flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setStep('shipping')}
                      className="rounded-xl border px-4 py-2.5 text-sm font-medium"
                      style={{ borderColor: 'var(--border-subtle)' }}
                    >
                      Volver
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 px-6 py-2.5 text-sm font-semibold text-white shadow-lg"
                    >
                      {submitting ? 'Emitiendo Boleta...' : `Pagar ${formatCLP(finalTotal)}`}
                    </button>
                  </div>
                </form>
              )}

              {step === 'receipt' && completedOrder && (
                <div className="space-y-5">
                  <div className="printable-receipt rounded-2xl border p-5 space-y-4" style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-strong)' }}>
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3" style={{ borderColor: 'var(--border-subtle)' }}>
                      <div className="flex items-center gap-2.5">
                        <CheckCircle2 className="w-7 h-7 text-emerald-400" />
                        <div>
                          <div className="font-editorial text-lg font-bold">Comprobante de Compra</div>
                          <div className="font-mono-tech text-xs text-amber-500">
                            Boleta #{completedOrder.order_number}
                          </div>
                        </div>
                      </div>
                      <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-400">
                        {completedOrder.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div>
                        <span className="opacity-60 block">Cliente</span>
                        <strong>{completedOrder.shipping_address.fullName}</strong>
                      </div>
                      <div>
                        <span className="opacity-60 block">Entrega</span>
                        <strong>
                          {completedOrder.delivery_method === 'domicilio'
                            ? `Domicilio: ${completedOrder.shipping_address.street}, ${completedOrder.shipping_address.city}`
                            : `Retiro: ${completedOrder.shipping_address.street}`}
                        </strong>
                      </div>
                    </div>

                    <div className="divide-y border-t border-b py-2" style={{ borderColor: 'var(--border-subtle)' }}>
                      {completedOrder.items?.map((item) => (
                        <div key={item.id} className="py-2 flex items-center justify-between gap-2 text-xs">
                          <div>
                            <p className="font-semibold">{item.title} × {item.quantity}</p>
                            <p className="opacity-65">{item.format} · {item.author}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            {item.format === 'E-book' && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleDownloadEbook(completedOrder.order_number, item.id, item.title)
                                }
                                className="inline-flex items-center gap-1 rounded-lg bg-amber-600/20 border border-amber-500/40 px-2.5 py-1 text-[11px] font-semibold text-amber-400 hover:bg-amber-600/30"
                              >
                                <Download className="w-3 h-3" />
                                E-book
                              </button>
                            )}
                            <span className="font-semibold">
                              {formatCLP(item.unit_price * item.quantity)}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="space-y-1 text-xs">
                      <div className="flex justify-between"><span>Subtotal</span><span>{formatCLP(completedOrder.subtotal)}</span></div>
                      {completedOrder.discount > 0 && (
                        <div className="flex justify-between text-emerald-400">
                          <span>Descuento</span><span>-{formatCLP(completedOrder.discount)}</span>
                        </div>
                      )}
                      <div className="flex justify-between"><span>Envío</span><span>{completedOrder.shipping_cost === 0 ? 'Gratis' : formatCLP(completedOrder.shipping_cost)}</span></div>
                      <div className="flex justify-between pt-2 border-t text-base font-bold" style={{ borderColor: 'var(--border-subtle)' }}>
                        <span>Total Pagado</span>
                        <span className="text-amber-500">{formatCLP(completedOrder.total)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold hover:border-amber-500"
                      style={{ borderColor: 'var(--border-subtle)' }}
                    >
                      <Printer className="w-4 h-4" />
                      Imprimir Boleta
                    </button>
                    <button
                      type="button"
                      onClick={resetAndClose}
                      className="rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 px-6 py-2.5 text-sm font-semibold text-white"
                    >
                      Seguir explorando
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
