const db = require("../config/database");

exports.getLecturas = async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT * FROM lecturas_biblicas ORDER BY fecha DESC"
    );
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al obtener las lecturas" });
  }
};

exports.createLectura = async (req, res) => {
  const {
    fecha,
    titulo,
    color_liturgico,
    primera_lectura_cita,
    primera_lectura_texto,
    salmo_cita,
    salmo_texto,
    segunda_lectura_cita,
    segunda_lectura_texto,
    evangelio_cita,
    evangelio_texto,
  } = req.body;

  try {
    const query = `
      INSERT INTO lecturas_biblicas 
      (fecha, titulo, color_liturgico, primera_lectura_cita, primera_lectura_texto, salmo_cita, salmo_texto, segunda_lectura_cita, segunda_lectura_texto, evangelio_cita, evangelio_texto) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const values = [
      fecha,
      titulo,
      color_liturgico,
      primera_lectura_cita,
      primera_lectura_texto,
      salmo_cita,
      salmo_texto,
      segunda_lectura_cita,
      segunda_lectura_texto,
      evangelio_cita,
      evangelio_texto,
    ];

    await db.query(query, values);
    res.status(201).json({ message: "Lectura creada exitosamente" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al crear la lectura" });
  }
};
