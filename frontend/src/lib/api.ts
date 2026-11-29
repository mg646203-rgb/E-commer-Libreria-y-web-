import { buildDemoEbookContent, demoRequest } from './demoApi';

const TOKEN_KEY = 'estanteria_token';
export const IS_DEMO_MODE = import.meta.env.VITE_DEMO_MODE === 'true';

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string | null) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export function formatCLP(amount: number): string {
  return new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    maximumFractionDigits: 0
  }).format(amount);
}

export function getBookPriceForFormat(basePrice: number, format: 'Físico' | 'E-book'): number {
  return format === 'E-book' ? Math.round(basePrice * 0.78) : basePrice;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getStoredToken();

  if (IS_DEMO_MODE) {
    return demoRequest<T>(path, options, token);
  }

  const headers = new Headers(options.headers || {});
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(`/api${path}`, {
    ...options,
    headers
  });

  if (!res.ok) {
    let errorMsg = 'Ocurrió un error inesperado.';
    try {
      const data = await res.json();
      if (data?.error) errorMsg = data.error;
    } catch {
      // ignore parse failure
    }
    throw new Error(errorMsg);
  }

  return res.json() as Promise<T>;
}

export async function downloadEbookFile(
  orderNumber: string,
  itemId: number,
  title: string,
  user?: { name: string; email: string } | null
) {
  if (IS_DEMO_MODE) {
    const file = buildDemoEbookContent(
      orderNumber,
      itemId,
      user?.name || 'Lector',
      user?.email || 'lector@estanteria.cl'
    );
    if (!file) return;
    const blob = new Blob([file.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.filename;
    a.click();
    URL.revokeObjectURL(url);
    return;
  }

  const token = getStoredToken();
  const res = await fetch(`/api/orders/${orderNumber}/ebook/${itemId}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {}
  });
  if (!res.ok) return;
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${title.toLowerCase().replace(/[^a-z0-9]+/gi, '-')}-ebook.txt`;
  a.click();
  URL.revokeObjectURL(url);
}
