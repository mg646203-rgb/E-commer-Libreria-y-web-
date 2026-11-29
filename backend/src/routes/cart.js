import express from 'express';
import { db } from '../db/database.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

function loadUserCart(userId) {
  return db
    .prepare(`
      SELECT
        ci.book_id AS bookId,
        ci.format,
        ci.quantity,
        b.title,
        b.author,
        b.price,
        b.cover_url AS coverUrl,
        b.accent_color AS accentColor,
        b.stock,
        b.format AS availableFormat
      FROM cart_items ci
      JOIN books b ON b.id = ci.book_id
      WHERE ci.user_id = ?
      ORDER BY ci.id ASC
    `)
    .all(userId);
}

router.get('/', requireAuth, (req, res) => {
  return res.json({ items: loadUserCart(req.user.id) });
});

router.put('/', requireAuth, (req, res) => {
  const incoming = Array.isArray(req.body?.items) ? req.body.items : [];

  db.exec('BEGIN');
  try {
    db.prepare('DELETE FROM cart_items WHERE user_id = ?').run(req.user.id);
    const insert = db.prepare(`
      INSERT INTO cart_items (user_id, book_id, format, quantity)
      VALUES (?, ?, ?, ?)
      ON CONFLICT(user_id, book_id, format) DO UPDATE SET
        quantity = excluded.quantity,
        updated_at = datetime('now')
    `);

    for (const item of incoming) {
      const bookId = Number(item.bookId);
      const quantity = Math.max(1, parseInt(String(item.quantity || 1), 10));
      const format = item.format === 'E-book' ? 'E-book' : 'Físico';
      const exists = db.prepare('SELECT id FROM books WHERE id = ?').get(bookId);
      if (exists) {
        insert.run(req.user.id, bookId, format, quantity);
      }
    }
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    return res.status(500).json({ error: 'No se pudo sincronizar el carrito.' });
  }

  return res.json({ items: loadUserCart(req.user.id) });
});

router.delete('/', requireAuth, (req, res) => {
  db.prepare('DELETE FROM cart_items WHERE user_id = ?').run(req.user.id);
  return res.json({ items: [] });
});

export default router;
