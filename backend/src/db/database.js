import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const backendRoot = path.resolve(__dirname, '../..');

const dbPath = process.env.DB_PATH
  ? path.resolve(backendRoot, process.env.DB_PATH)
  : path.resolve(backendRoot, 'data/estanteria.sqlite');

fs.mkdirSync(path.dirname(dbPath), { recursive: true });

export const db = new DatabaseSync(dbPath);

db.exec('PRAGMA foreign_keys = ON;');
db.exec('PRAGMA journal_mode = WAL;');

export function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'customer' CHECK(role IN ('customer', 'admin')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS books (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      author TEXT NOT NULL,
      genre TEXT NOT NULL,
      mood_tags TEXT NOT NULL DEFAULT '[]',
      price REAL NOT NULL,
      original_price REAL,
      format TEXT NOT NULL DEFAULT 'Ambos' CHECK(format IN ('Físico', 'E-book', 'Ambos')),
      isbn TEXT NOT NULL UNIQUE,
      pages INTEGER NOT NULL DEFAULT 250,
      publisher TEXT NOT NULL DEFAULT 'Editorial Infinita',
      year INTEGER NOT NULL DEFAULT 2020,
      language TEXT NOT NULL DEFAULT 'Español',
      stock INTEGER NOT NULL DEFAULT 10,
      cover_url TEXT NOT NULL,
      accent_color TEXT NOT NULL DEFAULT '#d97706',
      synopsis TEXT NOT NULL,
      excerpt TEXT NOT NULL,
      rating_avg REAL NOT NULL DEFAULT 4.8,
      rating_count INTEGER NOT NULL DEFAULT 0,
      featured INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      book_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      user_name TEXT NOT NULL,
      rating INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5),
      comment TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS cart_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      book_id INTEGER NOT NULL,
      format TEXT NOT NULL CHECK(format IN ('Físico', 'E-book')),
      quantity INTEGER NOT NULL DEFAULT 1 CHECK(quantity > 0),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, book_id, format),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_number TEXT NOT NULL UNIQUE,
      user_id INTEGER NOT NULL,
      subtotal REAL NOT NULL,
      discount REAL NOT NULL DEFAULT 0,
      shipping_cost REAL NOT NULL DEFAULT 0,
      total REAL NOT NULL,
      delivery_method TEXT NOT NULL CHECK(delivery_method IN ('domicilio', 'retiro')),
      payment_method TEXT NOT NULL CHECK(payment_method IN ('tarjeta', 'transferencia')),
      shipping_address TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Procesando' CHECK(status IN ('Procesando', 'Preparando', 'En camino', 'Entregado')),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      book_id INTEGER,
      title TEXT NOT NULL,
      author TEXT NOT NULL,
      cover_url TEXT NOT NULL,
      format TEXT NOT NULL CHECK(format IN ('Físico', 'E-book')),
      quantity INTEGER NOT NULL,
      unit_price REAL NOT NULL,
      ebook_token TEXT,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
      FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE SET NULL
    );
  `);
}
