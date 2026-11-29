import { useState } from 'react';
import { BrowserRouter, HashRouter, Route, Routes } from 'react-router-dom';
import { IS_DEMO_MODE } from './lib/api';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { Navbar } from './components/Navbar';
import { AuthModal } from './components/AuthModal';
import { BookDetailModal } from './components/BookDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { HomePage } from './pages/HomePage';
import { ProfilePage } from './pages/ProfilePage';
import { AdminPage } from './pages/AdminPage';

function AppShell() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBookId, setSelectedBookId] = useState<number | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [refreshSignal, setRefreshSignal] = useState(0);

  const triggerRefresh = () => setRefreshSignal((n) => n + 1);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSelectBookId={(id) => setSelectedBookId(id)}
        onOpenAuth={() => setAuthModalOpen(true)}
      />

      <div className="flex-1">
        <Routes>
          <Route
            path="/"
            element={
              <HomePage
                searchQuery={searchQuery}
                onResetSearch={() => setSearchQuery('')}
                onOpenBook={(id) => setSelectedBookId(id)}
                refreshSignal={refreshSignal}
              />
            }
          />
          <Route
            path="/perfil"
            element={<ProfilePage onOpenAuth={() => setAuthModalOpen(true)} />}
          />
          <Route
            path="/admin"
            element={
              <AdminPage
                onOpenAuth={() => setAuthModalOpen(true)}
                onCatalogMutated={triggerRefresh}
              />
            }
          />
        </Routes>
      </div>

      <footer className="border-t py-8 mt-12 text-center text-xs opacity-70" style={{ borderColor: 'var(--border-subtle)' }}>
        <div className="mx-auto max-w-7xl px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span className="font-editorial font-semibold text-sm">La Estantería Infinita</span>
          <span>Plataforma Full-Stack de Comercio y Descubrimiento Literario · Modo Oscuro & Sepia</span>
        </div>
      </footer>

      <AuthModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} />

      <BookDetailModal
        bookId={selectedBookId}
        onClose={() => setSelectedBookId(null)}
        onSelectBook={(id) => setSelectedBookId(id)}
        onOpenAuth={() => setAuthModalOpen(true)}
      />

      <CartDrawer onCheckout={() => setCheckoutOpen(true)} />

      <CheckoutModal
        isOpen={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        onOpenAuth={() => setAuthModalOpen(true)}
        onOrderCompleted={triggerRefresh}
      />
    </div>
  );
}

export default function App() {
  const Router = IS_DEMO_MODE ? HashRouter : BrowserRouter;
  return (
    <Router>
      <ThemeProvider>
        <AuthProvider>
          <CartProvider>
            <AppShell />
          </CartProvider>
        </AuthProvider>
      </ThemeProvider>
    </Router>
  );
}
