import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import { TOKEN_EXPIRY_STORAGE_KEY } from './api';

const storage = new Map();
const localStorageMock = {
  getItem: vi.fn((key) => storage.get(key) ?? null),
  setItem: vi.fn((key, value) => storage.set(key, String(value))),
  removeItem: vi.fn((key) => storage.delete(key)),
  clear: vi.fn(() => storage.clear())
};

describe('footer del sitio', () => {
  beforeEach(() => {
    storage.clear();
    vi.stubGlobal('localStorage', localStorageMock);
    vi.stubGlobal('fetch', vi.fn().mockImplementation(async (url) => {
      if (String(url).endsWith('/api/auth/me')) {
        return { ok: true, json: async () => ({ email: 'admin@example.com', role: 'ADMIN' }) };
      }
      return { ok: true, json: async () => [] };
    }));
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('muestra contacto, horario y enlaces de navegación', () => {
    render(<App />);

    const footer = screen.getByRole('contentinfo');
    expect(within(footer).getByRole('link', { name: 'contacto@corschecars.cl' }))
      .toHaveAttribute('href', 'mailto:contacto@corschecars.cl');
    expect(within(footer).getByRole('link', { name: '+56 2 2345 6789' }))
      .toHaveAttribute('href', 'tel:+56223456789');
    expect(footer).toHaveTextContent('Av. Apoquindo 4500, Las Condes, Santiago, Chile');
    expect(footer).toHaveTextContent('Lunes a Viernes de 09:00 a 19:00 hrs');
    expect(within(footer).getByRole('navigation', { name: 'Navegación rápida' }))
      .toBeInTheDocument();
    expect(within(footer).getByRole('link', { name: 'Vehículos' }))
      .toHaveAttribute('href', '/vehiculos');
  });

  it('valida la sesión con el servidor y renueva un token próximo a vencer', async () => {
    storage.set('token', 'current-token');
    storage.set(TOKEN_EXPIRY_STORAGE_KEY, String(Date.now() + 30_000));
    const fetchMock = vi.fn().mockImplementation(async (url) => {
      if (String(url).endsWith('/api/auth/me')) {
        return { ok: true, json: async () => ({ email: 'admin@example.com', role: 'ADMIN' }) };
      }
      if (String(url).endsWith('/api/auth/refresh')) {
        return {
          ok: true,
          json: async () => ({
            accessToken: 'renewed-token',
            expiresIn: 3600,
            email: 'admin@example.com',
            role: 'ADMIN'
          })
        };
      }
      return { ok: true, json: async () => [] };
    });
    vi.stubGlobal('fetch', fetchMock);

    render(<App />);

    expect(await screen.findByText('👑 Admin')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/api\/auth\/me$/),
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: 'Bearer current-token' })
      })
    );
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/api\/auth\/refresh$/),
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({ Authorization: 'Bearer current-token' })
      })
    );
    expect(storage.get('token')).toBe('renewed-token');
    expect(Number(storage.get(TOKEN_EXPIRY_STORAGE_KEY))).toBeGreaterThan(Date.now());
  });

  it('clears a saved session when the server rejects its token', async () => {
    storage.set('token', 'invalid-token');
    const fetchMock = vi.fn().mockImplementation(async (url) => {
      if (String(url).endsWith('/api/auth/me')) {
        return { ok: false, status: 401, json: async () => ({}) };
      }
      return { ok: true, json: async () => [] };
    });
    vi.stubGlobal('fetch', fetchMock);

    render(<App />);

    expect(await screen.findByText('Ingresar')).toBeInTheDocument();
    expect(storage.has('token')).toBe(false);
    expect(storage.has(TOKEN_EXPIRY_STORAGE_KEY)).toBe(false);
    expect(fetchMock).not.toHaveBeenCalledWith(
      expect.stringMatching(/\/api\/auth\/refresh$/),
      expect.anything()
    );
  });
});
