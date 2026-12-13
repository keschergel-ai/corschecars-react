import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import ProtectedRoute from './ProtectedRoute';

describe('ProtectedRoute', () => {
  it('redirects unauthenticated users to login', () => {
    render(
      <MemoryRouter initialEntries={['/admin']}>
        <Routes>
          <Route path="/login" element={<p>Inicio de sesión</p>} />
          <Route
            path="/admin"
            element={<ProtectedRoute user={null} requiredRole="admin"><p>Panel</p></ProtectedRoute>}
          />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText('Inicio de sesión')).toBeInTheDocument();
  });

  it('redirects authenticated users without the required role to home', () => {
    render(
      <MemoryRouter initialEntries={['/admin']}>
        <Routes>
          <Route path="/" element={<p>Inicio</p>} />
          <Route
            path="/admin"
            element={<ProtectedRoute user={{ rol: 'user' }} requiredRole="admin"><p>Panel</p></ProtectedRoute>}
          />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText('Inicio')).toBeInTheDocument();
  });

  it('renders the route for a user with the required role', () => {
    render(
      <MemoryRouter initialEntries={['/admin']}>
        <Routes>
          <Route
            path="/admin"
            element={<ProtectedRoute user={{ rol: 'admin' }} requiredRole="admin"><p>Panel</p></ProtectedRoute>}
          />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText('Panel')).toBeInTheDocument();
  });
});
