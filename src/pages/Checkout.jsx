import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { isValidEmail, isValidPhone } from '../utils/formValidation';

export default function Checkout({ carrito = [], usuario, onVaciarCarrito }) {
  const navigate = useNavigate();
  const [estadoPago, setEstadoPago] = useState('formulario'); // 'formulario' | 'exito' | 'error'
  const [nroOrden, setNroOrden] = useState('');
  const [errores, setErrores] = useState({});

  const [formData, setFormData] = useState({
    nombre: '',
    apellidos: '',
    correo: '',
    telefono: '',
    calle: '',
    depto: '',
    region: '',
    comuna: '',
    indicaciones: ''
  });

  useEffect(() => {
    if (usuario) {
      setFormData(prev => ({
        ...prev,
        nombre: usuario.nombre || '',
        correo: usuario.correo || ''
      }));
    } else {
      setFormData((prev) => ({ ...prev, nombre: '', correo: '' }));
    }
  }, [usuario]);

  const actualizarCampo = (campo, valor) => {
    setFormData((actual) => ({ ...actual, [campo]: valor }));
    setErrores((actuales) => ({ ...actuales, [campo]: undefined }));
  };

  const total = carrito.reduce((acc, item) => acc + (item.precio * (item.cantidad || 1)), 0);

  const handlePagarExito = (e) => {
    e.preventDefault();
    const nuevosErrores = {};
    if (!formData.nombre.trim()) nuevosErrores.nombre = 'El nombre es obligatorio.';
    if (!formData.apellidos.trim()) nuevosErrores.apellidos = 'Los apellidos son obligatorios.';
    if (!isValidEmail(formData.correo)) nuevosErrores.correo = 'Ingresa un correo electrónico válido.';
    if (!isValidPhone(formData.telefono)) nuevosErrores.telefono = 'Ingresa un teléfono válido.';
    if (!formData.calle.trim()) nuevosErrores.calle = 'La dirección es obligatoria.';
    if (!formData.region) nuevosErrores.region = 'Selecciona una región.';
    if (!formData.comuna) nuevosErrores.comuna = 'Selecciona una comuna.';
    setErrores(nuevosErrores);
    if (Object.keys(nuevosErrores).length > 0) return;

    const ordenGen = 'ORDER' + Math.floor(10000000 + Math.random() * 90000000);
    setNroOrden(ordenGen);
    setEstadoPago('exito');
    onVaciarCarrito();
  };

  const handlePagarFallo = () => {
    const ordenGen = 'ORDER' + Math.floor(10000000 + Math.random() * 90000000);
    setNroOrden(ordenGen);
    setEstadoPago('error');
  };

  const handleImprimirBoleta = () => {
    window.print();
  };

  if (carrito.length === 0 && estadoPago === 'formulario') {
    return (
      <main className="container" style={{ marginTop: '3rem', textAlign: 'center' }}>
        <div className="card-box">
          <h2>No hay productos para procesar el pago</h2>
          <button onClick={() => navigate('/vehiculos')} className="btn-rojo" style={{ marginTop: '1rem' }}>
            VOLVER AL CATALOGO
          </button>
        </div>
      </main>
    );
  }

  // VISTA 1: COMPRA EXITOSA (Figura 7)
  if (estadoPago === 'exito') {
    return (
      <main className="container" style={{ marginTop: '2rem' }}>
        <div className="card-box" style={{ borderLeftColor: '#28a745' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h2 style={{ color: '#28a745', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              ✓ Se ha realizado la compra. nro #{nroOrden}
            </h2>
            <span style={{ fontSize: '0.85rem', color: '#6c757d' }}>Código orden: {nroOrden}</span>
          </div>

          <p style={{ color: '#6c757d', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
            Resumen de la orden procesada exitosamente.
          </p>

          <div style={{ background: '#f8f9fa', padding: '1rem', borderRadius: '4px', marginBottom: '1.5rem' }}>
            <h4>Datos del Cliente y Entrega:</h4>
            <p><strong>Cliente:</strong> {formData.nombre} {formData.apellidos} ({formData.correo})</p>
            <p><strong>Teléfono:</strong> {formData.telefono}</p>
            <p><strong>Dirección:</strong> {formData.calle}, {formData.depto}, {formData.comuna}, {formData.region}</p>
            <p><strong>Indicaciones:</strong> {formData.indicaciones}</p>
          </div>

          <div style={{ textAlign: 'center', background: '#e8f5e9', padding: '1rem', borderRadius: '4px', marginBottom: '1.5rem' }}>
            <h3 style={{ color: '#28a745' }}>Total pagado: ${total.toLocaleString('es-CL')}</h3>
          </div>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <button onClick={handleImprimirBoleta} className="btn-rojo" style={{ background: '#DA291C' }}>
              Imprimir boleta en PDF
            </button>
            <button onClick={() => alert('Boleta enviada al correo registrado.')} className="btn-rojo" style={{ background: '#28a745' }}>
              Enviar boleta por email
            </button>
            <button onClick={() => navigate('/')} style={{ background: '#1C488C', color: '#fff', border: 'none', padding: '0.7rem 1.5rem', borderRadius: '3px', cursor: 'pointer', fontWeight: 'bold' }}>
              Volver al Inicio
            </button>
          </div>
        </div>
      </main>
    );
  }

  // VISTA 2: PAGO FALLIDO (Figura 8)
  if (estadoPago === 'error') {
    return (
      <main className="container" style={{ marginTop: '2rem' }}>
        <div className="card-box" style={{ borderLeftColor: '#DA291C', textAlign: 'center' }}>
          <h2 style={{ color: '#DA291C', marginBottom: '1rem' }}>
            ❌ No se pudo realizar el pago. nro #{nroOrden}
          </h2>
          <p style={{ marginBottom: '1.5rem', color: '#6c757d' }}>
            Ocurrió un inconveniente al procesar la transacción bancaria.
          </p>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <button onClick={() => setEstadoPago('formulario')} className="btn-rojo" style={{ background: '#28a745' }}>
              VOLVER A REALIZAR EL PAGO
            </button>
            <button onClick={() => navigate('/carrito')} style={{ background: '#6c757d', color: '#fff', border: 'none', padding: '0.7rem 1.5rem', borderRadius: '3px', cursor: 'pointer', fontWeight: 'bold' }}>
              Volver al Carrito
            </button>
          </div>
        </div>
      </main>
    );
  }

  // VISTA 3: FORMULARIO CHECKOUT (Figura 6)
  return (
    <main className="container" style={{ marginTop: '2rem' }}>
      <div className="card-box">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h2>Carrito de compra - Checkout</h2>
          <span style={{ background: '#1C488C', color: '#fff', padding: '0.6rem 1.2rem', borderRadius: '3px', fontWeight: 'bold' }}>
            Total a pagar: ${total.toLocaleString('es-CL')}
          </span>
        </div>

        <form onSubmit={handlePagarExito} noValidate>
          <h3 style={{ fontSize: '1.1rem', color: '#1C488C', marginBottom: '1rem' }}>Información del cliente</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
            <div className="form-group">
              <label htmlFor="checkout-nombre">Nombre*</label>
              <input
                id="checkout-nombre"
                type="text"
                autoComplete="given-name"
                placeholder="Tu nombre"
                value={formData.nombre}
                onChange={(e) => actualizarCampo('nombre', e.target.value)}
                className={errores.nombre ? 'error' : ''}
                aria-invalid={Boolean(errores.nombre)}
                aria-describedby={errores.nombre ? 'checkout-nombre-error' : undefined}
                required
              />
              {errores.nombre && <p id="checkout-nombre-error" className="msg-error">{errores.nombre}</p>}
            </div>
            <div className="form-group">
              <label htmlFor="checkout-apellidos">Apellidos*</label>
              <input
                id="checkout-apellidos"
                type="text"
                autoComplete="family-name"
                placeholder="Tus apellidos"
                value={formData.apellidos}
                onChange={(e) => actualizarCampo('apellidos', e.target.value)}
                className={errores.apellidos ? 'error' : ''}
                aria-invalid={Boolean(errores.apellidos)}
                aria-describedby={errores.apellidos ? 'checkout-apellidos-error' : undefined}
                required
              />
              {errores.apellidos && <p id="checkout-apellidos-error" className="msg-error">{errores.apellidos}</p>}
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: '1.5rem' }}>
            <label htmlFor="checkout-correo">Correo*</label>
            <input
              id="checkout-correo"
              type="email"
              autoComplete="email"
              placeholder="nombre@ejemplo.com"
              value={formData.correo}
              onChange={(e) => actualizarCampo('correo', e.target.value)}
              className={errores.correo ? 'error' : ''}
              aria-invalid={Boolean(errores.correo)}
              aria-describedby={errores.correo ? 'checkout-correo-error' : undefined}
              required
            />
            {errores.correo && <p id="checkout-correo-error" className="msg-error">{errores.correo}</p>}
          </div>

          <div className="form-group" style={{ marginBottom: '1.5rem' }}>
            <label htmlFor="checkout-telefono">Teléfono*</label>
            <input
              id="checkout-telefono"
              type="tel"
              autoComplete="tel"
              placeholder="+56 9 1234 5678"
              value={formData.telefono}
              onChange={(e) => actualizarCampo('telefono', e.target.value)}
              className={errores.telefono ? 'error' : ''}
              aria-invalid={Boolean(errores.telefono)}
              aria-describedby={errores.telefono ? 'checkout-telefono-error' : undefined}
              required
            />
            {errores.telefono && <p id="checkout-telefono-error" className="msg-error">{errores.telefono}</p>}
          </div>

          <h3 style={{ fontSize: '1.1rem', color: '#1C488C', marginBottom: '1rem' }}>Dirección de entrega de los productos</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
            <div className="form-group">
              <label htmlFor="checkout-calle">Calle*</label>
              <input
                id="checkout-calle"
                type="text"
                autoComplete="street-address"
                placeholder="Calle y número"
                value={formData.calle}
                onChange={(e) => actualizarCampo('calle', e.target.value)}
                className={errores.calle ? 'error' : ''}
                aria-invalid={Boolean(errores.calle)}
                aria-describedby={errores.calle ? 'checkout-calle-error' : undefined}
                required
              />
              {errores.calle && <p id="checkout-calle-error" className="msg-error">{errores.calle}</p>}
            </div>
            <div className="form-group">
              <label htmlFor="checkout-depto">Departamento (opcional)</label>
              <input
                id="checkout-depto"
                type="text"
                autoComplete="address-line2"
                placeholder="Depto., oficina, etc."
                value={formData.depto}
                onChange={(e) => actualizarCampo('depto', e.target.value)}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
            <div className="form-group">
              <label htmlFor="checkout-region">Región*</label>
              <select
                id="checkout-region"
                className={`buscador-select ${errores.region ? 'error' : ''}`}
                style={{ width: '100%' }}
                autoComplete="address-level1"
                value={formData.region}
                onChange={(e) => actualizarCampo('region', e.target.value)}
                aria-invalid={Boolean(errores.region)}
                aria-describedby={errores.region ? 'checkout-region-error' : undefined}
                required
              >
                <option value="">Selecciona una región</option>
                <option value="Región Metropolitana de Santiago">Región Metropolitana de Santiago</option>
                <option value="Valparaíso">Región de Valparaíso</option>
                <option value="Bío Bío">Región del Bío Bío</option>
              </select>
              {errores.region && <p id="checkout-region-error" className="msg-error">{errores.region}</p>}
            </div>
            <div className="form-group">
              <label htmlFor="checkout-comuna">Comuna*</label>
              <select
                id="checkout-comuna"
                className={`buscador-select ${errores.comuna ? 'error' : ''}`}
                style={{ width: '100%' }}
                autoComplete="address-level2"
                value={formData.comuna}
                onChange={(e) => actualizarCampo('comuna', e.target.value)}
                aria-invalid={Boolean(errores.comuna)}
                aria-describedby={errores.comuna ? 'checkout-comuna-error' : undefined}
                required
              >
                <option value="">Selecciona una comuna</option>
                <option value="Las Condes">Las Condes</option>
                <option value="Cerrillos">Cerrillos</option>
                <option value="Santiago Centro">Santiago Centro</option>
                <option value="Providencia">Providencia</option>
              </select>
              {errores.comuna && <p id="checkout-comuna-error" className="msg-error">{errores.comuna}</p>}
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: '2rem' }}>
            <label htmlFor="checkout-indicaciones">Indicaciones para la entrega (opcional)</label>
            <textarea
              id="checkout-indicaciones"
              rows="3"
              placeholder="Referencias para encontrar la dirección"
              value={formData.indicaciones}
              onChange={(e) => actualizarCampo('indicaciones', e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
            <button type="button" onClick={handlePagarFallo} style={{ background: '#dc3545', color: '#fff', border: 'none', padding: '0.8rem 1.5rem', borderRadius: '3px', cursor: 'pointer', fontWeight: 'bold' }}>
              Simular fallo de pago
            </button>
            <button type="submit" className="btn-rojo" style={{ background: '#28a745', padding: '0.8rem 2rem' }}>
              Pagar ahora ${total.toLocaleString('es-CL')}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}