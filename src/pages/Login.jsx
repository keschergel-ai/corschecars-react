import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL, getApiErrorMessage } from '../api';

export default function Login({ onLogin }) {
  const [correo, setCorreo] = useState('');
  const [clave, setClave] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (correo.trim() === '' || clave.trim() === '') {
      setError('Por favor ingresa tu correo y contraseña.');
      return;
    }

    setCargando(true);
    setError('');
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: correo.trim(), password: clave })
      });

      if (!response.ok) {
        throw new Error(await getApiErrorMessage(response));
      }

      const auth = await response.json();
      if (!auth.accessToken || !auth.email || !auth.role) {
        throw new Error('El servidor devolvió una respuesta de autenticación incompleta.');
      }

      localStorage.setItem('token', auth.accessToken);
      onLogin({
        nombre: auth.email.split('@')[0],
        correo: auth.email,
        rol: auth.role.toLowerCase()
      });
      navigate('/admin');
    } catch (requestError) {
      setError(requestError.message || 'No fue posible iniciar sesión.');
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

        {error && (
          <div style={{ background: '#f8d7da', color: '#842029', padding: '0.75rem', borderRadius: '4px', marginBottom: '1rem', fontSize: '0.9rem' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Correo Electrónico*</label>
            <input 
              type="email" 
              placeholder="admin@corschecars.cl" 
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
            />
          </div>

          <div className="form-group" style={{ marginBottom: '1.5rem' }}>
            <label>Contraseña*</label>
            <input 
              type="password" 
              placeholder="••••••••" 
              value={clave}
              onChange={(e) => setClave(e.target.value)}
            />
          </div>

          <button type="submit" className="btn-rojo" style={{ width: '100%', padding: '0.8rem' }} disabled={cargando}>
            {cargando ? 'INGRESANDO...' : 'INGRESAR A LA PLATAFORMA'}
          </button>
        </form>
      </div>
    </main>
  );
}