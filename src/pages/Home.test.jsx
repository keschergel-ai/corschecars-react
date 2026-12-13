import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import Home from './Home';

const vehiculos = [
  {
    id: 1,
    nombre: 'Toyota Corolla 2023',
    categoria: 'Seminuevos',
    precio: 15990000,
    imagen: 'https://example.com/toyota.jpg'
  },
  {
    id: 2,
    nombre: 'Ford Mustang 2021',
    categoria: 'Deportivos',
    precio: 25990000,
    imagen: 'https://example.com/ford.jpg'
  }
];

describe('buscador de inicio', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => vehiculos
    }));
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('filtra por modelo, año y categoría mientras se escribe', async () => {
    render(
      <MemoryRouter>
        <Home onAgregarCarrito={vi.fn()} />
      </MemoryRouter>
    );

    await screen.findByText('Toyota Corolla 2023');
    const buscador = screen.getByRole('combobox', {
      name: 'Buscar por marca, modelo, año o categoría'
    });

    fireEvent.change(buscador, { target: { value: 'mustang 2021' } });
    expect(screen.getByText('Ford Mustang 2021')).toBeInTheDocument();
    expect(screen.queryByText('Toyota Corolla 2023')).not.toBeInTheDocument();

    fireEvent.change(buscador, { target: { value: 'Seminuevos' } });
    expect(screen.getByText('Toyota Corolla 2023')).toBeInTheDocument();
    expect(screen.queryByText('Ford Mustang 2021')).not.toBeInTheDocument();
  });

  it('muestra un mensaje cuando no hay coincidencias', async () => {
    render(
      <MemoryRouter>
        <Home onAgregarCarrito={vi.fn()} />
      </MemoryRouter>
    );

    await screen.findByText('Toyota Corolla 2023');
    fireEvent.change(screen.getByRole('combobox', {
      name: 'Buscar por marca, modelo, año o categoría'
    }), {
      target: { value: 'marca inexistente' }
    });

    expect(screen.getByRole('status')).toHaveTextContent(
      'No hay vehículos que coincidan con tu búsqueda.'
    );
  });
});
