import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Registro from './Registro';

describe('Registro', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('registers a customer and passes the returned session to the app', async () => {
    const onRegister = vi.fn();
    const auth = {
      accessToken: 'customer-token',
      expiresIn: 3600,
      email: 'cliente@example.com',
      role: 'USER'
    };
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => auth
    });
    vi.stubGlobal('fetch', fetchMock);

    render(
      <MemoryRouter initialEntries={['/registro']}>
        <Routes>
          <Route path="/registro" element={<Registro onRegister={onRegister} />} />
          <Route path="/" element={<p>Registro completado</p>} />
        </Routes>
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText('Correo electrónico*'), {
      target: { value: 'cliente@example.com' }
    });
    fireEvent.change(screen.getByLabelText('Contraseña*'), {
      target: { value: 'SecurePass123' }
    });
    fireEvent.change(screen.getByLabelText('Confirmar contraseña*'), {
      target: { value: 'SecurePass123' }
    });
    fireEvent.click(screen.getByRole('button', { name: 'CREAR CUENTA' }));

    await waitFor(() => expect(onRegister).toHaveBeenCalledWith(auth));
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/api\/auth\/register$/),
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ email: 'cliente@example.com', password: 'SecurePass123' })
      })
    );
    expect(await screen.findByText('Registro completado')).toBeInTheDocument();
  });

  it('blocks invalid registration before making a request', () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    render(
      <MemoryRouter>
        <Registro onRegister={vi.fn()} />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: 'CREAR CUENTA' }));

    expect(screen.getByText('El correo electrónico es obligatorio.')).toBeInTheDocument();
    expect(screen.getByText('La contraseña es obligatoria.')).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
