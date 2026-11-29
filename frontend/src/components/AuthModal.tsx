import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, Lock, Mail, ShieldCheck, Sparkles, User as UserIcon, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export function AuthModal({ isOpen, onClose, onSuccess }: AuthModalProps) {
  const { login, register } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register(name, email, password);
      }
      onClose();
      onSuccess?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error de autenticación');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (role: 'customer' | 'admin') => {
    setMode('login');
    setError('');
    if (role === 'customer') {
      setEmail('lector@estanteria.cl');
      setPassword('Lector123!');
    } else {
      setEmail('admin@estanteria.cl');
      setPassword('Admin123!');
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border p-6 shadow-2xl"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-strong)',
              color: 'var(--text-primary)'
            }}
          >
            <div className="flex items-start justify-between mb-5">
              <div>
                <div className="flex items-center gap-2 text-xs uppercase tracking-widest font-semibold text-amber-500">
                  <BookOpen className="w-3.5 h-3.5" />
                  La Estantería Infinita
                </div>
                <h2 className="font-editorial text-2xl font-bold mt-1">
                  {mode === 'login' ? 'Bienvenido de vuelta' : 'Crea tu carnet de lector'}
                </h2>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg hover:bg-amber-500/10 transition-colors"
                aria-label="Cerrar"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl mb-5" style={{ backgroundColor: 'var(--bg-secondary)' }}>
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                className={`py-2 text-sm font-medium rounded-lg transition-all ${
                  mode === 'login' ? 'bg-amber-600 text-white shadow' : 'opacity-70 hover:opacity-100'
                }`}
              >
                Iniciar Sesión
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError('');
                }}
                className={`py-2 text-sm font-medium rounded-lg transition-all ${
                  mode === 'register' ? 'bg-amber-600 text-white shadow' : 'opacity-70 hover:opacity-100'
                }`}
              >
                Registrarse
              </button>
            </div>

            {mode === 'login' && (
              <div className="mb-5 rounded-xl border p-3 text-xs space-y-2" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-secondary)' }}>
                <div className="flex items-center gap-1.5 font-semibold text-amber-500">
                  <Sparkles className="w-3.5 h-3.5" />
                  Accesos rápidos de prueba
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => fillDemo('customer')}
                    className="flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-medium hover:border-amber-500/60 transition-colors"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    <UserIcon className="w-3.5 h-3.5 text-amber-500" />
                    Cuenta Cliente
                  </button>
                  <button
                    type="button"
                    onClick={() => fillDemo('admin')}
                    className="flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-medium hover:border-amber-500/60 transition-colors"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-orange-500" />
                    Cuenta Admin
                  </button>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'register' && (
                <div>
                  <label className="block text-xs font-medium mb-1.5 opacity-80">Nombre completo</label>
                  <div className="relative">
                    <UserIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 opacity-50" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Ej: Gabriela Mistral"
                      className="w-full rounded-xl border pl-10 pr-3 py-2.5 text-sm outline-none focus:border-amber-500 transition-colors"
                      style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)' }}
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium mb-1.5 opacity-80">Correo electrónico</label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 opacity-50" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="tu@correo.com"
                    className="w-full rounded-xl border pl-10 pr-3 py-2.5 text-sm outline-none focus:border-amber-500 transition-colors"
                    style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)' }}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1.5 opacity-80">Contraseña</label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 opacity-50" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Mínimo 6 caracteres"
                    className="w-full rounded-xl border pl-10 pr-3 py-2.5 text-sm outline-none focus:border-amber-500 transition-colors"
                    style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-subtle)' }}
                  />
                </div>
              </div>

              {error && (
                <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 py-2.5 text-sm font-semibold text-white shadow-lg shadow-amber-900/30 transition-all disabled:opacity-50"
              >
                {submitting
                  ? 'Procesando...'
                  : mode === 'login'
                  ? 'Entrar a mi biblioteca'
                  : 'Crear cuenta de lector'}
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
