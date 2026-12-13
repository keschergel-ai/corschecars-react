import { useState, useEffect, useCallback } from 'react';
import { BrowserRouter as Router, Link, Routes, Route } from 'react-router-dom';
import {
  clearAuthSession,
  getStoredAccessToken,
  getStoredTokenExpiresAt,
  persistAuthResponse,
  toSessionUser
} from './api';
import {
  getCurrentUser,
  logout as logoutAuth,
  refreshToken
} from './services/authService';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Vehiculos from './pages/Vehiculos';
import Ofertas from './pages/Ofertas';
import Contacto from './pages/Contacto';
import Nosotros from './pages/Nosotros';
import Noticias from './pages/Noticias';
import Login from './pages/Login';
import Registro from './pages/Registro';
import Carrito from './pages/Carrito';
import Checkout from './pages/Checkout';
import Admin from './pages/Admin';

const TOKEN_REFRESH_THRESHOLD_MS = 5 * 60 * 1000;

export default function App() {
  const [carrito, setCarrito] = useState(() => {
    const guardado = localStorage.getItem('corschecars_carrito');
    return guardado ? JSON.parse(guardado) : [];
  });

  const [usuario, setUsuario] = useState(null);
  const [authLoading, setAuthLoading] = useState(() => Boolean(getStoredAccessToken()));

  useEffect(() => {
    localStorage.setItem('corschecars_carrito', JSON.stringify(carrito));
  }, [carrito]);

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    const restoreSession = async () => {
      const token = getStoredAccessToken();
      if (!token) {
        setAuthLoading(false);
        return;
      }

      try {
        const profile = await getCurrentUser({ signal: controller.signal });
        const expiresAt = getStoredTokenExpiresAt();
        if (!expiresAt || expiresAt - Date.now() <= TOKEN_REFRESH_THRESHOLD_MS) {
          const refreshedAuth = await refreshToken({ signal: controller.signal });
          persistAuthResponse(refreshedAuth);
        }

        if (!cancelled) {
          setUsuario(toSessionUser(profile));
        }
      } catch {
        if (!cancelled) {
          clearAuthSession();
          setUsuario(null);
        }
      } finally {
        if (!cancelled) {
          setAuthLoading(false);
        }
      }
    };

    restoreSession();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, []);

  const handleLogout = useCallback(() => {
    logoutAuth();
    setUsuario(null);
  }, []);

  useEffect(() => {
    if (!usuario) {
      return undefined;
    }

    const expiresAt = getStoredTokenExpiresAt();
    if (!expiresAt) {
      handleLogout();
      return undefined;
    }

    const timeout = window.setTimeout(async () => {
      const token = getStoredAccessToken();
      if (!token) {
        handleLogout();
        return;
      }

      try {
        const auth = await refreshToken();
        persistAuthResponse(auth);
        setUsuario(toSessionUser(auth));
      } catch {
        handleLogout();
      }
    }, Math.max(expiresAt - Date.now() - TOKEN_REFRESH_THRESHOLD_MS, 0));

    return () => window.clearTimeout(timeout);
  }, [usuario, handleLogout]);

  const agregarAlCarrito = (vehiculo) => {
    setCarrito(prev => [...prev, vehiculo]);
  };

  const vaciarCarrito = () => {
    setCarrito([]);
  };

  const handleLogin = (auth) => {
    persistAuthResponse(auth);
    setUsuario(toSessionUser(auth));
  };

  return (
    <Router>
      <Navbar 
        cantidadCarrito={carrito.length} 
        usuario={usuario} 
        onLogout={handleLogout} 
      />
      <Routes>
        <Route path="/" element={<Home onAgregarCarrito={agregarAlCarrito} />} />
        <Route path="/vehiculos" element={<Vehiculos onAgregarCarrito={agregarAlCarrito} />} />
        <Route path="/ofertas" element={<Ofertas onAgregarCarrito={agregarAlCarrito} />} />
        <Route path="/noticias" element={<Noticias />} />
        <Route path="/nosotros" element={<Nosotros />} />
        <Route path="/contacto" element={<Contacto />} />
        <Route path="/login" element={<Login onLogin={handleLogin} />} />
        <Route path="/registro" element={<Registro onRegister={handleLogin} />} />
        <Route path="/carrito" element={<Carrito carrito={carrito} setCarrito={setCarrito} onVaciarCarrito={vaciarCarrito} />} />
        <Route path="/checkout" element={<Checkout carrito={carrito} usuario={usuario} onVaciarCarrito={vaciarCarrito} />} />
        <Route
          path="/admin"
          element={(
            <ProtectedRoute user={usuario} loading={authLoading} requiredRole="admin">
              <Admin usuario={usuario} onLogout={handleLogout} />
            </ProtectedRoute>
          )}
        />
      </Routes>
      <footer className="site-footer">
        <div className="site-footer__content">
          <section aria-labelledby="footer-contacto">
            <h2 id="footer-contacto">Contacto</h2>
            <address>
              <p><a href="mailto:contacto@corschecars.cl">contacto@corschecars.cl</a></p>
              <p><a href="tel:+56223456789">+56 2 2345 6789</a></p>
              <p>Av. Apoquindo 4500, Las Condes, Santiago, Chile</p>
            </address>
            <p className="site-footer__hours">
              <strong>Horario:</strong> Lunes a Viernes de 09:00 a 19:00 hrs | Sábados de 10:00 a 14:00 hrs
            </p>
          </section>
          <nav className="site-footer__nav" aria-labelledby="footer-navegacion">
            <h2 id="footer-navegacion">Navegación rápida</h2>
            <ul>
              <li><Link to="/">Inicio</Link></li>
              <li><Link to="/vehiculos">Vehículos</Link></li>
              <li><Link to="/ofertas">Ofertas</Link></li>
              <li><Link to="/noticias">Noticias</Link></li>
              <li><Link to="/nosotros">Nosotros</Link></li>
              <li><Link to="/contacto">Contacto</Link></li>
            </ul>
          </nav>
        </div>
        <p className="site-footer__copyright">
          <small>© {new Date().getFullYear()} CorscheCars (CRSC). Todos los derechos reservados.</small>
        </p>
      </footer>
    </Router>
  );
}
