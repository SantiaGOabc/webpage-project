// backend/auth-service/init-db.js
const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');
require('dotenv').config();

async function initializeDatabase() {
  let connection;
  try {
    console.log('🔌 Conectando a MySQL...');
    
    // Primera conexión para crear la base de datos si no existe
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || 'doremifasollasiDo123.',
    });

    console.log('✅ Conectado a MySQL');

    // Crear base de datos si no existe
    await connection.query('CREATE DATABASE IF NOT EXISTS webpage_db');
    console.log('✅ Base de datos verificada/creada');

    // Cerrar la conexión inicial
    await connection.end();

    // Nueva conexión específicamente a la base de datos webpage_db
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || 'doremifasollasiDo123.',
      database: 'webpage_db' // Especificar la base de datos aquí
    });

    console.log('✅ Conectado a la base de datos webpage_db');

    // Crear tabla de usuarios
    await connection.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        nombre VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        rol VARCHAR(50) DEFAULT 'user',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Tabla de usuarios verificada/creada');

    // Verificar si existe el usuario de prueba
    const [users] = await connection.execute('SELECT * FROM users WHERE email = ?', ['admin@test.com']);
    
    if (users.length === 0) {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      
      await connection.execute(
        'INSERT INTO users (nombre, email, password, rol) VALUES (?, ?, ?, ?)',
        ['Admin Test', 'admin@test.com', hashedPassword, 'admin']
      );
      console.log('✅ Usuario de prueba creado: admin@test.com / admin123');
    } else {
      console.log('✅ Usuario de prueba ya existe');
    }

    // Mostrar todos los usuarios
    const [allUsers] = await connection.execute('SELECT id, nombre, email, rol FROM users');
    console.log('📊 Usuarios en la base de datos:');
    allUsers.forEach(user => {
      console.log(`   - ${user.nombre} (${user.email}) - ${user.rol}`);
    });

    console.log('🎉 Base de datos inicializada correctamente');

  } catch (error) {
    console.error('❌ Error inicializando base de datos:', error);
    console.error('Detalles del error:', error.message);
    
    // Información adicional para debug
    if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.error('❌ Error de acceso a MySQL. Verifica usuario/contraseña.');
    } else if (error.code === 'ECONNREFUSED') {
      console.error('❌ No se puede conectar a MySQL. ¿Está el servicio ejecutándose?');
    }
  } finally {
    if (connection) {
      await connection.end();
      console.log('🔌 Conexión cerrada');
    }
  }
}

// Solo ejecutar si se llama directamente
if (require.main === module) {
  initializeDatabase();
}

module.exports = { initializeDatabase };