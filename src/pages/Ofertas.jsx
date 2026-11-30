import { useEffect, useState } from 'react';
import VehiculoCard from '../components/VehiculoCard';
import { API_BASE_URL, getApiErrorMessage } from '../api';

export default function Ofertas({ onAgregarCarrito }) {
  const [vehiculos, setVehiculos] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    const cargarVehiculos = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/vehiculos`, { signal: controller.signal });
        if (!response.ok) {
          throw new Error(await getApiErrorMessage(response));
        }
        setVehiculos(await response.json());
      } catch (requestError) {
        if (!controller.signal.aborted) {
          setError(requestError.message || 'No fue posible cargar los vehículos.');
        }
      }
    };

    cargarVehiculos();
    return () => controller.abort();
  }, []);

  // Aplicamos un descuento promocional simulado a los vehículos
  const ofertas = vehiculos.map(v => ({
    ...v,
    precioOriginal: Math.round(v.precio * 1.15),
    esOferta: true
  }));

  return (
    <main className="container" style={{ marginTop: '2rem' }}>
      <div className="card-box">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h2>🔥 Ofertas Especiales y Bonos CRSC</h2>
          <span style={{ background: '#DA291C', color: '#fff', padding: '0.4rem 0.8rem', borderRadius: '3px', fontSize: '0.85rem', fontWeight: 'bold' }}>
            DESCUENTOS POR TIEMPO LIMITADO
          </span>
        </div>
        <p style={{ color: '#6c757d', marginBottom: '1.5rem' }}>
          Aprovecha los bonos de financiamiento y precios especiales en unidades seleccionadas.
        </p>

        <div className="grid-vehiculos">
          {error ? (
            <p role="alert">{error}</p>
          ) : ofertas.length === 0 ? (
            <p>No hay ofertas disponibles.</p>
          ) : (
            ofertas.map((v) => (
              <VehiculoCard key={v.id} vehiculo={v} onAgregarCarrito={onAgregarCarrito} />
            ))
          )}
        </div>
      </div>
    </main>
  );
}