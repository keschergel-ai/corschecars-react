import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiFetch } from './apiClient';

describe('apiFetch', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('adds JSON and bearer headers and returns parsed JSON', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      headers: { get: () => 'application/json' },
      json: async () => ({ id: 7 })
    });
    vi.stubGlobal('localStorage', {
      getItem: vi.fn().mockReturnValue('session-token')
    });
    vi.stubGlobal('fetch', fetchMock);

    await expect(apiFetch('/api/test')).resolves.toEqual({ id: 7 });

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/api\/test$/),
      expect.objectContaining({
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer session-token'
        }
      })
    );
  });

  it('throws field validation messages from HTTP error responses', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 400,
      headers: { get: () => 'application/problem+json' },
      json: async () => ({
        detail: 'Revisa los campos enviados en la solicitud.',
        errors: { email: 'debe ser una dirección de correo electrónico válida' }
      })
    });
    vi.stubGlobal('localStorage', { getItem: vi.fn().mockReturnValue(null) });
    vi.stubGlobal('fetch', fetchMock);

    await expect(apiFetch('/api/test')).rejects.toThrow(
      'email: debe ser una dirección de correo electrónico válida'
    );
  });

  it('returns null for successful no-content responses', async () => {
    vi.stubGlobal('localStorage', { getItem: vi.fn().mockReturnValue(null) });
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      status: 204,
      headers: { get: () => '' }
    }));

    await expect(apiFetch('/api/test', { method: 'DELETE' })).resolves.toBeNull();
  });
});
