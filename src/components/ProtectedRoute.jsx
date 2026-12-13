import { Navigate } from 'react-router-dom';

export default function ProtectedRoute({ user, loading = false, requiredRole, children }) {
  if (loading) {
    return (
      <main className="container" role="status" aria-live="polite">
        Verificando sesión...
      </main>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const userRole = String(user.rol || user.role || '').toLowerCase();
  if (requiredRole && userRole !== requiredRole.toLowerCase()) {
    return <Navigate to="/" replace />;
  }

  return children;
}
