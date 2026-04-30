import React, { useState, useEffect } from 'react';
import api from '../services/api';
import './Contactos.css';

const Contactos = () => {
  const [contactos, setContactos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [contactoEditando, setContactoEditando] = useState(null);
  const [formData, setFormData] = useState({
    nombre: '',
    telefono: '',
    email: '',
    tipo: 'miembro'
  });

  useEffect(() => {
    fetchContactos();
  }, []);

  const fetchContactos = async () => {
    try {
      setLoading(true);
      const response = await api.get('/contacts');
      setContactos(response.data);
    } catch (err) {
      console.error(err);
      setError('Error al cargar contactos: ' + (err.response?.data?.error || err.message));
    } finally {
      setLoading(false);
    }
  };

  const abrirModalNuevo = () => {
    setContactoEditando(null);
    setFormData({ nombre: '', telefono: '', email: '', tipo: 'miembro' });
    setModalAbierto(true);
  };

  const abrirModalEditar = (contacto) => {
    setContactoEditando(contacto);
    setFormData({
      nombre: contacto.nombre || '',
      telefono: contacto.telefono || '',
      email: contacto.email || '',
      tipo: contacto.tipo || 'miembro'
    });
    setModalAbierto(true);
  };

  const cerrarModal = () => {
    setModalAbierto(false);
    setContactoEditando(null);
    setFormData({ nombre: '', telefono: '', email: '', tipo: 'miembro' });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleGuardar = async () => {
    try {
      if (!formData.nombre.trim()) {
        alert('El nombre es obligatorio');
        return;
      }

      if (contactoEditando) {
        await api.put(`/contacts/${contactoEditando.id}`, formData);
      } else {
        await api.post('/contacts', formData);
      }

      await fetchContactos();
      cerrarModal();
    } catch (err) {
      console.error(err);
      alert('Error al guardar contacto: ' + (err.response?.data?.error || err.message));
    }
  };

  const handleEliminar = async (id) => {
    if (!window.confirm('¿Seguro quieres eliminar este contacto?')) return;
    try {
      await api.delete(`/contacts/${id}`);
      setContactos(contactos.filter(c => c.id !== id));
    } catch (err) {
      console.error(err);
      alert('Error eliminando contacto');
    }
  };

  return (
    <div className="contactos-container">
      <h1>Contactos</h1>
      <button onClick={abrirModalNuevo} className="btn-primary">+ Nuevo Contacto</button>
      <p>Total de contactos: {contactos.length}</p>

      {loading ? <p>Cargando contactos...</p> :
        error ? <p className="error">{error}</p> :
        <div className="contactos-grid">
          {contactos.map(c => (
            <div key={c.id} className="contacto-card">
              <h3>{c.nombre}</h3>
              <p>{c.telefono || 'Sin teléfono'}</p>
              <p>{c.email || 'Sin email'}</p>
              <p>{c.tipo || 'No especificado'}</p>
              <div className="contacto-actions">
                <button onClick={() => abrirModalEditar(c)}>Editar</button>
                <button onClick={() => handleEliminar(c.id)}>Eliminar</button>
              </div>
            </div>
          ))}
        </div>
      }

      {modalAbierto && (
        <div className="contacto-modal-overlay" onClick={cerrarModal}>
        <div className="contacto-modal-content" onClick={(e) => e.stopPropagation()}>
          <h2>{contactoEditando ? 'Editar Contacto' : 'Nuevo Contacto'}</h2>
          <form className="contacto-modal-form" onSubmit={(e) => { e.preventDefault(); handleGuardar(); }}>
            <input className="contacto-form-input" type="text" name="nombre" placeholder="Nombre" value={formData.nombre} onChange={handleInputChange} required />
            <input className="contacto-form-input" type="text" name="telefono" placeholder="Teléfono" value={formData.telefono} onChange={handleInputChange} />
            <input className="contacto-form-input" type="email" name="email" placeholder="Email" value={formData.email} onChange={handleInputChange} />
            <select className="contacto-form-select" name="tipo" value={formData.tipo} onChange={handleInputChange}>
              <option value="miembro">Miembro</option>
              <option value="lider">Líder</option>
              <option value="invitado">Invitado</option>
            </select>
            <div className="contacto-modal-actions">
              <button type="button" className="contacto-btn-cancel" onClick={cerrarModal}>Cancelar</button>
              <button type="submit" className="contacto-btn-save">{contactoEditando ? 'Actualizar' : 'Guardar'}</button>
            </div>
          </form>
        </div>
      </div>
      )}
    </div>
  );
};

export default Contactos;
