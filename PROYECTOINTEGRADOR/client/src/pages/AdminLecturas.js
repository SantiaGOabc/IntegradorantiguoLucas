import React, { useState, useEffect } from "react";
import api from "../services/api";
import "./Home.css";
import "./AdminLecturas.css";

const AdminLecturas = () => {
  const [lecturas, setLecturas] = useState([]);
  const [formData, setFormData] = useState({
    fecha: "",
    titulo: "",
    color_liturgico: "Verde",
    primera_lectura_cita: "",
    primera_lectura_texto: "",
    salmo_cita: "",
    salmo_texto: "",
    segunda_lectura_cita: "",
    segunda_lectura_texto: "",
    evangelio_cita: "",
    evangelio_texto: "",
  });

  useEffect(() => {
    cargarLecturas();
  }, []);

  const cargarLecturas = async () => {
    try {
      const res = await api.get("/lecturas");
      setLecturas(res.data);
    } catch (error) {
      console.error("Error al cargar lecturas:", error);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post("/lecturas", formData);
      alert("¡Lectura guardada exitosamente!");
      cargarLecturas();
      setFormData({
        fecha: "",
        titulo: "",
        color_liturgico: "Verde",
        primera_lectura_cita: "",
        primera_lectura_texto: "",
        salmo_cita: "",
        salmo_texto: "",
        segunda_lectura_cita: "",
        segunda_lectura_texto: "",
        evangelio_cita: "",
        evangelio_texto: "",
      });
    } catch (error) {
      console.error("Error al guardar:", error);
      alert("Hubo un error al guardar la lectura");
    }
  };

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h1>
          <i className="fas fa-bible"></i> Gestión de Lecturas Bíblicas
        </h1>
      </header>

      <div className="dashboard-content">
        {/* Sección Formulario */}
        <section
          className="info-card card-shadow"
          style={{ marginBottom: "2rem" }}
        >
          <h3>Añadir Nueva Lectura</h3>
          <form onSubmit={handleSubmit} className="lecturas-form">
            <div className="form-grid-3">
              <div>
                <label>Fecha:</label>
                <input
                  type="date"
                  name="fecha"
                  className="form-control"
                  value={formData.fecha}
                  onChange={handleChange}
                  required
                />
              </div>
              <div>
                <label>Título (Ej: I Domingo de Cuaresma):</label>
                <input
                  type="text"
                  name="titulo"
                  className="form-control"
                  value={formData.titulo}
                  onChange={handleChange}
                  required
                />
              </div>
              <div>
                <label>Color Litúrgico:</label>
                <select
                  name="color_liturgico"
                  className="form-control"
                  value={formData.color_liturgico}
                  onChange={handleChange}
                >
                  <option value="Verde">Verde</option>
                  <option value="Morado">Morado</option>
                  <option value="Blanco">Blanco</option>
                  <option value="Rojo">Rojo</option>
                </select>
              </div>
            </div>

            <hr className="form-section-divider" />

            <div>
              <label>
                <strong>Evangelio (Cita):</strong>
              </label>
              <input
                type="text"
                name="evangelio_cita"
                className="form-control"
                style={{ marginBottom: "10px" }}
                value={formData.evangelio_cita}
                onChange={handleChange}
                required
                placeholder="Ej: Mateo 4, 1-11"
              />

              <label>Texto del Evangelio:</label>
              <textarea
                name="evangelio_texto"
                className="form-control"
                rows="4"
                value={formData.evangelio_texto}
                onChange={handleChange}
                required
              />
            </div>

            <hr className="form-section-divider" />

            <div className="form-grid-2">
              <div>
                <label>Primera Lectura (Cita):</label>
                <input
                  type="text"
                  name="primera_lectura_cita"
                  className="form-control"
                  style={{ marginBottom: "10px" }}
                  value={formData.primera_lectura_cita}
                  onChange={handleChange}
                />
                <textarea
                  name="primera_lectura_texto"
                  className="form-control"
                  rows="3"
                  value={formData.primera_lectura_texto}
                  onChange={handleChange}
                  placeholder="Texto de la 1ra lectura..."
                />
              </div>
              <div>
                <label>Salmo (Cita o Respuesta):</label>
                <input
                  type="text"
                  name="salmo_cita"
                  className="form-control"
                  style={{ marginBottom: "10px" }}
                  value={formData.salmo_cita}
                  onChange={handleChange}
                />
                <textarea
                  name="salmo_texto"
                  className="form-control"
                  rows="3"
                  value={formData.salmo_texto}
                  onChange={handleChange}
                  placeholder="Texto del salmo..."
                />
              </div>
            </div>

            <button type="submit" className="btn-submit">
              <i className="fas fa-save"></i> Guardar Lectura
            </button>
          </form>
        </section>

        {/* Sección Tabla */}
        <section className="info-card card-shadow">
          <h3>Lecturas Registradas</h3>
          <div className="table-responsive">
            <table className="lecturas-table">
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Título</th>
                  <th>Color</th>
                  <th>Evangelio</th>
                </tr>
              </thead>
              <tbody>
                {lecturas.map((lectura) => (
                  <tr key={lectura.id}>
                    <td>{new Date(lectura.fecha).toLocaleDateString()}</td>
                    <td>{lectura.titulo}</td>
                    <td>{lectura.color_liturgico}</td>
                    <td>{lectura.evangelio_cita}</td>
                  </tr>
                ))}
                {lecturas.length === 0 && (
                  <tr>
                    <td colSpan="4" className="empty-state">
                      No hay lecturas registradas aún.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
};

export default AdminLecturas;
