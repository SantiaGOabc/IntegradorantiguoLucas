const pool = require('../config/database');

// Crear anuncio
exports.crearAnuncio = async (req, res) => {
  try {
    const { titulo, mensaje, usuario_id, fecha_expiracion } = req.body;

    const userIdFinal =
    usuario_id && usuario_id !== 0 && usuario_id !== "0" ? usuario_id : null;

    const [result] = await pool.query(
      `INSERT INTO anuncios (titulo, mensaje, usuario_id, fecha_expiracion) 
       VALUES (?, ?, ?, ?)`,
      [titulo, mensaje, userIdFinal, fecha_expiracion || null]
    );

    res.status(201).json({ message: 'Anuncio creado con éxito', id: result.insertId });
  } catch (error) {
    console.error('Error al crear el anuncio:', error);
    res.status(500).json({ error: 'Error al crear el anuncio' });
  }
};

// Obtener todos los anuncios activos
exports.obtenerAnuncios = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT * FROM anuncios WHERE estado = 'activo' ORDER BY fecha_creacion DESC`
    );
    res.json(rows);
  } catch (error) {
    console.error('Error al obtener los anuncios:', error);
    res.status(500).json({ error: 'Error al obtener los anuncios' });
  }
};

// Desactivar anuncio (cambiar estado a "inactivo")
exports.desactivarAnuncio = async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query(`UPDATE anuncios SET estado = 'inactivo' WHERE id = ?`, [id]);
    res.json({ message: 'Anuncio desactivado' });
  } catch (error) {
    console.error('Error al desactivar el anuncio:', error);
    res.status(500).json({ error: 'Error al desactivar el anuncio' });
  }
};

// Eliminar anuncio
exports.eliminarAnuncio = async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query(`DELETE FROM anuncios WHERE id = ?`, [id]);
    res.json({ message: 'Anuncio eliminado correctamente' });
  } catch (error) {
    console.error('Error al eliminar el anuncio:', error);
    res.status(500).json({ error: 'Error al eliminar el anuncio' });
  }
};
    