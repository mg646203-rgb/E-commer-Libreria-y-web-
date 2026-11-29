import express from 'express';
import { db } from '../db/database.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

router.use(requireAuth, requireAdmin);

router.get('/metrics', (_req, res) => {
  const summary = db
    .prepare(`
      SELECT
        COALESCE(SUM(total), 0) AS totalRevenue,
        COUNT(*) AS totalOrders,
        COALESCE(AVG(total), 0) AS avgOrderValue
      FROM orders
    `)
    .get();

  const inventory = db
    .prepare(`
      SELECT
        COUNT(*) AS totalBooks,
        COALESCE(SUM(stock), 0) AS totalUnits
      FROM books
    `)
    .get();

  const lowStockBooks = db
    .prepare(`
      SELECT id, title, author, genre, stock, price, format
      FROM books
      WHERE format != 'E-book' AND stock <= 5
      ORDER BY stock ASC, title ASC
    `)
    .all();

  const bestSellers = db
    .prepare(`
      SELECT
        oi.book_id AS bookId,
        oi.title,
        oi.author,
        SUM(oi.quantity) AS unitsSold,
        SUM(oi.quantity * oi.unit_price) AS revenue
      FROM order_items oi
      GROUP BY oi.book_id, oi.title, oi.author
      ORDER BY unitsSold DESC, revenue DESC
      LIMIT 6
    `)
    .all();

  const salesByGenre = db
    .prepare(`
      SELECT
        COALESCE(b.genre, 'Otros') AS genre,
        SUM(oi.quantity) AS units,
        SUM(oi.quantity * oi.unit_price) AS revenue
      FROM order_items oi
      LEFT JOIN books b ON b.id = oi.book_id
      GROUP BY COALESCE(b.genre, 'Otros')
      ORDER BY revenue DESC
    `)
    .all();

  const recentOrders = db
    .prepare(`
      SELECT o.*, u.name AS customer_name, u.email AS customer_email
      FROM orders o
      JOIN users u ON u.id = o.user_id
      ORDER BY o.created_at DESC, o.id DESC
      LIMIT 15
    `)
    .all()
    .map((o) => ({
      ...o,
      shipping_address: JSON.parse(o.shipping_address || '{}')
    }));

  const salesTimeline = db
    .prepare(`
      SELECT
        substr(created_at, 1, 10) AS date,
        COUNT(*) AS orders,
        SUM(total) AS revenue
      FROM orders
      GROUP BY substr(created_at, 1, 10)
      ORDER BY date ASC
      LIMIT 14
    `)
    .all();

  return res.json({
    summary: {
      totalRevenue: Math.round(summary.totalRevenue),
      totalOrders: summary.totalOrders,
      avgOrderValue: Math.round(summary.avgOrderValue),
      totalBooks: inventory.totalBooks,
      totalUnits: inventory.totalUnits,
      lowStockCount: lowStockBooks.length
    },
    lowStockBooks,
    bestSellers,
    salesByGenre,
    salesTimeline,
    recentOrders
  });
});

router.patch('/orders/:id/status', (req, res) => {
  const id = Number(req.params.id);
  const { status } = req.body || {};
  const allowed = ['Procesando', 'Preparando', 'En camino', 'Entregado'];
  if (!allowed.includes(status)) {
    return res.status(400).json({ error: 'Estado inválido.' });
  }

  const existing = db.prepare('SELECT id FROM orders WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Pedido no encontrado.' });
  }

  db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, id);
  const updated = db.prepare('SELECT * FROM orders WHERE id = ?').get(id);
  return res.json({ order: updated });
});

export default router;
