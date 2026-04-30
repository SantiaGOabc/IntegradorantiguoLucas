const express = require('express');
const router = express.Router();
const ReservaMisa = require('../models/ReservaMisa');

// Obtener todas las reservas
router.get('/', async (req, res) => {
  try {
    const reservas = await ReservaMisa.obtenerTodas();
    res.json(reservas);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al obtener las reservas de misas' });
  }
});

// Crear una nueva reserva
router.post('/', async (req, res) => {
  try {
    const { iglesia_id, user_id, nombre_difunto, fecha, intencion, monto } = req.body;

    if (!iglesia_id || !user_id || !nombre_difunto || !fecha) {
      return res.status(400).json({ error: 'Faltan datos obligatorios' });
    }

    const disponible = await ReservaMisa.verificarDisponibilidad(iglesia_id, fecha);
    if (!disponible) return res.status(400).json({ error: 'Ya hay una misa reservada en esa hora.' });

    const horario = await ReservaMisa.obtenerHorarioIglesia(iglesia_id);
    if (!ReservaMisa.validarHora(fecha, horario))
      return res.status(400).json({ error: 'La hora seleccionada está fuera del horario de la iglesia.' });

    const id = await ReservaMisa.crear({ iglesia_id, user_id, nombre_difunto, fecha, intencion, monto });
    res.json({ message: 'Reserva de misa creada correctamente', id });

  } catch (error) {
    console.error('Error al crear la reserva:', error); // <--- esto te dice el fallo exacto
    res.status(500).json({ error: 'Error al crear la reserva' });
  }
});


// Marcar como pagado
router.put('/:id/pagar', async (req, res) => {
  try {
    await ReservaMisa.marcarPagado(req.params.id);
    res.json({ message: 'Pago confirmado' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al actualizar el estado de pago' });
  }
});

module.exports = router;
