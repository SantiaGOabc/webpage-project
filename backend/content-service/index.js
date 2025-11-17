const express = require('express');
const mysql = require('mysql2/promise');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const multer = require('multer'); 
const path = require('path'); 
require('dotenv').config();
const fs = require('fs');

const app = express();
app.use(cors());
app.use(express.json());

const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configuración de multer para subir imágenes
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/'); // Carpeta donde se guardan las imágenes
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname)); // Nombre único
  }
});
const upload = multer({ storage: storage });

const PORT = process.env.PORT || 4002;
const JWT_SECRET = process.env.JWT_SECRET || 'tu_super_secreto_jwt_2024';

// Configuración de la base de datos
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'doremifasollasiDo123.',
  database: process.env.DB_NAME || 'webpage_db'
};

const pool = mysql.createPool(dbConfig);

// Middleware de autenticación robusto
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];

  if (!authHeader) {
    return res.status(401).json({ error: 'Authorization header requerido' });
  }

  if (typeof authHeader !== 'string' || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Formato de token inválido. Debe ser "Bearer <token>"' });
  }

  const token = authHeader.split(' ')[1];
  if (!token) {
    return res.status(401).json({ error: 'Token requerido' });
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  } catch (err) {
    return res.status(403).json({ error: 'Token inválido' });
  }
};

// OBTENER TODOS LOS CONTENIDOS
app.get('/contents', authenticateToken, async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [contents] = await connection.query('SELECT * FROM contents ORDER BY created_at DESC');
    connection.release();

    res.json({ contents });
  } catch (error) {
    console.error('Error al obtener contenidos:', error);
    res.status(500).json({ error: 'Error al obtener contenidos' });
  }
});

// OBTENER CONTENIDOS POR CATEGORÍA
app.get('/contents/:categoria', authenticateToken, async (req, res) => {
  try {
    const { categoria } = req.params;
    const connection = await pool.getConnection();

    const [contents] = await connection.query(
      'SELECT * FROM contents WHERE categoria = ? ORDER BY created_at DESC',
      [categoria]
    );

    connection.release();

    res.json({ contents });
  } catch (error) {
    console.error('Error al obtener contenidos por categoría:', error);
    res.status(500).json({ error: 'Error al obtener contenidos' });
  }
});

app.post('/contents', authenticateToken, upload.single('imagen'), async (req, res) => {
  try {
    console.log('REQ.BODY:', req.body);
    console.log('REQ.FILE:', req.file);
    console.log('REQ.USER:', req.user);

    if (req.user.rol !== 'admin') {
      return res.status(403).json({ error: 'No tienes permisos para crear contenido' });
    }

    const { titulo, descripcion, categoria } = req.body;
    const imagen = req.file ? req.file.filename : null;

    if (!titulo || !categoria) {
      return res.status(400).json({ error: 'Título y categoría son requeridos' });
    }

    const connection = await pool.getConnection();

    const [result] = await connection.query(
      'INSERT INTO contents (titulo, descripcion, categoria, imagen, user_id) VALUES (?, ?, ?, ?, ?)',
      [titulo, descripcion, categoria, imagen, req.user.id]
    );

    connection.release();

    res.status(201).json({
      message: 'Contenido creado exitosamente',
      contentId: result.insertId
    });
  } catch (error) {
    console.error('Error al crear contenido:', error); // <- aquí verá el error exacto
    res.status(500).json({ error: 'Error al crear contenido' });
  }
});



// ACTUALIZAR CONTENIDO (solo admin) - Actualizado para manejar imagen
app.put('/contents/:id', authenticateToken, upload.single('imagen'), async (req, res) => {
  try {
    if (req.user.rol !== 'admin') {
      return res.status(403).json({ error: 'No tienes permisos para actualizar contenido' });
    }

    const { id } = req.params;
    const { titulo, descripcion, categoria } = req.body;
    const imagen = req.file ? req.file.filename : null;

    const connection = await pool.getConnection();

    const [result] = await connection.query(
      'UPDATE contents SET titulo = ?, descripcion = ?, categoria = ?, imagen = ? WHERE id = ?',
      [titulo, descripcion, categoria, imagen, id]
    );

    connection.release();

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Contenido no encontrado' });
    }

    res.json({ message: 'Contenido actualizado exitosamente' });
  } catch (error) {
    console.error('Error al actualizar contenido:', error);
    res.status(500).json({ error: 'Error al actualizar contenido' });
  }
});

// ELIMINAR CONTENIDO (solo admin)
app.delete('/contents/:id', authenticateToken, async (req, res) => {
  try {
    if (req.user.rol !== 'admin') {
      return res.status(403).json({ error: 'No tienes permisos para eliminar contenido' });
    }

    const { id } = req.params;
    const connection = await pool.getConnection();

    const [result] = await connection.query('DELETE FROM contents WHERE id = ?', [id]);

    connection.release();

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Contenido no encontrado' });
    }

    res.json({ message: 'Contenido eliminado exitosamente' });
  } catch (error) {
    console.error('Error al eliminar contenido:', error);
    res.status(500).json({ error: 'Error al eliminar contenido' });
  }
});

// Servir imágenes estáticas
app.use('/uploads', express.static('uploads'));

app.listen(PORT, () => {
  console.log(`Content Service running on port ${PORT}`);
});