export type BookFormat = 'Físico' | 'E-book' | 'Ambos';
export type CartFormat = 'Físico' | 'E-book';
export type UserRole = 'customer' | 'admin';

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  created_at?: string;
}

export interface Book {
  id: number;
  title: string;
  author: string;
  genre: string;
  mood_tags: string[];
  price: number;
  original_price: number | null;
  format: BookFormat;
  isbn: string;
  pages: number;
  publisher: string;
  year: number;
  language: string;
  stock: number;
  cover_url: string;
  accent_color: string;
  synopsis: string;
  excerpt: string;
  rating_avg: number;
  rating_count: number;
  featured: boolean;
  created_at?: string;
}

export interface Review {
  id: number;
  book_id: number;
  user_id: number;
  user_name: string;
  rating: number;
  comment: string;
  created_at: string;
}

export interface CartItem {
  bookId: number;
  title: string;
  author: string;
  coverUrl: string;
  accentColor: string;
  format: CartFormat;
  availableFormat: BookFormat;
  unitPrice: number;
  quantity: number;
  stock: number;
}

export interface OrderItem {
  id: number;
  order_id: number;
  book_id: number | null;
  title: string;
  author: string;
  cover_url: string;
  format: CartFormat;
  quantity: number;
  unit_price: number;
  ebook_token: string | null;
}

export interface ShippingAddress {
  fullName: string;
  street: string;
  city: string;
  region: string;
  phone: string;
  notes?: string;
}

export interface Order {
  id: number;
  order_number: string;
  user_id: number;
  subtotal: number;
  discount: number;
  shipping_cost: number;
  total: number;
  delivery_method: 'domicilio' | 'retiro';
  payment_method: 'tarjeta' | 'transferencia';
  shipping_address: ShippingAddress;
  status: 'Procesando' | 'Preparando' | 'En camino' | 'Entregado';
  created_at: string;
  items?: OrderItem[];
  customer_name?: string;
  customer_email?: string;
}

export interface AdminMetrics {
  summary: {
    totalRevenue: number;
    totalOrders: number;
    avgOrderValue: number;
    totalBooks: number;
    totalUnits: number;
    lowStockCount: number;
  };
  lowStockBooks: Array<{
    id: number;
    title: string;
    author: string;
    genre: string;
    stock: number;
    price: number;
    format: BookFormat;
  }>;
  bestSellers: Array<{
    bookId: number;
    title: string;
    author: string;
    unitsSold: number;
    revenue: number;
  }>;
  salesByGenre: Array<{
    genre: string;
    units: number;
    revenue: number;
  }>;
  salesTimeline: Array<{
    date: string;
    orders: number;
    revenue: number;
  }>;
  recentOrders: Order[];
}
