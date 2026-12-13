import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { isValidEmail } from '../utils/formValidation';
import { login } from '../services/authService';

export default function Login({ onLogin }) {
  const [correo, setCorreo] = useState('');
  const [clave, setClave] = useState('');
  const [errores, setErrores] = useState({});
  const [cargando, setCargando] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nuevosErrores = {};
    if (!correo.trim()) {
      nuevosErrores.correo = 'El correo electrónico es obligatorio.';
    } else if (!isValidEmail(correo)) {
      nuevosErrores.correo = 'Ingresa un correo electrónico válido.';
    }
    if (!clave.trim()) {
      nuevosErrores.clave = 'La contraseña es obligatoria.';
    }

    setErrores(nuevosErrores);
    if (Object.keys(nuevosErrores).length > 0) {
      return;
    }

    setCargando(true);
    try {
      const auth = await login({ email: correo.trim(), password: clave });
      if (!auth.accessToken || !auth.email || !auth.role) {
        throw new Error('El servidor devolvió una respuesta de autenticación incompleta.');
      }

      onLogin(auth);
      navigate(auth.role.toLowerCase() === 'admin' ? '/admin' : '/');
    } catch (requestError) {
      setErrores({ formulario: requestError.message || 'No fue posible iniciar sesión.' });
    } finally {
      setCargando(false);
    }
  };

  return (
    <main className="container" style={{ maxWidth: '480px', marginTop: '3rem' }}>
      <div className="card-box">
        <h2 style={{ textAlign: 'center', marginBottom: '0.5rem', color: '#1C488C' }}>Iniciar Sesión</h2>
        <p style={{ textAlign: 'center', fontSize: '0.85rem', color: '#6c757d', marginBottom: '1.5rem' }}>
          Accede a tu cuenta de usuario o administra la plataforma.
        </p>

        {errores.formulario && (
          <div style={{ background: '#f8d7da', color: '#842029', padding: '0.75rem', borderRadius: '4px', marginBottom: '1rem', fontSize: '0.9rem' }}>
            {errores.formulario}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="login-correo">Correo Electrónico*</label>
            <input 
              id="login-correo"
              type="email" 
              placeholder="admin@corschecars.cl" 
              autoComplete="email"
              required
              aria-invalid={Boolean(errores.correo)}
              aria-describedby={errores.correo ? 'login-correo-error' : undefined}
              value={correo}
              onChange={(e) => {
                setCorreo(e.target.value);
                setErrores((actuales) => ({ ...actuales, correo: undefined, formulario: undefined }));
              }}
            />
            {errores.correo && <p id="login-correo-error" className="msg-error">{errores.correo}</p>}
          </div>

          <div className="form-group" style={{ marginBottom: '1.5rem' }}>
            <label htmlFor="login-clave">Contraseña*</label>
            <input 
              id="login-clave"
              type="password" 
              placeholder="••••••••" 
              autoComplete="current-password"
              required
              aria-invalid={Boolean(errores.clave)}
              aria-describedby={errores.clave ? 'login-clave-error' : undefined}
              value={clave}
              onChange={(e) => {
                setClave(e.target.value);
                setErrores((actuales) => ({ ...actuales, clave: undefined, formulario: undefined }));
              }}
            />
            {errores.clave && <p id="login-clave-error" className="msg-error">{errores.clave}</p>}
          </div>

          <button type="submit" className="btn-rojo" style={{ width: '100%', padding: '0.8rem' }} disabled={cargando}>
            {cargando ? 'INGRESANDO...' : 'INGRESAR A LA PLATAFORMA'}
          </button>
        </form>
        <p style={{ textAlign: 'center', margin: '1rem 0 0' }}>
          ¿No tienes cuenta? <Link to="/registro">Regístrate</Link>
        </p>
      </div>
    </main>
  );
}