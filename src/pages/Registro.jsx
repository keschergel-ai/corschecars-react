import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { isValidEmail } from '../utils/formValidation';
import { register } from '../services/authService';

export default function Registro({ onRegister }) {
  const [correo, setCorreo] = useState('');
  const [clave, setClave] = useState('');
  const [confirmacion, setConfirmacion] = useState('');
  const [errores, setErrores] = useState({});
  const [cargando, setCargando] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nuevosErrores = {};
    if (!correo.trim()) {
      nuevosErrores.correo = 'El correo electrónico es obligatorio.';
    } else if (!isValidEmail(correo)) {
      nuevosErrores.correo = 'Ingresa un correo electrónico válido.';
    }

    const passwordBytes = new TextEncoder().encode(clave).length;
    if (!clave) {
      nuevosErrores.clave = 'La contraseña es obligatoria.';
    } else if (clave.length < 8) {
      nuevosErrores.clave = 'La contraseña debe tener al menos 8 caracteres.';
    } else if (passwordBytes > 72) {
      nuevosErrores.clave = 'La contraseña no puede superar 72 bytes.';
    }

    if (!confirmacion) {
      nuevosErrores.confirmacion = 'Confirma tu contraseña.';
    } else if (clave !== confirmacion) {
      nuevosErrores.confirmacion = 'Las contraseñas no coinciden.';
    }

    setErrores(nuevosErrores);
    if (Object.keys(nuevosErrores).length > 0) {
      return;
    }

    setCargando(true);
    try {
      const auth = await register({ email: correo.trim(), password: clave });
      if (!auth.accessToken || !auth.email || !auth.role || !auth.expiresIn) {
        throw new Error('El servidor devolvió una respuesta de registro incompleta.');
      }

      onRegister(auth);
      navigate('/');
    } catch (requestError) {
      setErrores({ formulario: requestError.message || 'No fue posible crear la cuenta.' });
    } finally {
      setCargando(false);
    }
  };

  return (
    <main className="container" style={{ maxWidth: '480px', marginTop: '3rem' }}>
      <div className="card-box">
        <h2 style={{ textAlign: 'center', marginBottom: '0.5rem', color: '#1C488C' }}>Crear cuenta</h2>
        <p style={{ textAlign: 'center', fontSize: '0.9rem', color: '#6c757d', marginBottom: '1.5rem' }}>
          Regístrate como cliente para comenzar.
        </p>

        {errores.formulario && (
          <div role="alert" style={{ background: '#f8d7da', color: '#842029', padding: '0.75rem', borderRadius: '4px', marginBottom: '1rem', fontSize: '0.9rem' }}>
            {errores.formulario}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="registro-correo">Correo electrónico*</label>
            <input
              id="registro-correo"
              type="email"
              autoComplete="email"
              required
              value={correo}
              aria-invalid={Boolean(errores.correo)}
              aria-describedby={errores.correo ? 'registro-correo-error' : undefined}
              onChange={(event) => {
                setCorreo(event.target.value);
                setErrores((actuales) => ({ ...actuales, correo: undefined, formulario: undefined }));
              }}
            />
            {errores.correo && <p id="registro-correo-error" className="msg-error">{errores.correo}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="registro-clave">Contraseña*</label>
            <input
              id="registro-clave"
              type="password"
              autoComplete="new-password"
              required
              value={clave}
              aria-invalid={Boolean(errores.clave)}
              aria-describedby={errores.clave ? 'registro-clave-error' : undefined}
              onChange={(event) => {
                setClave(event.target.value);
                setErrores((actuales) => ({ ...actuales, clave: undefined, confirmacion: undefined, formulario: undefined }));
              }}
            />
            {errores.clave && <p id="registro-clave-error" className="msg-error">{errores.clave}</p>}
          </div>

          <div className="form-group" style={{ marginBottom: '1.5rem' }}>
            <label htmlFor="registro-confirmacion">Confirmar contraseña*</label>
            <input
              id="registro-confirmacion"
              type="password"
              autoComplete="new-password"
              required
              value={confirmacion}
              aria-invalid={Boolean(errores.confirmacion)}
              aria-describedby={errores.confirmacion ? 'registro-confirmacion-error' : undefined}
              onChange={(event) => {
                setConfirmacion(event.target.value);
                setErrores((actuales) => ({ ...actuales, confirmacion: undefined, formulario: undefined }));
              }}
            />
            {errores.confirmacion && <p id="registro-confirmacion-error" className="msg-error">{errores.confirmacion}</p>}
          </div>

          <button type="submit" className="btn-rojo" style={{ width: '100%', padding: '0.8rem' }} disabled={cargando}>
            {cargando ? 'CREANDO CUENTA...' : 'CREAR CUENTA'}
          </button>
        </form>

        <p style={{ textAlign: 'center', margin: '1rem 0 0' }}>
          ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
        </p>
      </div>
    </main>
  );
}
