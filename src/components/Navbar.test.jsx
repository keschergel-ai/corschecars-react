import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import Navbar from './Navbar';

describe('menú responsivo', () => {
  it('abre el colapso móvil y lo cierra al navegar', () => {
    render(
      <MemoryRouter>
        <Navbar cantidadCarrito={2} usuario={{ nombre: 'Admin', rol: 'admin' }} onLogout={vi.fn()} />
      </MemoryRouter>
    );

    const botonMenu = screen.getByRole('button', { name: 'Abrir menú de navegación' });
    expect(botonMenu).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(botonMenu);
    expect(screen.getByRole('button', { name: 'Cerrar menú de navegación' }))
      .toHaveAttribute('aria-expanded', 'true');

    fireEvent.click(screen.getByRole('link', { name: 'Vehiculos' }));
    expect(screen.getByRole('button', { name: 'Abrir menú de navegación' }))
      .toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByRole('link', { name: 'Carrito (2)' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '⚙️ PANEL ADMIN' })).toBeInTheDocument();
  });
});
