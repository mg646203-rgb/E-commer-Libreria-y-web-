import express from 'express';
import { db } from '../db/database.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

function serializeBook(row) {
  if (!row) return null;
  let moodTags = [];
  try {
    moodTags = JSON.parse(row.mood_tags || '[]');
  } catch {
    moodTags = [];
  }
  return {
    ...row,
    mood_tags: moodTags,
    featured: Boolean(row.featured)
  };
}

router.get('/autocomplete', (req, res) => {
  const q = String(req.query.q || '').trim();
  if (!q) {
    return res.json({ suggestions: [] });
  }
  const like = `%${q}%`;
  const rows = db
    .prepare(`
      SELECT id, title, author, genre, price, format, cover_url, accent_color
      FROM books
      WHERE title LIKE ? OR author LIKE ? OR genre LIKE ? OR isbn LIKE ?
      ORDER BY featured DESC, rating_avg DESC
      LIMIT 7
    `)
    .all(like, like, like, like);

  return res.json({ suggestions: rows });
});

router.get('/', (req, res) => {
  const {
    page = '1',
    limit = '8',
    genre = '',
    format = '',
    inStock = '',
    minPrice = '',
    maxPrice = '',
    mood = '',
    q = '',
    sort = 'featured'
  } = req.query;

  const pageNum = Math.max(1, parseInt(String(page), 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(String(limit), 10) || 8));
  const offset = (pageNum - 1) * limitNum;

  const conditions = [];
  const params = [];

  if (genre && genre !== 'Todos') {
    conditions.push('genre = ?');
    params.push(genre);
  }

  if (format && format !== 'Todos') {
    if (format === 'Físico' || format === 'E-book') {
      conditions.push("(format = ? OR format = 'Ambos')");
      params.push(format);
    } else {
      conditions.push('format = ?');
      params.push(format);
    }
  }

  if (inStock === 'true') {
    conditions.push("(stock > 0 OR format = 'E-book')");
  }

  if (minPrice !== '' && !Number.isNaN(Number(minPrice))) {
    conditions.push('price >= ?');
    params.push(Number(minPrice));
  }

  if (maxPrice !== '' && !Number.isNaN(Number(maxPrice))) {
    conditions.push('price <= ?');
    params.push(Number(maxPrice));
  }

  if (mood) {
    conditions.push('mood_tags LIKE ?');
    params.push(`%${String(mood).toLowerCase()}%`);
  }

  if (q && String(q).trim()) {
    const like = `%${String(q).trim()}%`;
    conditions.push('(title LIKE ? OR author LIKE ? OR genre LIKE ? OR synopsis LIKE ? OR isbn LIKE ?)');
    params.push(like, like, like, like, like);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  let orderBy = 'featured DESC, rating_avg DESC, id ASC';
  if (sort === 'price_asc') orderBy = 'price ASC, id ASC';
  else if (sort === 'price_desc') orderBy = 'price DESC, id ASC';
  else if (sort === 'rating') orderBy = 'rating_avg DESC, rating_count DESC, id ASC';
  else if (sort === 'newest') orderBy = 'year DESC, id DESC';

  const totalRow = db
    .prepare(`SELECT COUNT(*) AS total FROM books ${whereClause}`)
    .get(...params);

  const rows = db
    .prepare(`SELECT * FROM books ${whereClause} ORDER BY ${orderBy} LIMIT ? OFFSET ?`)
    .all(...params, limitNum, offset);

  const genreRows = db.prepare('SELECT DISTINCT genre FROM books ORDER BY genre ASC').all();

  return res.json({
    items: rows.map(serializeBook),
    total: totalRow.total,
    page: pageNum,
    limit: limitNum,
    hasMore: offset + rows.length < totalRow.total,
    genres: genreRows.map((g) => g.genre)
  });
});

router.get('/:id', (req, res) => {
  const id = Number(req.params.id);
  const row = db.prepare('SELECT * FROM books WHERE id = ?').get(id);
  if (!row) {
    return res.status(404).json({ error: 'Libro no encontrado.' });
  }

  const reviews = db
    .prepare('SELECT id, book_id, user_id, user_name, rating, comment, created_at FROM reviews WHERE book_id = ? ORDER BY created_at DESC')
    .all(id);

  const similarRows = db
    .prepare('SELECT * FROM books WHERE id != ? AND genre = ? ORDER BY rating_avg DESC LIMIT 4')
    .all(id, row.genre);

  let similar = similarRows;
  if (similar.length < 4) {
    const existingIds = [id, ...similar.map((s) => s.id)];
    const placeholders = existingIds.map(() => '?').join(',');
    const extra = db
      .prepare(`SELECT * FROM books WHERE id NOT IN (${placeholders}) ORDER BY featured DESC, rating_avg DESC LIMIT ?`)
      .all(...existingIds, 4 - similar.length);
    similar = [...similar, ...extra];
  }

  return res.json({
    book: serializeBook(row),
    reviews,
    similar: similar.map(serializeBook)
  });
});

router.post('/:id/reviews', requireAuth, (req, res) => {
  const bookId = Number(req.params.id);
  const { rating, comment } = req.body || {};
  const numericRating = Number(rating);

  if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
    return res.status(400).json({ error: 'La calificación debe estar entre 1 y 5 estrellas.' });
  }
  if (!comment || !String(comment).trim()) {
    return res.status(400).json({ error: 'Escribe un comentario para publicar tu reseña.' });
  }

  const book = db.prepare('SELECT id FROM books WHERE id = ?').get(bookId);
  if (!book) {
    return res.status(404).json({ error: 'Libro no encontrado.' });
  }

  const insert = db
    .prepare('INSERT INTO reviews (book_id, user_id, user_name, rating, comment) VALUES (?, ?, ?, ?, ?)')
    .run(bookId, req.user.id, req.user.name, numericRating, String(comment).trim());

  const stats = db
    .prepare('SELECT AVG(rating) AS avg_rating, COUNT(*) AS cnt FROM reviews WHERE book_id = ?')
    .get(bookId);

  db.prepare('UPDATE books SET rating_avg = ?, rating_count = ? WHERE id = ?')
    .run(Number(stats.avg_rating.toFixed(2)), stats.cnt, bookId);

  const review = db.prepare('SELECT * FROM reviews WHERE id = ?').get(Number(insert.lastInsertRowid));
  return res.status(201).json({
    review,
    rating_avg: Number(stats.avg_rating.toFixed(2)),
    rating_count: stats.cnt
  });
});

