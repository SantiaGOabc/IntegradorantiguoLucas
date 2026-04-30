const express = require('express');
const pool = require('../config/database');
const router = express.Router();

// GET /api/ubicaciones
exports.getUbicaciones = async (req, res) => {
  try {
    const [ubicaciones] = await pool.query('SELECT * FROM ubicaciones ORDER BY created_at DESC');
    res.json(ubicaciones);
  } catch (error) {
    console.error('❌ Error obteniendo ubicaciones:', error);
    res.status(500).json({ error: error.message });
  }
};

// GET /api/ubicaciones/:id
exports.getUbicacionById = async (req, res) => {
  try {
    const [ubicaciones] = await pool.query('SELECT * FROM ubicaciones WHERE id = ?', [req.params.id]);
    if (ubicaciones.length === 0) return res.status(404).json({ error: 'Ubicación no encontrada' });
    res.json(ubicaciones[0]);
  } catch (error) {
    console.error('❌ Error obteniendo ubicación:', error);
    res.status(500).json({ error: error.message });
  }
};

// POST /api/ubicaciones
exports.createUbicacion = async (req, res) => {
  try {
    const { nombre, direccion, latitud, longitud, tipo, descripcion, telefono, horario_inicio, horario_fin } = req.body;

    if (!nombre || !latitud || !longitud) {
      return res.status(400).json({ error: 'Nombre, latitud y longitud son requeridos' });
    }

    const [result] = await pool.query(
      `INSERT INTO ubicaciones 
       (nombre, direccion, latitud, longitud, tipo, descripcion, telefono, horario_inicio, horario_fin) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [nombre, direccion, latitud, longitud, tipo || 'Otro', descripcion, telefono, horario_inicio, horario_fin]
    );

    res.status(201).json({
      id: result.insertId,
      message: '✅ Ubicación creada exitosamente'
    });
  } catch (error) {
    console.error('❌ Error creando ubicación:', error);
    res.status(500).json({ error: error.message });
  }
};

// PUT /api/ubicaciones/:id
exports.updateUbicacion = async (req, res) => {
  try {
    const { nombre, direccion, latitud, longitud, tipo, descripcion, telefono, horario_inicio, horario_fin } = req.body;

    const [result] = await pool.query(
      `UPDATE ubicaciones 
       SET nombre=?, direccion=?, latitud=?, longitud=?, tipo=?, descripcion=?, telefono=?, horario_inicio=?, horario_fin=? 
       WHERE id=?`,
      [nombre, direccion, latitud, longitud, tipo, descripcion, telefono, horario_inicio, horario_fin, req.params.id]
    );

    if (result.affectedRows === 0) return res.status(404).json({ error: 'Ubicación no encontrada' });

    res.json({ message: '✅ Ubicación actualizada exitosamente' });
  } catch (error) {
    console.error('❌ Error actualizando ubicación:', error);
    res.status(500).json({ error: error.message });
  }
};

// DELETE /api/ubicaciones/:id
exports.deleteUbicacion = async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM ubicaciones WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Ubicación no encontrada' });
    res.json({ message: '🗑️ Ubicación eliminada exitosamente' });
  } catch (error) {
    console.error('❌ Error eliminando ubicación:', error);
    res.status(500).json({ error: error.message });
  }
};

// Rutas
router.get('/', exports.getUbicaciones);
router.get('/:id', exports.getUbicacionById);
router.post('/', exports.createUbicacion);
router.put('/:id', exports.updateUbicacion);
router.delete('/:id', exports.deleteUbicacion);

module.exports = router;