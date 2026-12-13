import { useState } from 'react';
import { isValidEmail } from '../utils/formValidation';
import { enviarContacto } from '../services/contactoService';

export default function Contacto() {
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [errores, setErrores] = useState({});
  const [exito, setExito] = useState(false);
  const [cargando, setCargando] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const err = {};
    if (!nombre.trim()) err.nombre = 'El nombre es obligatorio.';
    if (!isValidEmail(correo)) err.correo = 'Ingresa un correo electrónico válido.';
    if (!mensaje.trim()) err.mensaje = 'El mensaje no puede estar vacío.';

    setErrores(err);
    if (Object.keys(err).length === 0) {
      setCargando(true);
      setExito(false);
      try {
        await enviarContacto({
          nombre: nombre.trim(),
          email: correo.trim(),
          mensaje: mensaje.trim()
        });

        setExito(true);
        setNombre('');
        setCorreo('');
        setMensaje('');
      } catch (requestError) {
        setErrores({ formulario: requestError.message || 'No fue posible enviar el mensaje.' });
      } finally {
        setCargando(false);
      }
    }
  };

  return (
    <main className="container">
      <div className="card-box" style={{ maxWidth: '600px', margin: '0 auto' }}>
        <h2>Contáctanos</h2>
        
        {exito && (
          <div style={{ background: '#d4edda', color: '#155724', padding: '1rem', borderRadius: '4px', marginBottom: '1.2rem', fontWeight: 'bold' }}>
            ✓ ¡Mensaje enviado con éxito! Nos pondremos en contacto a la brevedad.
          </div>
        )}
        {errores.formulario && (
          <div role="alert" style={{ background: '#f8d7da', color: '#842029', padding: '1rem', borderRadius: '4px', marginBottom: '1.2rem' }}>
            {errores.formulario}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="contacto-nombre">Nombre Completo:</label>
            <input 
              id="contacto-nombre"
              type="text" 
              className={errores.nombre ? 'error' : ''}
              placeholder="Tu nombre completo"
              autoComplete="name"
              required
              aria-invalid={Boolean(errores.nombre)}
              aria-describedby={errores.nombre ? 'contacto-nombre-error' : undefined}
              value={nombre}
              onChange={(e) => {
                setNombre(e.target.value);
                setErrores((actuales) => ({ ...actuales, nombre: undefined }));
              }}
            />
            {errores.nombre && <p id="contacto-nombre-error" className="msg-error">{errores.nombre}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="contacto-correo">Correo Electrónico:</label>
            <input 
              id="contacto-correo"
              type="email" 
              className={errores.correo ? 'error' : ''}
              placeholder="correo@ejemplo.com"
              autoComplete="email"
              required
              aria-invalid={Boolean(errores.correo)}
              aria-describedby={errores.correo ? 'contacto-correo-error' : undefined}
              value={correo}
              onChange={(e) => {
                setCorreo(e.target.value);
                setErrores((actuales) => ({ ...actuales, correo: undefined }));
              }}
            />
            {errores.correo && <p id="contacto-correo-error" className="msg-error">{errores.correo}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="contacto-mensaje">Mensaje:</label>
            <textarea 
              id="contacto-mensaje"
              rows="4"
              className={errores.mensaje ? 'error' : ''}
              placeholder="Escribe tu consulta o requerimiento..."
              required
              aria-invalid={Boolean(errores.mensaje)}
              aria-describedby={errores.mensaje ? 'contacto-mensaje-error' : undefined}
              value={mensaje}
              onChange={(e) => {
                setMensaje(e.target.value);
                setErrores((actuales) => ({ ...actuales, mensaje: undefined }));
              }}
            ></textarea>
            {errores.mensaje && <p id="contacto-mensaje-error" className="msg-error">{errores.mensaje}</p>}
          </div>

          <button type="submit" className="btn-rojo" style={{ width: '100%' }} disabled={cargando}>
            {cargando ? 'ENVIANDO...' : 'ENVIAR MENSAJE'}
          </button>
        </form>
      </div>
    </main>
  );
}
