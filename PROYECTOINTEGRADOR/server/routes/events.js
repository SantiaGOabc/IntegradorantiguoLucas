const express = require('express');
const pool = require('../config/database');
const router = express.Router();

// GET /api/events
exports.getEvents = async (req, res) => {
  try {
    console.log('📅 Obteniendo eventos...');
    const [events] = await pool.query('SELECT * FROM eventos ORDER BY fecha_inicio ASC');
    res.json(events);
  } catch (error) {
    console.error('❌ Error obteniendo eventos:', error);
    res.status(500).json({ error: error.message });
  }
};

// POST /api/events
exports.createEvent = async (req, res) => {
  try {
    const { title, start, end, description, tipo, location, repeat } = req.body;

    if (!title || !start) {
      return res.status(400).json({ error: 'Título y fecha de inicio son requeridos' });
    }

    const [result] = await pool.query(
      `INSERT INTO eventos (titulo, descripcion, fecha_inicio, fecha_fin, lugar, tipo, user_id, repetir)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        title,
        description || '',
        start,
        end || null,
        location || '',
        tipo || 'culto',
        1, // user_id fijo (admin)
        repeat || 'ninguna'
      ]
    );

    res.status(201).json({
      id: result.insertId,
      message: '✅ Evento creado exitosamente',
      title,
      start,
      end
    });
  } catch (error) {
    console.error('❌ Error creando evento:', error);
    res.status(500).json({ error: error.message });
  }
};

// Rutas
router.get('/', exports.getEvents);
router.post('/', exports.createEvent);

module.exports = router;