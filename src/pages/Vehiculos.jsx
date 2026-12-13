import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import VehiculoCard from '../components/VehiculoCard';
import { filtrarVehiculos } from '../utils/vehicleSearch';
import { listarVehiculos } from '../services/vehiculoService';

export default function Vehiculos({ onAgregarCarrito }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [todosVehiculos, setTodosVehiculos] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    const cargarVehiculos = async () => {
      try {
        setTodosVehiculos(await listarVehiculos({ signal: controller.signal }));
      } catch (requestError) {
        if (!controller.signal.aborted) {
          setError(requestError.message || 'No fue posible cargar los vehículos.');
        }
      }
    };

    cargarVehiculos();
    return () => controller.abort();
  }, []);

  const categoriaFiltro = searchParams.get('cat') || 'Todas';
  const terminoBusqueda = searchParams.get('q') || '';

  const cambiarCategoria = (cat) => {
    const parametros = new URLSearchParams(searchParams);
    if (cat === 'Todas') {
      parametros.delete('cat');
    } else {
      parametros.set('cat', cat);
    }
    setSearchParams(parametros);
  };

  const vehiculosPorCategoria = categoriaFiltro === 'Todas'
    ? todosVehiculos
    : todosVehiculos.filter(v => v.categoria.toLowerCase() === categoriaFiltro.toLowerCase());
  const vehiculosFiltrados = filtrarVehiculos(vehiculosPorCategoria, terminoBusqueda);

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
        <div className="row g-4">
          {error ? (
            <p className="col-12" role="alert" style={{ padding: '1rem 0' }}>{error}</p>
          ) : todosVehiculos.length === 0 ? (
            <p className="col-12" style={{ padding: '1rem 0' }}>No hay vehículos disponibles.</p>
          ) : vehiculosFiltrados.length > 0 ? (
            vehiculosFiltrados.map((v) => (
              <div className="col-12 col-md-6 col-lg-4" key={v.id}>
                <VehiculoCard
                  vehiculo={v}
                  onAgregarCarrito={onAgregarCarrito}
                />
              </div>
            ))
          ) : (
            <p className="col-12" role="status" style={{ padding: '1rem 0' }}>
              {terminoBusqueda
                ? `No hay vehículos que coincidan con "${terminoBusqueda}".`
                : 'No se encontraron vehículos en esta categoría.'}
            </p>
          )}
        </div>
      </div>
    </main>
  );
}
