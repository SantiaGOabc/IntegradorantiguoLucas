const express = require('express');
const pool = require('../config/database');
const router = express.Router();

// GET /api/contacts
exports.getContacts = async (req, res) => {
  try {
    console.log('Obteniendo contactos...');
    const [contacts] = await pool.query('SELECT * FROM contactos ORDER BY id DESC');
    res.json(contacts);
  } catch (error) {
    console.error('Error obteniendo contactos:', error);
    res.status(500).json({ error: error.message });
  }
};

// POST /api/contacts
exports.createContact = async (req, res) => {
  try {
    const { nombre, telefono, email, tipo } = req.body;
    if (!nombre || !telefono) {
      return res.status(400).json({ error: 'Nombre y teléfono son requeridos' });
    }
    const [result] = await pool.query(
      'INSERT INTO contactos (nombre, telefono, email, tipo) VALUES (?, ?, ?, ?)',
      [nombre, telefono, email || null, tipo || 'miembro']
    );
    res.status(201).json({
      id: result.insertId,
      message: 'Contacto creado exitosamente',
      nombre,
      telefono,
      email,
      tipo
    });
  } catch (error) {
    console.error('Error creando contacto:', error);
    res.status(500).json({ error: error.message });
  }
};

// DELETE /api/contacts/:id
exports.deleteContact = async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM contactos WHERE id = ?', [id]);
    res.json({ message: 'Contacto eliminado exitosamente' });
  } catch (error) {
    console.error('Error eliminando contacto:', error);
    res.status(500).json({ error: error.message });
  }
};

// Rutas
router.get('/', exports.getContacts);
router.post('/', exports.createContact);
router.delete('/:id', exports.deleteContact);

module.exports = router;