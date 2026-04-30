import React, { useState, useEffect } from 'react';
import api from '../services/api';
import './Noticias.css';

const Noticias = () => {
  const [noticias, setNoticias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [formData, setFormData] = useState({
    titulo: '',
    resumen: '',
    contenido: '',
    url: '',
    categoria: 'general',
    imagen_url: ''
  });

  // Cargar noticias al iniciar
  useEffect(() => {
    fetchNoticias();
  }, []);

  const fetchNoticias = async () => {
    try {
      setLoading(true);
      const response = await api.get('/noticias');
      setNoticias(response.data);
    } catch (err) {
      console.error(err);
      setError('Error al cargar noticias: ' + (err.response?.data?.error || err.message));
    } finally {
      setLoading(false);
    }
  };

  // Abrir modal para nueva noticia
  const abrirModal = () => {
    setFormData({
      titulo: '',
      resumen: '',
      contenido: '',
      url: '',
      categoria: 'general',
      imagen_url: ''
    });
    setModalAbierto(true);
  };

  const cerrarModal = () => {
    setModalAbierto(false);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Guardar noticia (POST)
  const handleGuardar = async () => {
    if (!formData.titulo.trim()) {
      alert('El título es obligatorio');
      return;
    }

    try {
      await api.post('/noticias', formData);
      fetchNoticias();
      cerrarModal();
    } catch (err) {
      console.error(err);
      alert('Error al guardar noticia: ' + (err.response?.data?.error || err.message));
    }
  };

  // Eliminar noticia
  const handleEliminar = async (id) => {
    if (!window.confirm('¿Seguro quieres eliminar esta noticia?')) return;
    try {
      await api.delete(`/noticias/${id}`);
      setNoticias(noticias.filter(n => n.id !== id));
    } catch (err) {
      console.error(err);
      alert('Error al eliminar noticia');
    }
  };

  return (
    <div className="noticias-container">
      <h1>📰 Noticias</h1>
      <button className="btn-primary" onClick={abrirModal}>+ Nueva Noticia</button>

      {loading ? (
        <p>Cargando noticias...</p>
      ) : error ? (
        <p className="error">{error}</p>
      ) : noticias.length === 0 ? (
        <p>No hay noticias disponibles.</p>
      ) : (
        <div className="noticias-grid">
          {noticias.map(n => (
            <div key={n.id} className="noticia-card">
              {n.imagen_url && <img src={n.imagen_url} alt={n.titulo} className="noticia-img" />}
              <h3>{n.titulo}</h3>
              <p>{n.resumen}</p>
              <p className="fecha">{new Date(n.fecha).toLocaleDateString()}</p>
              <div className="noticia-actions">
                {n.url && <button className="btn-leer" onClick={() => window.open(n.url, '_blank')}>Leer más</button>}
                <button className="btn-eliminar" onClick={() => handleEliminar(n.id)}>Eliminar</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalAbierto && (
        <div className="noticia-modal-overlay" onClick={cerrarModal}>
          <div className="noticia-modal-content" onClick={e => e.stopPropagation()}>
            <h2>Nueva Noticia</h2>
            <form onSubmit={e => { e.preventDefault(); handleGuardar(); }}>
              <input type="text" name="titulo" placeholder="Título" value={formData.titulo} onChange={handleInputChange} required />
              <textarea name="resumen" placeholder="Resumen" value={formData.resumen} onChange={handleInputChange} />
              <textarea name="contenido" placeholder="Contenido" value={formData.contenido} onChange={handleInputChange} />
              <input type="text" name="url" placeholder="URL" value={formData.url} onChange={handleInputChange} />
              <input type="text" name="categoria" placeholder="Categoría" value={formData.categoria} onChange={handleInputChange} />
              <input type="text" name="imagen_url" placeholder="URL de la imagen" value={formData.imagen_url} onChange={handleInputChange} />
              <div className="noticia-modal-actions">
                <button type="button" onClick={cerrarModal}>Cancelar</button>
                <button type="submit">Guardar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Noticias;
