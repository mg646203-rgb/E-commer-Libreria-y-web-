import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { apiRequest, getBookPriceForFormat } from '../lib/api';
import { Book, CartFormat, CartItem } from '../types';
import { useAuth } from './AuthContext';

interface ServerCartRow {
  bookId: number;
  format: CartFormat;
  quantity: number;
  title: string;
  author: string;
  price: number;
  coverUrl: string;
  accentColor: string;
  stock: number;
  availableFormat: Book['format'];
}

interface CartContextValue {
  items: CartItem[];
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (book: Book, format: CartFormat, quantity?: number) => void;
  updateQuantity: (bookId: number, format: CartFormat, quantity: number) => void;
  removeItem: (bookId: number, format: CartFormat) => void;
  clearCart: () => void;
  totalItems: number;
  subtotal: number;
  discount: number;
  discountRate: number;
  shippingEstimate: number;
  totalEstimate: number;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);
const CART_STORAGE_KEY = 'estanteria_cart';

function readLocalCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as CartItem[]) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [items, setItems] = useState<CartItem[]>(() => readLocalCart());
  const [isOpen, setIsOpen] = useState(false);
  const syncedUserRef = useRef<number | null>(null);

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const pushToServer = useCallback(
    async (nextItems: CartItem[]) => {
      if (!user) return;
      try {
        await apiRequest('/cart', {
          method: 'PUT',
          body: JSON.stringify({
            items: nextItems.map((i) => ({
              bookId: i.bookId,
              format: i.format,
              quantity: i.quantity
            }))
          })
        });
      } catch {
        // Keep localStorage intact if offline
      }
    },
    [user]
  );

  // Sync localStorage cart with user's server cart on login
  useEffect(() => {
    if (!user) {
      syncedUserRef.current = null;
      return;
    }
    if (syncedUserRef.current === user.id) return;
    syncedUserRef.current = user.id;

    const localSnapshot = readLocalCart();
    apiRequest<{ items: ServerCartRow[] }>('/cart')
      .then(async (res) => {
        const serverItems: CartItem[] = res.items.map((row) => ({
          bookId: row.bookId,
          title: row.title,
          author: row.author,
          coverUrl: row.coverUrl,
          accentColor: row.accentColor,
          format: row.format,
          availableFormat: row.availableFormat,
          unitPrice: getBookPriceForFormat(row.price, row.format),
          quantity: row.quantity,
          stock: row.stock
        }));

        // Merge local guest items into server items
        const mergedMap = new Map<string, CartItem>();
        for (const sItem of serverItems) {
          mergedMap.set(`${sItem.bookId}-${sItem.format}`, sItem);
        }
        for (const lItem of localSnapshot) {
          const key = `${lItem.bookId}-${lItem.format}`;
          const existing = mergedMap.get(key);
          if (existing) {
            mergedMap.set(key, {
              ...existing,
              quantity: Math.max(existing.quantity, lItem.quantity)
            });
          } else {
            mergedMap.set(key, lItem);
          }
        }
        const merged = Array.from(mergedMap.values());
        setItems(merged);
        if (localSnapshot.length > 0) {
          await pushToServer(merged);
        }
      })
      .catch(() => {
        // ignore
      });
  }, [user, pushToServer]);

  const addItem = useCallback(
    (book: Book, format: CartFormat, quantity = 1) => {
      setItems((prev) => {
        const idx = prev.findIndex((i) => i.bookId === book.id && i.format === format);
        const unitPrice = getBookPriceForFormat(book.price, format);
        let next: CartItem[];
        if (idx >= 0) {
          next = prev.map((item, i) => {
            if (i !== idx) return item;
            const maxQty = format === 'Físico' ? Math.max(1, book.stock) : 10;
            return { ...item, quantity: Math.min(maxQty, item.quantity + quantity) };
          });
        } else {
          next = [
            ...prev,
            {
              bookId: book.id,
              title: book.title,
              author: book.author,
              coverUrl: book.cover_url,
              accentColor: book.accent_color,
              format,
              availableFormat: book.format,
              unitPrice,
              quantity,
              stock: book.stock
            }
          ];
        }
        void pushToServer(next);
        return next;
      });
      setIsOpen(true);
    },
    [pushToServer]
  );

  const updateQuantity = useCallback(
    (bookId: number, format: CartFormat, quantity: number) => {
      setItems((prev) => {
        const next =
          quantity <= 0
            ? prev.filter((i) => !(i.bookId === bookId && i.format === format))
            : prev.map((i) => {
                if (i.bookId !== bookId || i.format !== format) return i;
                const maxQty = format === 'Físico' ? Math.max(1, i.stock) : 10;
                return { ...i, quantity: Math.min(maxQty, quantity) };
              });
        void pushToServer(next);
        return next;
      });
    },
    [pushToServer]
  );

  const removeItem = useCallback(
    (bookId: number, format: CartFormat) => {
      setItems((prev) => {
        const next = prev.filter((i) => !(i.bookId === bookId && i.format === format));
        void pushToServer(next);
        return next;
      });
    },
    [pushToServer]
  );

  const clearCart = useCallback(() => {
    setItems([]);
    if (user) {
      apiRequest('/cart', { method: 'DELETE' }).catch(() => {});
    }
  }, [user]);

  const metrics = useMemo(() => {
    const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
    const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
    let discountRate = 0;
    if (totalItems >= 5) discountRate = 0.15;
    else if (totalItems >= 3 || subtotal >= 55000) discountRate = 0.1;

    const discount = Math.round(subtotal * discountRate);
    const afterDiscount = subtotal - discount;
    const hasPhysical = items.some((i) => i.format === 'Físico');
    const shippingEstimate = items.length > 0 && hasPhysical && afterDiscount < 35000 ? 3990 : 0;
    const totalEstimate = afterDiscount + shippingEstimate;

    return { totalItems, subtotal, discount, discountRate, shippingEstimate, totalEstimate };
  }, [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        isOpen,
        openCart: () => setIsOpen(true),
        closeCart: () => setIsOpen(false),
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        ...metrics
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