router.post('/', requireAuth, requireAdmin, (req, res) => {
  const b = req.body || {};
  if (!b.title?.trim() || !b.author?.trim() || !b.genre?.trim() || !b.isbn?.trim() || b.price == null) {
    return res.status(400).json({ error: 'Título, autor, género, ISBN y precio son obligatorios.' });
  }

  const existingIsbn = db.prepare('SELECT id FROM books WHERE isbn = ?').get(b.isbn.trim());
  if (existingIsbn) {
    return res.status(409).json({ error: 'Ya existe un libro con ese ISBN.' });
  }

  const moodTags = Array.isArray(b.mood_tags)
    ? b.mood_tags
    : String(b.mood_tags || '')
        .split(',')
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean);

  const coverUrl =
    b.cover_url?.trim() ||
    `https://covers.openlibrary.org/b/isbn/${encodeURIComponent(b.isbn.trim())}-L.jpg?default=false`;

  const result = db
    .prepare(`
      INSERT INTO books (
        title, author, genre, mood_tags, price, original_price, format, isbn,
        pages, publisher, year, language, stock, cover_url, accent_color,
        synopsis, excerpt, featured
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      b.title.trim(),
      b.author.trim(),
      b.genre.trim(),
      JSON.stringify(moodTags),
      Number(b.price),
      b.original_price ? Number(b.original_price) : null,
      b.format || 'Ambos',
      b.isbn.trim(),
      Number(b.pages) || 280,
      b.publisher?.trim() || 'Editorial Infinita',
      Number(b.year) || new Date().getFullYear(),
      b.language?.trim() || 'Español',
      Number(b.stock ?? 10),
      coverUrl,
      b.accent_color || '#d97706',
      b.synopsis?.trim() || 'Obra seleccionada del catálogo de La Estantería Infinita.',
      b.excerpt?.trim() || 'Vista previa editorial disponible próximamente.',
      b.featured ? 1 : 0
    );

  const created = db.prepare('SELECT * FROM books WHERE id = ?').get(Number(result.lastInsertRowid));
  return res.status(201).json({ book: serializeBook(created) });
});

router.put('/:id', requireAuth, requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM books WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Libro no encontrado.' });
  }

  const b = req.body || {};
  const moodTags =
    b.mood_tags === undefined
      ? existing.mood_tags
      : JSON.stringify(
          Array.isArray(b.mood_tags)
            ? b.mood_tags
            : String(b.mood_tags)
                .split(',')
                .map((t) => t.trim().toLowerCase())
                .filter(Boolean)
        );

  db.prepare(`
    UPDATE books SET
      title = ?,
      author = ?,
      genre = ?,
      mood_tags = ?,
      price = ?,
      original_price = ?,
      format = ?,
      isbn = ?,
      pages = ?,
      publisher = ?,
      year = ?,
      language = ?,
      stock = ?,
      cover_url = ?,
      accent_color = ?,
      synopsis = ?,
      excerpt = ?,
      featured = ?
    WHERE id = ?
  `).run(
    b.title !== undefined ? b.title.trim() : existing.title,
    b.author !== undefined ? b.author.trim() : existing.author,
    b.genre !== undefined ? b.genre.trim() : existing.genre,
    moodTags,
    b.price !== undefined ? Number(b.price) : existing.price,
    b.original_price !== undefined ? (b.original_price ? Number(b.original_price) : null) : existing.original_price,
    b.format !== undefined ? b.format : existing.format,
    b.isbn !== undefined ? b.isbn.trim() : existing.isbn,
    b.pages !== undefined ? Number(b.pages) : existing.pages,
    b.publisher !== undefined ? b.publisher.trim() : existing.publisher,
    b.year !== undefined ? Number(b.year) : existing.year,
    b.language !== undefined ? b.language.trim() : existing.language,
    b.stock !== undefined ? Math.max(0, Number(b.stock)) : existing.stock,
    b.cover_url !== undefined ? b.cover_url.trim() : existing.cover_url,
    b.accent_color !== undefined ? b.accent_color : existing.accent_color,
    b.synopsis !== undefined ? b.synopsis.trim() : existing.synopsis,
    b.excerpt !== undefined ? b.excerpt.trim() : existing.excerpt,
    b.featured !== undefined ? (b.featured ? 1 : 0) : existing.featured,
    id
  );

  const updated = db.prepare('SELECT * FROM books WHERE id = ?').get(id);
  return res.json({ book: serializeBook(updated) });
});

router.delete('/:id', requireAuth, requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT id FROM books WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Libro no encontrado.' });
  }
  db.prepare('DELETE FROM books WHERE id = ?').run(id);
  return res.json({ deleted: true, id });
});

export default router;
