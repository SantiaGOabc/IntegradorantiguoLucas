import React, { useState, useEffect } from 'react';
import api from '../services/api';
import './ReservasMisas.css';

const ReservasMisas = ({ userId }) => { 
  const [iglesias, setIglesias] = useState([]);
  const [reservas, setReservas] = useState([]);
  const [form, setForm] = useState({
    iglesia_id: '',
    nombre_difunto: '',
    fecha: '',
    intencion: '',
    monto: 50.00
  });

  useEffect(() => {
    fetchIglesias();
    fetchReservas();
  }, []);

  const fetchIglesias = async () => {
    const res = await api.get('/ubicaciones');
    setIglesias(res.data);
  };

  const fetchReservas = async () => {
    const res = await api.get('/reservas-misas');
    setReservas(res.data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/reservas-misas', { ...form, user_id: userId });
      alert('Reserva de misa registrada correctamente');
      fetchReservas();
      setForm({ iglesia_id: '', nombre_difunto: '', fecha: '', intencion: '', monto: 50.00 });
    } catch (error) {
      alert(error.response?.data?.error || 'Error al registrar la misa');
    }
  };

  const confirmarPago = async (id) => {
    await api.put(`/reservas-misas/${id}/pagar`);
    fetchReservas();
  };

  return (
    <div className="reservas-misas-container">
      <h1>Reservas de Misas</h1>

      <form className="misa-form" onSubmit={handleSubmit}>
        <select
          value={form.iglesia_id}
          onChange={(e) => setForm({ ...form, iglesia_id: e.target.value })}
          required
        >
          <option value="">Seleccionar Iglesia</option>
          {iglesias.map((i) => (
            <option key={i.id} value={i.id}>{i.nombre}</option>
          ))}
        </select>

        <input
          type="text"
          placeholder="Nombre del difunto"
          value={form.nombre_difunto}
          onChange={(e) => setForm({ ...form, nombre_difunto: e.target.value })}
          required
        />

        <input
          type="datetime-local"
          value={form.fecha}
          onChange={(e) => setForm({ ...form, fecha: e.target.value })}
          required
        />

        <textarea
          placeholder="Intención o mensaje (opcional)"
          value={form.intencion}
          onChange={(e) => setForm({ ...form, intencion: e.target.value })}
        />

        <input
          type="number"
          step="0.01"
          value={form.monto}
          onChange={(e) => setForm({ ...form, monto: e.target.value })}
        />

        <button type="submit">Reservar Misa</button>
      </form>

      <h2>Reservas realizadas</h2>
      <table>
        <thead>
          <tr>
            <th>Iglesia</th>
            <th>Solicitante</th>
            <th>Difunto</th>
            <th>Fecha</th>
            <th>Monto</th>
            <th>Pago</th>
          </tr>
        </thead>
        <tbody>
          {reservas.map((r) => (
            <tr key={r.id}>
              <td>{r.iglesia}</td>
              <td>{r.solicitante}</td>
              <td>{r.nombre_difunto}</td>
              <td>{new Date(r.fecha).toLocaleString()}</td>
              <td>${r.monto}</td>
              <td>
                {r.estado_pago === 'pagado' ? (
                  <span style={{ color: 'green' }}>Pagado</span>
                ) : (
                  <button onClick={() => confirmarPago(r.id)}>Marcar como pagado</button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ReservasMisas;
