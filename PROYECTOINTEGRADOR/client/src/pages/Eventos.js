import React, { useState, useEffect } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import api from '../services/api';
import './Eventos.css';

const Eventos = () => {
  const [events, setEvents] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    start: '',
    end: '',
    description: '',
    tipo: 'culto'
  });

  useEffect(() => {
    fetchEventos();
  }, []);

  const fetchEventos = async () => {
    try {
      const response = await api.get('/events');
      const formattedEvents = response.data.map(event => ({
        id: event.id,
        title: event.titulo,
        start: event.fecha_inicio,
        end: event.fecha_fin,
        description: event.descripcion,
        location: event.lugar,
        type: event.tipo,
        extendedProps: { ...event }
      }));
      setEvents(formattedEvents);
    } catch (error) {
      console.error('Error obteniendo eventos:', error);
      setEvents([{
        id: 1,
        title: 'Evento de Prueba',
        start: '2024-12-20T10:00:00',
        end: '2024-12-20T12:00:00'
      }]);
    }
  };

  const handleDateClick = (arg) => {
    setSelectedDate(arg.dateStr);
    setFormData({
      title: '',
      start: arg.dateStr + 'T10:00:00',
      end: arg.dateStr + 'T12:00:00',
      description: '',
      tipo: 'culto'
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const eventData = {
        title: formData.title,
        start: formData.start,
        end: formData.end,
        description: formData.description,
        tipo: formData.tipo,
        location: 'Templo Principal',
        repeat: 'ninguna'
      };
      await api.post('/events', eventData);
      setShowModal(false);
      fetchEventos();
    } catch (error) {
      console.error('Error creando evento:', error);
    }
  };

  return (
    <div className="eventos-container">
      <div className="eventos-header">
        <h1 className="eventos-title">Calendario de Eventos</h1>
        <p>Haz clic en cualquier fecha para agregar un evento</p>
        <p>Eventos cargados: {events.length}</p>
      </div>

      {showModal && (
        <div className="evento-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="evento-modal-content" onClick={e => e.stopPropagation()}>
            <h2 className="evento-modal-title">Nuevo Evento para {selectedDate}</h2>
            <form className="evento-modal-form" onSubmit={handleSubmit}>
              <input
                type="text"
                className="evento-form-input"
                placeholder="Título del evento"
                value={formData.title}
                onChange={e => setFormData({...formData, title: e.target.value})}
                required
              />
              <input
                type="datetime-local"
                className="evento-form-input"
                value={formData.start}
                onChange={e => setFormData({...formData, start: e.target.value})}
                required
              />
              <input
                type="datetime-local"
                className="evento-form-input"
                value={formData.end}
                onChange={e => setFormData({...formData, end: e.target.value})}
              />
              <textarea
                className="evento-form-textarea"
                placeholder="Descripción"
                value={formData.description}
                onChange={e => setFormData({...formData, description: e.target.value})}
                rows="3"
              />
              <select
                className="evento-form-select"
                value={formData.tipo}
                onChange={e => setFormData({...formData, tipo: e.target.value})}
              >
                <option value="culto">Culto</option>
                <option value="estudio_biblico">Estudio Bíblico</option>
                <option value="reunion">Reunión</option>
                <option value="evento_especial">Evento Especial</option>
              </select>

              <div className="evento-modal-actions">
                <button type="submit" className="evento-btn-save">Guardar Evento</button>
                <button type="button" className="evento-btn-cancel" onClick={() => setShowModal(false)}>Cancelar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="calendar-container">
        <FullCalendar
          plugins={[dayGridPlugin, interactionPlugin]}
          initialView="dayGridMonth"
          events={events}
          dateClick={handleDateClick}
          locale="es"

          buttonText={{
            today:    'Hoy',
            month:    'Mes',
            week:     'Semana',
            day:      'Día',
            list:     'Lista'
          }}
          
          headerToolbar={{
            left: 'prev,next today',
            center: 'title',
            right: 'dayGridMonth,dayGridWeek,dayGridDay'
          }}
          height="600px"
          eventColor="#3498db"
          eventDisplay="block"
        />
      </div>
    </div>
  );
};

export default Eventos;
