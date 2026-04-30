const pool = require('../config/database');

const ReservaMisa = {
  async crear(data) {
    const { iglesia_id, user_id, nombre_difunto, fecha, intencion, monto } = data;

    const [result] = await pool.query(
      `INSERT INTO reservas_misas 
       (iglesia_id, user_id, nombre_difunto, fecha, intencion, monto, estado_pago)
       VALUES (?, ?, ?, ?, ?, ?, 'pendiente')`,
      [iglesia_id, user_id, nombre_difunto, fecha, intencion, monto || 0.00]
    );

    return result.insertId;
  },

  async obtenerTodas() {
    const [rows] = await pool.query(`
      SELECT r.*, u.nombre AS iglesia, us.name AS solicitante
      FROM reservas_misas r
      JOIN ubicaciones u ON r.iglesia_id = u.id
      JOIN users us ON r.user_id = us.id
      ORDER BY r.fecha DESC
    `);
    return rows;
  },

  async marcarPagado(id) {
    await pool.query('UPDATE reservas_misas SET estado_pago = "pagado" WHERE id = ?', [id]);
  },

  async verificarDisponibilidad(iglesia_id, fecha) {
    const [rows] = await pool.query(
      `SELECT * FROM reservas_misas 
       WHERE iglesia_id = ? 
       AND ABS(TIMESTAMPDIFF(MINUTE, fecha, ?)) < 60`,
      [iglesia_id, fecha]
    );
    return rows.length === 0;
  },

  async obtenerHorarioIglesia(iglesia_id) {
    const [rows] = await pool.query(
      'SELECT horario_inicio, horario_fin FROM ubicaciones WHERE id = ?',
      [iglesia_id]
    );

    if (!rows.length) throw new Error('Iglesia no encontrada');

    return rows[0];
  },

  validarHora(fecha, horario) {
    const fechaReserva = new Date(fecha);
    const horaReserva = fechaReserva.getHours().toString().padStart(2, '0') + ':' +
                        fechaReserva.getMinutes().toString().padStart(2, '0');
    return horaReserva >= horario.horario_inicio && horaReserva <= horario.horario_fin;
  }
};

module.exports = ReservaMisa;
