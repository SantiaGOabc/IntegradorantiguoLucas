import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import api from '../services/api';
import './Mapa.css';
import 'leaflet/dist/leaflet.css';

// Modal para crear/editar ubicaciones
const UbicacionModal = ({ isOpen, onClose, onSave, ubicacionEdit = null }) => {
  const [formData, setFormData] = useState({
    nombre: ubicacionEdit?.nombre || '',
    direccion: ubicacionEdit?.direccion || '',
    latitud: ubicacionEdit?.latitud || '',
    longitud: ubicacionEdit?.longitud || '',
    tipo: ubicacionEdit?.tipo || 'Iglesia',
    descripcion: ubicacionEdit?.descripcion || '',
    telefono: ubicacionEdit?.telefono || '',
    horario_inicio: ubicacionEdit?.horario_inicio || '',
    horario_fin: ubicacionEdit?.horario_fin || ''
  });

  useEffect(() => {
    if (ubicacionEdit) {
      setFormData({
        nombre: ubicacionEdit.nombre || '',
        direccion: ubicacionEdit.direccion || '',
        latitud: ubicacionEdit.latitud || '',
        longitud: ubicacionEdit.longitud || '',
        tipo: ubicacionEdit.tipo || 'Iglesia',
        descripcion: ubicacionEdit.descripcion || '',
        telefono: ubicacionEdit.telefono || '',
        horario_inicio: ubicacionEdit.horario_inicio || '',
        horario_fin: ubicacionEdit.horario_fin || ''
      });
    }
  }, [ubicacionEdit]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  if (!isOpen) return null;

  return createPortal(
    <div className="ubicacion-modal-overlay" onClick={onClose}>
      <div className="ubicacion-modal-content" onClick={(e) => e.stopPropagation()}>
        <h2 className="ubicacion-modal-title">
          {ubicacionEdit ? 'Editar Ubicación' : 'Nueva Ubicación'}
        </h2>
        <form onSubmit={handleSubmit} className="ubicacion-modal-form">
          <div className="ubicacion-form-group">
            <label htmlFor="nombre">Nombre del lugar *</label>
            <input
              type="text"
              id="nombre"
              name="nombre"
              className="ubicacion-form-input"
              placeholder="Ej: Iglesia Central"
              value={formData.nombre}
              onChange={handleChange}
              required
            />
          </div>

          <div className="ubicacion-form-group">
            <label htmlFor="tipo">Tipo de ubicación</label>
            <select
              id="tipo"
              name="tipo"
              className="ubicacion-form-select"
              value={formData.tipo}
              onChange={handleChange}
            >
              <option value="Iglesia">Iglesia</option>
              <option value="Sede">Sede</option>
              <option value="Casa de Oración">Casa de Oración</option>
              <option value="Centro Comunitario">Centro Comunitario</option>
              <option value="Otro">Otro</option>
            </select>
          </div>

          <div className="ubicacion-form-group">
            <label htmlFor="direccion">Dirección</label>
            <input
              type="text"
              id="direccion"
              name="direccion"
              className="ubicacion-form-input"
              placeholder="Ej: Av. Principal #123"
              value={formData.direccion}
              onChange={handleChange}
            />
          </div>

          <div className="ubicacion-coords-row">
            <div className="ubicacion-form-group">
              <label htmlFor="latitud">Latitud *</label>
              <input
                type="number"
                step="any"
                id="latitud"
                name="latitud"
                className="ubicacion-form-input"
                placeholder="-17.3935"
                value={formData.latitud}
                onChange={handleChange}
                required
              />
            </div>

            <div className="ubicacion-form-group">
              <label htmlFor="longitud">Longitud *</label>
              <input
                type="number"
                step="any"
                id="longitud"
                name="longitud"
                className="ubicacion-form-input"
                placeholder="-66.1570"
                value={formData.longitud}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="ubicacion-help-text">
            💡 Puedes obtener las coordenadas desde Google Maps: clic derecho → copiar coordenadas
          </div>

          <div className="ubicacion-form-group">
            <label htmlFor="telefono">Teléfono</label>
            <input
              type="tel"
              id="telefono"
              name="telefono"
              className="ubicacion-form-input"
              placeholder="Ej: +591 4 1234567"
              value={formData.telefono}
              onChange={handleChange}
            />
          </div>

          <div className="ubicacion-form-group">
            <label htmlFor="horario_inicio">Abre</label>
            <input
              type="time"
              id="horario_inicio"
              name="horario_inicio"
              className="ubicacion-form-input"
              value={formData.horario_inicio}
              onChange={handleChange}
            />
          </div>

          <div className="ubicacion-form-group">
            <label htmlFor="horario_fin">Cierra</label>
            <input
              type="time"
              id="horario_fin"
              name="horario_fin"
              className="ubicacion-form-input"
              value={formData.horario_fin}
              onChange={handleChange}
            />
          </div>

          <div className="ubicacion-form-group">
            <label htmlFor="descripcion">Descripción</label>
            <textarea
              id="descripcion"
              name="descripcion"
              className="ubicacion-form-textarea"
              placeholder="Información adicional sobre el lugar..."
              value={formData.descripcion}
              onChange={handleChange}
            />
          </div>

          <div className="ubicacion-modal-actions">
            <button type="button" className="ubicacion-btn-cancel" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="ubicacion-btn-save">
              {ubicacionEdit ? 'Actualizar' : 'Guardar Ubicación'}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
};

// Componente principal del mapa
const Mapa = () => {
  const [ubicaciones, setUbicaciones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [ubicacionEditando, setUbicacionEditando] = useState(null);

  useEffect(() => {
    fetchUbicaciones();
  }, []);

  const fetchUbicaciones = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get('/ubicaciones');
      setUbicaciones(response.data);
    } catch (error) {
      console.error('Error al cargar ubicaciones:', error);
      setError('Error al cargar ubicaciones: ' + (error.response?.data?.error || error.message));
    } finally {
      setLoading(false);
    }
  };

  const abrirModalNuevo = () => {
    setUbicacionEditando(null);
    setModalAbierto(true);
  };

  const abrirModalEditar = (ubicacion) => {
    setUbicacionEditando(ubicacion);
    setModalAbierto(true);
  };

  const cerrarModal = () => {
    setModalAbierto(false);
    setUbicacionEditando(null);
  };

  const handleGuardarUbicacion = async (formData) => {
    try {
      if (ubicacionEditando) {
        await api.put(`/ubicaciones/${ubicacionEditando.id}`, formData);
      } else {
        await api.post('/ubicaciones', formData);
      }
      await fetchUbicaciones();
      cerrarModal();
    } catch (error) {
      console.error('Error al guardar ubicación:', error);
      alert('Error al guardar la ubicación: ' + (error.response?.data?.error || error.message));
    }
  };

  const handleEliminarUbicacion = async (id) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar esta ubicación?')) {
      try {
        await api.delete(`/ubicaciones/${id}`);
        await fetchUbicaciones();
      } catch (error) {
        console.error('Error al eliminar ubicación:', error);
        alert('Error al eliminar la ubicación: ' + (error.response?.data?.error || error.message));
      }
    }
  };

  const obtenerIconoTipo = (tipo) => {
    const iconos = {
      'Iglesia': '⛪',
      'Sede': '🏢',
      'Casa de Oración': '🏠',
      'Centro Comunitario': '🏛️',
      'Otro': '📍'
    };
    return iconos[tipo] || '📍';
  };

  if (loading) return <div className="loading">Cargando ubicaciones...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <>
      <div className="mapa-container">
        <div className="mapa-header">
          <div>
            <h1 className="mapa-title">Ubicaciones</h1>
            <p className="mapa-subtitle">Gestiona las ubicaciones de tu organización</p>
          </div>
          <button className="btn-primary" onClick={abrirModalNuevo}>
            + Agregar Ubicación
          </button>
        </div>

        <div className="mapa-content">
          <div className="mapa-sidebar">
            {ubicaciones.length === 0 ? (
              <div className="empty-state">
                <h3>No hay ubicaciones registradas</h3>
                <p>Agrega tu primera ubicación para comenzar</p>
                <button className="btn-primary" onClick={abrirModalNuevo}>
                  Agregar Ubicación
                </button>
              </div>
            ) : (
              <div className="ubicaciones-grid">
                {ubicaciones.map(u => (
                  <div key={u.id} className="ubicacion-card">
                    <div className="ubicacion-header">
                      <h3 className="ubicacion-nombre">{u.nombre}</h3>
                      <span className="ubicacion-tipo-badge">{u.tipo}</span>
                    </div>
                    {u.direccion && <p className="ubicacion-direccion">{u.direccion}</p>}
                    <div className="ubicacion-coords">{u.latitud}, {u.longitud}</div>
                    {u.telefono && <p className="ubicacion-info">{u.telefono}</p>}
                    {u.horario_inicio && u.horario_fin && (
                      <p className="ubicacion-info">{u.horario_inicio} - {u.horario_fin}</p>
                    )}
                    {u.descripcion && <p className="ubicacion-descripcion">{u.descripcion}</p>}
                    <div className="ubicacion-actions">
                      <button className="btn-edit" onClick={() => abrirModalEditar(u)}>Editar</button>
                      <button className="btn-delete" onClick={() => handleEliminarUbicacion(u.id)}>Eliminar</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mapa-principal">
            <MapContainer
              center={ubicaciones.length ? [ubicaciones[0].latitud, ubicaciones[0].longitud] : [-17.3935, -66.1570]}
              zoom={13}
              style={{ height: '100%', width: '100%' }}
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="http://osm.org/copyright">OpenStreetMap</a>'
              />
              {ubicaciones.map(u => (
                <Marker
                  key={u.id}
                  position={[u.latitud, u.longitud]}
                  icon={L.icon({
                    iconUrl: 'https://cdn-icons-png.flaticon.com/512/684/684908.png',
                    iconSize: [25, 25]
                  })}
                >
                  <Popup>
                    <strong>{u.nombre}</strong><br/>
                    {u.tipo}<br/>
                    {u.direccion}
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>
        </div>
      </div>

      <UbicacionModal
        isOpen={modalAbierto}
        onClose={cerrarModal}
        onSave={handleGuardarUbicacion}
        ubicacionEdit={ubicacionEditando}
      />
    </>
  );
};

export default Mapa;
