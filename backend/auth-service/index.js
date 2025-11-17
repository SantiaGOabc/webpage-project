// auth-service/index.js
const express = require('express');
const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 4001;
const JWT_SECRET = process.env.JWT_SECRET || 'tu_super_secreto_jwt_2024';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'tu_refresh_secreto_jwt_2024';

// Configuración de la base de datos
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'doremifasollasiDo123.',
  database: process.env.DB_NAME || 'webpage_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

const pool = mysql.createPool(dbConfig);

// Verificar conexión a la base de datos
pool.getConnection()
  .then(connection => {
    console.log('Conectado a la base de datos MySQL -', dbConfig.database);
    connection.release();
  })
  .catch(error => {
    console.error('Error conectando a la base de datos:', error);
    if (error.code === 'ER_BAD_DB_ERROR') {
      console.error('La base de datos no existe. Ejecuta el script de inicialización.');
    }
  });

// Generar tokens
const generateTokens = (user) => {
  const accessToken = jwt.sign(
    { id: user.id, email: user.email, rol: user.rol },
    JWT_SECRET,
    { expiresIn: '15m' }
  );

  const refreshToken = jwt.sign(
    { id: user.id },
    JWT_REFRESH_SECRET,
    { expiresIn: '7d' }
  );

  return { accessToken, refreshToken };
};

// REGISTRO
app.post('/register', async (req, res) => {
  try {
    const { nombre, email, password, rol = 'user' } = req.body;

    if (!nombre || !email || !password) {
      return res.status(400).json({ error: 'Todos los campos son requeridos' });
    }

    const connection = await pool.getConnection();

    // Verificar si el usuario ya existe
    const [existingUsers] = await connection.query(
      'SELECT id FROM users WHERE email = ?',
      [email]
    );

    if (existingUsers.length > 0) {
      connection.release();
      return res.status(400).json({ error: 'El email ya está registrado' });
    }

    // Hash de la contraseña
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insertar usuario
    const [result] = await connection.query(
      'INSERT INTO users (nombre, email, password, rol) VALUES (?, ?, ?, ?)',
      [nombre, email, hashedPassword, rol]
    );

    connection.release();

    res.status(201).json({
      message: 'Usuario registrado exitosamente',
      userId: result.insertId
    });
  } catch (error) {
    console.error('Error en /register:', error);
    res.status(500).json({ error: 'Error al registrar usuario' });
  }
});

// LOGIN
app.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email y contraseña son requeridos' });
    }

    const connection = await pool.getConnection();

    const [users] = await connection.query(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );

    if (users.length === 0) {
      connection.release();
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    const user = users[0];

    const isValidPassword = await bcrypt.compare(password, user.password);

    if (!isValidPassword) {
      connection.release();
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    // Generar tokens
    const { accessToken, refreshToken } = generateTokens(user);

    // Guardar refresh token en BD (persistencia simple)
    await connection.query(
      'INSERT INTO refresh_tokens (token, user_id) VALUES (?, ?)',
      [refreshToken, user.id]
    );

    connection.release();

    res.json({
      message: 'Login exitoso',
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        nombre: user.nombre,
        email: user.email,
        rol: user.rol
      }
    });
  } catch (error) {
    console.error('Error en /login:', error);
    res.status(500).json({ error: 'Error al iniciar sesión' });
  }
});

// REFRESH (rota refresh tokens)
app.post('/refresh', async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return res.status(400).json({ error: 'Refresh token requerido' });

    // Verificar firma
    let payload;
    try {
      payload = jwt.verify(refreshToken, JWT_REFRESH_SECRET);
    } catch (err) {
      return res.status(403).json({ error: 'Refresh token inválido' });
    }

    const connection = await pool.getConnection();
    // Verificar que el token esté registrado (no revocado)
    const [rows] = await connection.query('SELECT id FROM refresh_tokens WHERE token = ?', [refreshToken]);

    if (rows.length === 0) {
      connection.release();
      return res.status(403).json({ error: 'Refresh token no encontrado o revocado' });
    }

    // Obtener usuario
    const [users] = await connection.query('SELECT * FROM users WHERE id = ?', [payload.id]);
    if (users.length === 0) {
      connection.release();
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    const user = users[0];
    await connection.query('DELETE FROM refresh_tokens WHERE token = ?', [refreshToken]);
    const { accessToken: newAccessToken, refreshToken: newRefreshToken } = generateTokens(user);
    await connection.query('INSERT INTO refresh_tokens (token, user_id) VALUES (?, ?)', [newRefreshToken, user.id]);

    connection.release();

    res.json({ accessToken: newAccessToken, refreshToken: newRefreshToken });
  } catch (error) {
    console.error('Error en /refresh:', error);
    res.status(500).json({ error: 'Error procesando refresh token' });
  }
});

// LOGOUT (revocar refresh token)
app.post('/logout', async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return res.status(400).json({ error: 'Refresh token requerido' });

    const connection = await pool.getConnection();
    await connection.query('DELETE FROM refresh_tokens WHERE token = ?', [refreshToken]);
    connection.release();

    res.json({ message: 'Logout exitoso, refresh token revocado' });
  } catch (error) {
    console.error('Error en /logout:', error);
    res.status(500).json({ error: 'Error al cerrar sesión' });
  }
});

// Verificación básica de token de acceso (solo para debug/cliente)
app.post('/verify', (req, res) => {
  const { token } = req.body;
  if (!token) return res.status(400).json({ error: 'Token requerido' });

  jwt.verify(token, JWT_SECRET, (err, payload) => {
    if (err) return res.status(403).json({ error: 'Token inválido' });
    res.json({ valid: true, payload });
  });
});

// Health check
app.get('/health', async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [users] = await connection.query('SELECT COUNT(*) as count FROM users');
    const [tokens] = await connection.query('SELECT COUNT(*) as count FROM refresh_tokens');
    connection.release();

    res.json({
      status: 'OK',
      database: 'Connected',
      totalUsers: users[0].count,
      storedRefreshTokens: tokens[0].count
    });
  } catch (error) {
    console.error('Error en /health:', error);
    res.status(500).json({ status: 'Error', error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Auth Service running on port ${PORT}`);
  console.log(`Health check available at: http://localhost:${PORT}/health`);
});
