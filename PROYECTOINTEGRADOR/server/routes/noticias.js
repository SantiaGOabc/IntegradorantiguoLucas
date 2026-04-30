const express = require('express');
const router = express.Router();
const pool = require('../config/database');

// GET /api/noticias
exports.getNoticias = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM noticias ORDER BY fecha DESC');
    res.json(rows);
  } catch (error) {
    console.error('❌ Error obteniendo noticias:', error);
    res.status(500).json({ error: error.message });
  }
};

// GET /api/noticias/:id
exports.getNoticiaById = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM noticias WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Noticia no encontrada' });
    res.json(rows[0]);
  } catch (error) {
    console.error(' Error obteniendo noticia:', error);
    res.status(500).json({ error: error.message });
  }
};

// POST /api/noticias
exports.createNoticia = async (req, res) => {
  try {
    const { titulo, resumen, contenido, url } = req.body;

    if (!titulo || !contenido) {
      return res.status(400).json({ error: 'Título y contenido son requeridos' });
    }

    const [result] = await pool.query(
      'INSERT INTO noticias (titulo, resumen, contenido, url) VALUES (?, ?, ?, ?)',
      [titulo, resumen || '', contenido, url || null]
    );

    res.status(201).json({
      id: result.insertId,
      message: ' Noticia creada exitosamente',
      titulo,
      resumen,
      contenido,
      url
    });
  } catch (error) {
    console.error('Error creando noticia:', error);
    res.status(500).json({ error: error.message });
  }
};

// PUT /api/noticias/:id
exports.updateNoticia = async (req, res) => {
  try {
    const { titulo, resumen, contenido, url } = req.body;

    await pool.query(
      'UPDATE noticias SET titulo=?, resumen=?, contenido=?, url=? WHERE id=?',
      [titulo, resumen, contenido, url, req.params.id]
    );

    res.json({
      id: req.params.id,
      message: ' Noticia actualizada exitosamente',
      titulo,
      resumen,
      contenido,
      url
    });
  } catch (error) {
    console.error('Error actualizando noticia:', error);
    res.status(500).json({ error: error.message });
  }
};

// DELETE /api/noticias/:id
exports.deleteNoticia = async (req, res) => {
  try {
    await pool.query('DELETE FROM noticias WHERE id=?', [req.params.id]);
    res.json({ message: ' Noticia eliminada exitosamente' });
  } catch (error) {
    console.error(' Error eliminando noticia:', error);
    res.status(500).json({ error: error.message });
  }
};

// Rutas
router.get('/', exports.getNoticias);
router.get('/:id', exports.getNoticiaById);
router.post('/', exports.createNoticia);
router.put('/:id', exports.updateNoticia);
router.delete('/:id', exports.deleteNoticia);

module.exports = router;