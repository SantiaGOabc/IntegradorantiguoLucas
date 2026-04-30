import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import api from '../services/api';
import './Anuncios.css';

// Modal para crear/editar anuncios
const AnuncioModal = ({ isOpen, onClose, onSave, anuncioEdit = null }) => {
  const [formData, setFormData] = useState({
    titulo: anuncioEdit?.titulo || '',
    mensaje: anuncioEdit?.mensaje || '',
    usuario_id: anuncioEdit?.usuario_id || '',
    fecha_expiracion: anuncioEdit?.fecha_expiracion || '',
    estado: anuncioEdit?.estado || 'activo'
  });

  useEffect(() => {
    if (anuncioEdit) {
      setFormData({
        titulo: anuncioEdit.titulo || '',
        mensaje: anuncioEdit.mensaje || '',
        usuario_id: anuncioEdit.usuario_id || '',
        fecha_expiracion: anuncioEdit.fecha_expiracion || '',
        estado: anuncioEdit.estado || 'activo'
      });
    }
  }, [anuncioEdit]);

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
    <div className="anuncio-modal-overlay" onClick={onClose}>
      <div className="anuncio-modal-content" onClick={e => e.stopPropagation()}>
        <h2>{anuncioEdit ? 'Editar Anuncio' : 'Nuevo Anuncio'}</h2>
        <form onSubmit={handleSubmit} className="anuncio-modal-form">
          <div className="form-group">
            <label>Título *</label>
            <input
              type="text"
              name="titulo"
              value={formData.titulo}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label>Mensaje *</label>
            <textarea
              name="mensaje"
              value={formData.mensaje}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label>Usuario (opcional)</label>
            <input
              type="number"
              name="usuario_id"
              value={formData.usuario_id}
              onChange={handleChange}
              placeholder="ID de usuario o vacío para todos"
            />
          </div>
          <div className="form-group">
            <label>Fecha de expiración</label>
            <input
              type="datetime-local"
              name="fecha_expiracion"
              value={formData.fecha_expiracion}
              onChange={handleChange}
            />
          </div>
          <div className="form-group">
            <label>Estado</label>
            <select name="estado" value={formData.estado} onChange={handleChange}>
              <option value="activo">Activo</option>
              <option value="inactivo">Inactivo</option>
            </select>
          </div>
          <div className="modal-actions">
            <button type="button" onClick={onClose}>Cancelar</button>
            <button type="submit">{anuncioEdit ? 'Actualizar' : 'Guardar'}</button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
};

// Componente principal
const Anuncios = () => {
  const [anuncios, setAnuncios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [anuncioEditando, setAnuncioEditando] = useState(null);

  useEffect(() => {
    fetchAnuncios();
  }, []);

  const fetchAnuncios = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get('/anuncios');
      setAnuncios(response.data);
    } catch (err) {
      console.error(err);
      setError('Error cargando anuncios: ' + (err.response?.data?.error || err.message));
    } finally {
      setLoading(false);
    }
  };

  const abrirModalNuevo = () => {
    setAnuncioEditando(null);
    setModalAbierto(true);
  };

  const abrirModalEditar = (anuncio) => {
    setAnuncioEditando(anuncio);
    setModalAbierto(true);
  };

  const cerrarModal = () => {
    setModalAbierto(false);
    setAnuncioEditando(null);
  };

  const handleGuardarAnuncio = async (formData) => {
    try {
      if (anuncioEditando) {
        await api.put(`/anuncios/${anuncioEditando.id}`, formData);
      } else {
        await api.post('/anuncios', formData);
      }
      await fetchAnuncios();
      cerrarModal();
    } catch (err) {
      console.error(err);
      alert('Error al guardar anuncio: ' + (err.response?.data?.error || err.message));
    }
  };

  const handleEliminar = async (id) => {
    if (window.confirm('¿Seguro que quieres eliminar este anuncio?')) {
      try {
        await api.delete(`/anuncios/${id}`);
        await fetchAnuncios();
      } catch (err) {
        console.error(err);
        alert('Error al eliminar anuncio: ' + (err.response?.data?.error || err.message));
      }
    }
  };

  if (loading) return <div>Cargando anuncios...</div>;
  if (error) return <div>{error}</div>;

  return (
    <div className="anuncios-container">
      <div className="anuncios-header">
        <h1>Anuncios</h1>
        <button onClick={abrirModalNuevo}>+ Nuevo Anuncio</button>
      </div>
      <div className="anuncios-list">
        {anuncios.length === 0 ? (
          <p>No hay anuncios publicados</p>
        ) : (
          anuncios.map(a => (
            <div key={a.id} className="anuncio-card">
              <h3>{a.titulo}</h3>
              <p>{a.mensaje}</p>
              {a.usuario && <small>Usuario: {a.usuario}</small>}
              {a.fecha_expiracion && <small>Expira: {new Date(a.fecha_expiracion).toLocaleString()}</small>}
              <small>Estado: {a.estado}</small>
              <div className="anuncio-actions">
                <button onClick={() => abrirModalEditar(a)}>Editar</button>
                <button onClick={() => handleEliminar(a.id)}>Eliminar</button>
              </div>
            </div>
          ))
        )}
      </div>

      <AnuncioModal
        isOpen={modalAbierto}
        onClose={cerrarModal}
        onSave={handleGuardarAnuncio}
        anuncioEdit={anuncioEditando}
      />
    </div>
  );
};

export default Anuncios;
