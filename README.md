# La Estantería Infinita — Librería Online Full-Stack

🌐 **Demo en vivo (GitHub Pages):** https://mg646203-rgb.github.io/E-commer-Libreria-y-web-/

Plataforma web de comercio electrónico y descubrimiento literario construida con **React + Vite + Tailwind CSS + Framer Motion** y **Node.js + Express + SQLite (`node:sqlite`)**.

## Características Principales
- **Estética Dual:** Modo Oscuro elegante por defecto con selector a Modo Lectura cálido **Sepia**.
- **Catálogo Infinito:** Scroll infinito, filtros dinámicos (género, formato físico/e-book, rango de precio, stock) y búsqueda instantánea con autocompletado.
- **Vista Previa Interactiva:** Modal con lector de fragmentos ("Leer fragmento") ajustable en tipografía y papel, ficha técnica, reseñas y recomendaciones similares.
- **Mapa de Lectura:** Curaduría inteligente por estado de ánimo e intereses.
- **E-Commerce Completo:** Carrito deslizable persistente en `localStorage` y sincronizado con la cuenta del usuario, descuentos por volumen, flujo de checkout, boleta digital imprimible y descarga de e-books.
- **Panel de Administración (`/admin`):** Dashboard con métricas de ventas, alertas de bajo stock y CRUD completo de libros y pedidos.

## Ejecución Local

```bash
# 1. Instalar dependencias
npm --prefix backend install
npm --prefix frontend install

# 2. Configurar variables de entorno (opcional, usa defaults si se omite)
cp backend/.env.example backend/.env

# 3. Poblar base de datos inicial (el servidor también auto-puebla si está vacía)
npm run seed

# 4. Levantar Backend (puerto 4000) y Frontend (puerto 5173)
npm run dev:backend
npm run dev:frontend
```

## Credenciales Demo
- **Cliente:** `lector@estanteria.cl` / `Lector123!`
- **Administrador:** `admin@estanteria.cl` / `Admin123!`
