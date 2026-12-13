import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import Admin from './Admin';
import Checkout from './Checkout';
import Contacto from './Contacto';
import Login from './Login';

const fetchMock = vi.fn();

describe('validación de formularios', () => {
  beforeEach(() => {
    fetchMock.mockReset();
    fetchMock.mockResolvedValue({ ok: true, json: async () => [] });
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('bloquea el formulario de contacto vacío y expone etiquetas asociadas', () => {
    render(<Contacto />);

    expect(screen.getByLabelText('Nombre Completo:')).toHaveAttribute('id', 'contacto-nombre');
    fireEvent.submit(screen.getByRole('button', { name: 'ENVIAR MENSAJE' }).closest('form'));

    expect(screen.getByText('El nombre es obligatorio.')).toBeInTheDocument();
    expect(screen.getByText('Ingresa un correo electrónico válido.')).toBeInTheDocument();
    expect(screen.getByText('El mensaje no puede estar vacío.')).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('valida correo y contraseña de inicio de sesión antes de enviar', () => {
    render(
      <MemoryRouter>
        <Login onLogin={vi.fn()} />
      </MemoryRouter>
    );

    fireEvent.submit(screen.getByRole('button', { name: 'INGRESAR A LA PLATAFORMA' }).closest('form'));

    expect(screen.getByText('El correo electrónico es obligatorio.')).toBeInTheDocument();
    expect(screen.getByText('La contraseña es obligatoria.')).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('deja vacío el checkout de invitado y bloquea el pago hasta completar los campos', () => {
    render(
      <MemoryRouter>
        <Checkout
          carrito={[{ id: 1, nombre: 'Auto', precio: 1000 }]}
          onVaciarCarrito={vi.fn()}
        />
      </MemoryRouter>
    );

    expect(screen.getByLabelText('Nombre*')).toHaveValue('');
    expect(screen.getByLabelText('Calle*')).toHaveValue('');
    fireEvent.submit(screen.getByRole('button', { name: /Pagar ahora/ }).closest('form'));

    expect(screen.getByText('El nombre es obligatorio.')).toBeInTheDocument();
    expect(screen.getByText('Ingresa un correo electrónico válido.')).toBeInTheDocument();
    expect(screen.getByText('Ingresa un teléfono válido.')).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('rechaza precios no positivos en el formulario de vehículos', async () => {
    render(
      <MemoryRouter>
        <Admin usuario={{ rol: 'admin' }} onLogout={vi.fn()} />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: '📦 Productos (CRUD)' }));
    await screen.findByText(/Agregar Vehículo \(CREATE\)/);
    fireEvent.submit(screen.getByRole('button', { name: /\+ GUARDAR EN BASE DE DATOS/ }).closest('form'));

    expect(screen.getByText('El nombre del vehículo es obligatorio.')).toBeInTheDocument();
    expect(screen.getByText('El precio debe ser un número mayor que cero.')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls.some(([, options]) => options?.method === 'POST')).toBe(false);
  });
});
