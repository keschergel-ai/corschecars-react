import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import VehiculoCard from '../components/VehiculoCard';
import { API_BASE_URL, getApiErrorMessage } from '../api';

export default function Vehiculos({ onAgregarCarrito }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [todosVehiculos, setTodosVehiculos] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    const cargarVehiculos = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/vehiculos`, { signal: controller.signal });
        if (!response.ok) {
          throw new Error(await getApiErrorMessage(response));
        }
        setTodosVehiculos(await response.json());
      } catch (requestError) {
        if (!controller.signal.aborted) {
          setError(requestError.message || 'No fue posible cargar los vehículos.');
        }
      }
    };

    cargarVehiculos();
    return () => controller.abort();
  }, []);

  // Lee el parámetro 'cat' de la URL (ej: /vehiculos?cat=SUVs)
  const categoriaFiltro = searchParams.get('cat') || 'Todas';

  const cambiarCategoria = (cat) => {
    if (cat === 'Todas') {
      setSearchParams({});
    } else {
      setSearchParams({ cat });
    }
  };

  const vehiculosFiltrados = categoriaFiltro === 'Todas' 
    ? todosVehiculos 
    : todosVehiculos.filter(v => v.categoria.toLowerCase() === categoriaFiltro.toLowerCase());

  return (
    <main className="container">
      <div className="card-box">
        <h2>Catálogo de Vehículos</h2>
        
        {/* Filtros de Categoría */}
        <div style={{ display: 'flex', gap: '0.8rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
          {['Todas', 'SUVs', 'Deportivos', 'Camionetas', 'Seminuevos'].map((cat) => (
            <button
              key={cat}
              onClick={() => cambiarCategoria(cat)}
              className={categoriaFiltro.toLowerCase() === cat.toLowerCase() ? 'btn-rojo' : 'categoria-tag'}
              style={{ border: 'none', cursor: 'pointer' }}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Grilla de Vehículos */}
        <div className="grid-vehiculos">
          {error ? (
            <p role="alert" style={{ padding: '1rem 0' }}>{error}</p>
          ) : todosVehiculos.length === 0 ? (
            <p style={{ padding: '1rem 0' }}>No hay vehículos disponibles.</p>
          ) : vehiculosFiltrados.length > 0 ? (
            vehiculosFiltrados.map((v) => (
              <VehiculoCard 
                key={v.id} 
                vehiculo={v} 
                onAgregarCarrito={onAgregarCarrito} 
              />
            ))
          ) : (
            <p style={{ padding: '1rem 0' }}>No se encontraron vehículos en esta categoría.</p>
          )}
        </div>
      </div>
    </main>
  );
}
