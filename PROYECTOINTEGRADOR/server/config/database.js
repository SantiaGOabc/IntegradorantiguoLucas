const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root', 
  password: process.env.DB_PASSWORD || '1234',
  database: process.env.DB_NAME || 'iglesia',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Función mejorada para probar conexión
const testConnection = async () => {
  try {
    const connection = await pool.getConnection();
    console.log('✅ Conectado a MySQL correctamente');
    
    // Probar consulta simple
    const [result] = await connection.query('SELECT 1 + 1 as test');
    console.log('✅ Query de prueba exitosa');
    
    connection.release();
    return true;
  } catch (error) {
    console.error('❌ Error conectando a MySQL:', error.message);
    console.error('🔍 Configuración usada:', {
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      database: process.env.DB_NAME,
      hasPassword: !!process.env.DB_PASSWORD
    });
    return false;
  }
};

// Probar conexión al iniciar
testConnection();

module.exports = pool;