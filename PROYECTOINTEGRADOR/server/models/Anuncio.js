const pool = require('../config/database');

const Anuncio = {
  async crear(data) {
    const { titulo, mensaje, usuario_id = null, fecha_expiracion = null, estado = 'activo' } = data;
    const [result] = await pool.query(
      `INSERT INTO anuncios (titulo, mensaje, usuario_id, fecha_expiracion, estado)
       VALUES (?, ?, ?, ?, ?)`,
      [titulo, mensaje, usuario_id, fecha_expiracion, estado]
    );
    return { id: result.insertId, ...data };
  },

  async obtenerTodos() {
    const [rows] = await pool.query(
      `SELECT a.*, u.name AS usuario
       FROM anuncios a
       LEFT JOIN users u ON a.usuario_id = u.id
       ORDER BY a.fecha_creacion DESC`
    );
    return rows;
  },

  async obtenerPorUsuario(usuario_id) {
    const [rows] = await pool.query(
      `SELECT a.*, u.name AS usuario
       FROM anuncios a
       LEFT JOIN users u ON a.usuario_id = u.id
       WHERE a.estado='activo' AND (a.usuario_id=? OR a.usuario_id IS NULL)
       ORDER BY a.fecha_creacion DESC`,
      [usuario_id]
    );
    return rows;
  },

  async obtenerPorId(id) {
    const [rows] = await pool.query(
      `SELECT a.*, u.name AS usuario
       FROM anuncios a
       LEFT JOIN users u ON a.usuario_id = u.id
       WHERE a.id=?`,
      [id]
    );
    return rows[0];
  },

  async actualizar(id, data) {
    const { titulo, mensaje, usuario_id = null, fecha_expiracion = null, estado = 'activo' } = data;
    await pool.query(
      `UPDATE anuncios 
       SET titulo=?, mensaje=?, usuario_id=?, fecha_expiracion=?, estado=? 
       WHERE id=?`,
      [titulo, mensaje, usuario_id, fecha_expiracion, estado, id]
    );
    return { id, ...data };
  },

  async cambiarEstado(id, estado) {
    await pool.query('UPDATE anuncios SET estado=? WHERE id=?', [estado, id]);
  },

  async eliminar(id) {
    await pool.query('DELETE FROM anuncios WHERE id=?', [id]);
  }
};

module.exports = Anuncio;
