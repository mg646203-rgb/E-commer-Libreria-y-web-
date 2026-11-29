import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Compass,
  LogOut,
  Moon,
  Package,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sun,
  User as UserIcon,
  X
} from 'lucide-react';
import { apiRequest, formatCLP } from '../lib/api';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { BookCover } from './BookCover';

interface Suggestion {
  id: number;
  title: string;
  author: string;
  genre: string;
  price: number;
  format: string;
  cover_url: string;
  accent_color: string;
}

interface NavbarProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSelectBookId: (id: number) => void;
  onOpenAuth: () => void;
}

export function Navbar({ searchQuery, onSearchChange, onSelectBookId, onOpenAuth }: NavbarProps) {
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const { totalItems, openCart } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const searchWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(() => {
      apiRequest<{ suggestions: Suggestion[] }>(
        `/books/autocomplete?q=${encodeURIComponent(trimmed)}`
      )
        .then((res) => {
          setSuggestions(res.suggestions);
          setShowDropdown(true);
        })
        .catch(() => setSuggestions([]));
    }, 180);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleGoToSection = (hash: string) => {
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
    } else {
      document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header
      className="sticky top-0 z-40 border-b backdrop-blur-xl transition-colors"
      style={{
        backgroundColor: theme === 'dark' ? 'rgba(11, 9, 8, 0.86)' : 'rgba(246, 239, 224, 0.90)',
        borderColor: 'var(--border-subtle)'
      }}
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2.5 group shrink-0">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-lg shadow-amber-900/25 transition-transform group-hover:scale-105">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <span className="font-editorial block text-lg font-bold leading-none tracking-tight">
              La Estantería Infinita
            </span>
            <span className="text-[11px] uppercase tracking-[0.2em] opacity-65">
              Librería & Curaduría
            </span>
          </div>
        </Link>

        {/* Instant Search Bar with Autocomplete */}
        <div ref={searchWrapRef} className="relative order-3 w-full md:order-2 md:max-w-md md:flex-1">
          <div
            className="flex items-center rounded-xl border px-3 py-2 transition-colors focus-within:border-amber-500"
            style={{
              backgroundColor: 'var(--bg-secondary)',
              borderColor: 'var(--border-subtle)'
            }}
          >
            <Search className="h-4 w-4 opacity-55 mr-2 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onFocus={() => suggestions.length > 0 && setShowDropdown(true)}
              onChange={(e) => {
                onSearchChange(e.target.value);
                if (location.pathname !== '/') navigate('/');
              }}
              placeholder="Buscar título, autor, género o ISBN..."
              className="w-full bg-transparent text-sm outline-none placeholder:opacity-55"
            />
            {searchQuery && (
              <button
                onClick={() => {
                  onSearchChange('');
                  setSuggestions([]);
                }}
                className="p-0.5 opacity-60 hover:opacity-100"
                aria-label="Limpiar búsqueda"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {showDropdown && suggestions.length > 0 && (
            <div
              className="absolute left-0 right-0 mt-2 overflow-hidden rounded-2xl border shadow-2xl z-50"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-strong)'
              }}
            >
              <div className="px-3 py-2 text-[11px] uppercase tracking-wider font-semibold opacity-60 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
                Sugerencias instantáneas
              </div>
              <ul className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                {suggestions.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setShowDropdown(false);
                        onSelectBookId(item.id);
                      }}
                      className="flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors hover:bg-amber-500/10"
                    >
                      <BookCover
                        src={item.cover_url}
                        title={item.title}
                        author={item.author}
                        genre={item.genre}
                        accentColor={item.accent_color}
                        className="h-12 w-9 shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">{item.title}</p>
                        <p className="truncate text-xs opacity-70">
                          {item.author} · {item.genre}
                        </p>
                      </div>
                      <span className="text-xs font-semibold text-amber-500 shrink-0">
                        {formatCLP(item.price)}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Navigation & Actions */}
        <div className="order-2 flex items-center gap-1.5 sm:gap-2 md:order-3">
          <button
            type="button"
            onClick={() => handleGoToSection('mapa-lectura')}
            className="hidden lg:inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium opacity-80 hover:opacity-100 hover:bg-amber-500/10 transition-colors"
          >
            <Compass className="h-3.5 w-3.5 text-amber-500" />
            Mapa de Lectura
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            title={theme === 'dark' ? 'Cambiar a modo lectura cálido (Sepia)' : 'Cambiar a modo oscuro elegante'}
            className="inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-medium transition-colors hover:border-amber-500/50"
            style={{
              backgroundColor: 'var(--bg-secondary)',
              borderColor: 'var(--border-subtle)'
            }}
          >
            {theme === 'dark' ? (
              <>
                <Sun className="h-3.5 w-3.5 text-amber-400" />
                <span className="hidden sm:inline">Sepia</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5 text-amber-700" />
                <span className="hidden sm:inline">Oscuro</span>
              </>
            )}
          </button>

          {user?.role === 'admin' && (
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 rounded-xl border border-orange-500/40 bg-orange-500/15 px-3 py-2 text-xs font-semibold text-orange-400 hover:bg-orange-500/25 transition-colors"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Admin</span>
            </Link>
          )}

          {user ? (
            <div className="flex items-center gap-1.5">
              <Link
                to="/perfil"
                className="inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-medium hover:border-amber-500/50 transition-colors"
                style={{
                  backgroundColor: 'var(--bg-secondary)',
                  borderColor: 'var(--border-subtle)'
                }}
              >
                <Package className="h-3.5 w-3.5 text-amber-500" />
                <span className="hidden sm:inline max-w-[100px] truncate">{user.name.split(' ')[0]}</span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  logout();
                  if (location.pathname === '/admin' || location.pathname === '/perfil') {
                    navigate('/');
                  }
                }}
                title="Cerrar sesión"
                className="rounded-xl border p-2 opacity-70 hover:opacity-100 hover:border-red-500/40 transition-colors"
                style={{
                  backgroundColor: 'var(--bg-secondary)',
                  borderColor: 'var(--border-subtle)'
                }}
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold hover:border-amber-500/60 transition-colors"
              style={{
                backgroundColor: 'var(--bg-secondary)',
                borderColor: 'var(--border-subtle)'
              }}
            >
              <UserIcon className="h-3.5 w-3.5 text-amber-500" />
              <span>Ingresar</span>
            </button>
          )}

          {/* Cart Button */}
          <button
            type="button"
            onClick={openCart}
            className="relative inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 px-3.5 py-2 text-xs font-semibold text-white shadow-md shadow-amber-900/25 hover:from-amber-500 hover:to-orange-500 transition-all"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Carrito</span>
            {totalItems > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1 text-[11px] font-bold text-amber-700">
                {totalItems}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
