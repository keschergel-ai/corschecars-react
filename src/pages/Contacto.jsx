import { useState } from 'react';
import { API_BASE_URL, getApiErrorMessage } from '../api';

export default function Contacto() {
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [errores, setErrores] = useState({});
  const [exito, setExito] = useState(false);
  const [cargando, setCargando] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    let err = {};
    if (!nombre.trim()) err.nombre = 'El nombre es obligatorio';
    if (!correo.trim() || !correo.includes('@')) err.correo = 'Ingrese un correo electrónico válido';
    if (!mensaje.trim()) err.mensaje = 'El mensaje no puede estar vacío';

    setErrores(err);
    if (Object.keys(err).length === 0) {
      setCargando(true);
      setExito(false);
      try {
        const response = await fetch(`${API_BASE_URL}/api/contactos`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ nombre: nombre.trim(), email: correo.trim(), mensaje: mensaje.trim() })
        });

        if (!response.ok) {
          throw new Error(await getApiErrorMessage(response));
        }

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

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Nombre Completo:</label>
            <input 
              type="text" 
              className={errores.nombre ? 'error' : ''}
              placeholder="Tu nombre completo"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
            />
            {errores.nombre && <p className="msg-error">{errores.nombre}</p>}
          </div>

          <div className="form-group">
            <label>Correo Electrónico:</label>
            <input 
              type="email" 
              className={errores.correo ? 'error' : ''}
              placeholder="correo@ejemplo.com"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
            />
            {errores.correo && <p className="msg-error">{errores.correo}</p>}
          </div>

          <div className="form-group">
            <label>Mensaje:</label>
            <textarea 
              rows="4"
              className={errores.mensaje ? 'error' : ''}
              placeholder="Escribe tu consulta o requerimiento..."
              value={mensaje}
              onChange={(e) => setMensaje(e.target.value)}
            ></textarea>
            {errores.mensaje && <p className="msg-error">{errores.mensaje}</p>}
          </div>

          <button type="submit" className="btn-rojo" style={{ width: '100%' }} disabled={cargando}>
            {cargando ? 'ENVIANDO...' : 'ENVIAR MENSAJE'}
          </button>
        </form>
      </div>
    </main>
  );
}
