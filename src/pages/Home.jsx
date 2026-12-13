import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import VehiculoCard from '../components/VehiculoCard';
import { filtrarVehiculos } from '../utils/vehicleSearch';
import { vehicleBrands } from '../data/vehicleBrands';
import { listarVehiculos } from '../services/vehiculoService';

export default function Home({ onAgregarCarrito }) {
  const [vehiculos, setVehiculos] = useState([]);
  const [categoriaSel, setCategoriaSel] = useState('Todos los Vehículos');
  const [terminoBusqueda, setTerminoBusqueda] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const controller = new AbortController();
    const cargarVehiculos = async () => {
      try {
        setVehiculos(await listarVehiculos({ signal: controller.signal }));
      } catch (requestError) {
        if (!controller.signal.aborted) {
          setError(requestError.message || 'No fue posible cargar los vehículos.');
        }
      }
    };

    cargarVehiculos();
    return () => controller.abort();
  }, []);

  const handleBuscar = (e) => {
    e.preventDefault();
    const parametros = new URLSearchParams();
    if (categoriaSel !== 'Todos los Vehículos') {
      parametros.set('cat', categoriaSel);
    }
    if (terminoBusqueda.trim()) {
      parametros.set('q', terminoBusqueda.trim());
    }
    const query = parametros.toString();
    navigate(query ? `/vehiculos?${query}` : '/vehiculos');
  };

  const filtros = [
    categoriaSel === 'Todos los Vehículos' ? '' : categoriaSel,
    terminoBusqueda
  ].filter(Boolean).join(' ');
  const vehiculosFiltrados = filtrarVehiculos(vehiculos, filtros);

  return (
    <main>
      <section className="hero-banner">
        <div>
          <h1>LA GLORIA ETERNA SOBRE RUEDAS</h1>
          <p>Explora nuestro inventario de elite y vehiculos seminuevos certificados con el respaldo CRSC.</p>
          <Link to="/vehiculos" className="btn-outline">
            VER INVENTARIO
          </Link>
        </div>
      </section>

      <div className="container">
        {/* Buscador Rapido */}
        <div className="card-box">
          <h3>BUSCADOR RAPIDO</h3>
          <form className="buscador-form" onSubmit={handleBuscar} autoComplete="off">
            <label className="visually-hidden" htmlFor="home-categoria">Categoría del vehículo</label>
            <select
              id="home-categoria"
              className="buscador-select"
              value={categoriaSel}
              onChange={(e) => setCategoriaSel(e.target.value)}
            >
              <option value="Todos los Vehículos">Todos los Vehículos</option>
              <option value="SUVs">SUVs</option>
              <option value="Deportivos">Deportivos</option>
              <option value="Camionetas">Camionetas</option>
              <option value="Seminuevos">Seminuevos</option>
            </select>
            <label className="visually-hidden" htmlFor="home-busqueda">Buscar vehículos</label>
            <input
              id="home-busqueda"
              type="search"
              className="buscador-input" 
              placeholder="Ej. Suzuki, Toyota, Honda..." 
              aria-label="Buscar por marca, modelo, año o categoría"
              list="home-marcas-vehiculos"
              value={terminoBusqueda}
              onChange={(e) => setTerminoBusqueda(e.target.value)}
            />
            <datalist id="home-marcas-vehiculos">
              {vehicleBrands.map((marca) => <option key={marca} value={marca} />)}
            </datalist>
            <button type="submit" className="btn-rojo">BUSCAR</button>
          </form>
        </div>

        {/* Categorias Destacadas con enlaces filtrados directos */}
        <div className="card-box">
          <h3>CATEGORIAS DESTACADAS</h3>
          <div className="categorias-list">
            <Link to="/vehiculos?cat=SUVs" className="categoria-tag">SUVs</Link>
            <Link to="/vehiculos?cat=Deportivos" className="categoria-tag">Deportivos</Link>
            <Link to="/vehiculos?cat=Camionetas" className="categoria-tag">Camionetas</Link>
            <Link to="/vehiculos?cat=Seminuevos" className="categoria-tag">Seminuevos</Link>
          </div>
        </div>

        {/* Inventario Destacado */}
        <div className="card-box">
          <h3>INVENTARIO DESTACADO</h3>
          <div className="row g-4">
            {error ? (
              <p className="col-12" role="alert">{error}</p>
            ) : vehiculos.length === 0 ? (
              <p className="col-12">No hay vehículos disponibles.</p>
            ) : vehiculosFiltrados.length === 0 ? (
              <p className="col-12" role="status">No hay vehículos que coincidan con tu búsqueda.</p>
            ) : (
              vehiculosFiltrados.map((v) => (
                <div className="col-12 col-md-6 col-lg-4" key={v.id}>
                  <VehiculoCard
                    vehiculo={v}
                    onAgregarCarrito={onAgregarCarrito}
                  />
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
