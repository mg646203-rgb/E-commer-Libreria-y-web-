import crypto from 'node:crypto';
import express from 'express';
import { db } from '../db/database.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

export function calculatePricing(items, deliveryMethod) {
  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);

  let discountRate = 0;
  if (totalCount >= 5) discountRate = 0.15;
  else if (totalCount >= 3 || subtotal >= 55000) discountRate = 0.10;

  const discount = Math.round(subtotal * discountRate);
  const hasPhysical = items.some((i) => i.format === 'Físico');
  const afterDiscount = subtotal - discount;

  let shippingCost = 0;
  if (deliveryMethod === 'domicilio' && hasPhysical && afterDiscount < 35000) {
    shippingCost = 3990;
  }

  const total = afterDiscount + shippingCost;
  return { subtotal, discount, discountRate, shippingCost, total };
}

router.post('/', requireAuth, (req, res) => {
  const { items, deliveryMethod = 'domicilio', paymentMethod = 'tarjeta', shippingAddress } = req.body || {};

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Tu carrito está vacío.' });
  }

  if (!['domicilio', 'retiro'].includes(deliveryMethod)) {
    return res.status(400).json({ error: 'Método de entrega inválido.' });
  }
  if (!['tarjeta', 'transferencia'].includes(paymentMethod)) {
    return res.status(400).json({ error: 'Método de pago inválido.' });
  }

  if (!shippingAddress?.fullName?.trim() || !shippingAddress?.phone?.trim()) {
    return res.status(400).json({ error: 'Completa tu nombre y teléfono de contacto.' });
  }
  if (deliveryMethod === 'domicilio' && (!shippingAddress?.street?.trim() || !shippingAddress?.city?.trim())) {
    return res.status(400).json({ error: 'Ingresa la dirección completa para el despacho a domicilio.' });
  }

  db.exec('BEGIN');
  try {
    const resolvedItems = [];
    for (const raw of items) {
      const bookId = Number(raw.bookId);
      const quantity = Math.max(1, parseInt(String(raw.quantity || 1), 10));
      const format = raw.format === 'E-book' ? 'E-book' : 'Físico';

      const book = db.prepare('SELECT * FROM books WHERE id = ?').get(bookId);
      if (!book) {
        db.exec('ROLLBACK');
        return res.status(404).json({ error: `Libro ID ${bookId} no encontrado.` });
      }
      if (format === 'Físico' && book.stock < quantity) {
        db.exec('ROLLBACK');
        return res.status(409).json({
          error: `Stock insuficiente para "${book.title}". Disponibles: ${book.stock}.`
        });
      }

      const unitPrice = format === 'E-book' ? Math.round(book.price * 0.78) : book.price;
      resolvedItems.push({
        bookId: book.id,
        title: book.title,
        author: book.author,
        coverUrl: book.cover_url,
        format,
        quantity,
        unitPrice
      });
    }

    const pricing = calculatePricing(resolvedItems, deliveryMethod);
    const orderNumber = `EST-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}-${crypto.randomBytes(1).toString('hex').toUpperCase()}`;

    const initialStatus = resolvedItems.every((i) => i.format === 'E-book')
      ? 'Entregado'
      : 'Procesando';

    const orderInsert = db
      .prepare(`
        INSERT INTO orders (
          order_number, user_id, subtotal, discount, shipping_cost, total,
          delivery_method, payment_method, shipping_address, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        orderNumber,
        req.user.id,
        pricing.subtotal,
        pricing.discount,
        pricing.shippingCost,
        pricing.total,
        deliveryMethod,
        paymentMethod,
        JSON.stringify(shippingAddress),
        initialStatus
      );

    const orderId = Number(orderInsert.lastInsertRowid);
    const insertItem = db.prepare(`
      INSERT INTO order_items (
        order_id, book_id, title, author, cover_url, format, quantity, unit_price, ebook_token
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const decrementStock = db.prepare('UPDATE books SET stock = stock - ? WHERE id = ?');

    for (const item of resolvedItems) {
      const ebookToken =
        item.format === 'E-book'
          ? `EBOOK-${item.bookId}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`
          : null;

      insertItem.run(
        orderId,
        item.bookId,
        item.title,
        item.author,
        item.coverUrl,
        item.format,
        item.quantity,
        item.unitPrice,
        ebookToken
      );

      if (item.format === 'Físico') {
        decrementStock.run(item.quantity, item.bookId);
      }
    }

    db.prepare('DELETE FROM cart_items WHERE user_id = ?').run(req.user.id);
    db.exec('COMMIT');

    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
    const orderItems = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(orderId);

    return res.status(201).json({
      order: {
        ...order,
        shipping_address: JSON.parse(order.shipping_address),
        items: orderItems
      }
    });
  } catch (err) {
    db.exec('ROLLBACK');
    console.error(err);
    return res.status(500).json({ error: 'Error al procesar el pedido.' });
  }
});

router.get('/mine', requireAuth, (req, res) => {
  const orders = db
    .prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC, id DESC')
    .all(req.user.id);

  const getItems = db.prepare('SELECT * FROM order_items WHERE order_id = ?');
  const enriched = orders.map((o) => ({
    ...o,
    shipping_address: JSON.parse(o.shipping_address || '{}'),
    items: getItems.all(o.id)
  }));

  return res.json({ orders: enriched });
});

router.get('/:orderNumber/ebook/:itemId', requireAuth, (req, res) => {
  const { orderNumber, itemId } = req.params;
  const order = db
    .prepare('SELECT * FROM orders WHERE order_number = ? AND user_id = ?')
    .get(orderNumber, req.user.id);

  if (!order) {
    return res.status(404).json({ error: 'Pedido no encontrado.' });
  }

  const item = db
    .prepare('SELECT * FROM order_items WHERE id = ? AND order_id = ? AND format = ?')
    .get(Number(itemId), order.id, 'E-book');

  if (!item) {
    return res.status(404).json({ error: 'E-book no encontrado en este pedido.' });
  }

  const book = item.book_id
    ? db.prepare('SELECT * FROM books WHERE id = ?').get(item.book_id)
    : null;

  const content = [
    '====================================================================',
    '                    LA ESTANTERÍA INFINITA — EDICIÓN DIGITAL',
    '====================================================================',
    `Título:        ${item.title}`,
    `Autor:         ${item.author}`,
    `ISBN:          ${book?.isbn || 'N/A'}`,
    `Editorial:     ${book?.publisher || 'Editorial Infinita'}`,
    `Licencia:      ${item.ebook_token}`,
    `Titular:       ${req.user.name} (${req.user.email})`,
    `Pedido:        ${order.order_number}`,
    `Fecha compra:  ${order.created_at}`,
    '====================================================================',
    '',
    'SINOPSIS',
    '--------',
    book?.synopsis || '',
    '',
    'VISTA DE LECTURA DIGITAL',
    '------------------------',
    book?.excerpt || 'Edición digital autorizada para uso personal.',
    '',
    '--------------------------------------------------------------------',
    'Gracias por leer con La Estantería Infinita.'
  ].join('\n');

  const safeSlug = item.title.toLowerCase().replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '');
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${safeSlug}-ebook.txt"`);
  return res.send(content);
});

export default router;
