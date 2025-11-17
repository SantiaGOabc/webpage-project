// api-gateway/index.js
const express = require('express');
const axios = require('axios');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100 // límite de 100 requests por ventana
});
app.use(limiter);

// URLs de los microservicios
const AUTH_SERVICE = process.env.AUTH_SERVICE_URL || 'http://localhost:4001';
const CONTENT_SERVICE = process.env.CONTENT_SERVICE_URL || 'http://localhost:4002';

// Helper: normaliza el header Authorization para que siempre sea "Bearer <token>"
function normalizeAuthHeader(incomingAuthHeader) {
  if (!incomingAuthHeader) return undefined;
  // Si ya viene con "Bearer " lo devolvemos tal cual
  if (typeof incomingAuthHeader === 'string' && incomingAuthHeader.trim().toLowerCase().startsWith('bearer ')) {
    return incomingAuthHeader;
  }
  // Si viene solo el token sin Bearer, lo normalizamos
  return `Bearer ${incomingAuthHeader.trim()}`;
}

// ================== AUTH ROUTES ==================

// Registro
app.post('/api/auth/register', async (req, res) => {
  try {
    // No logueamos la contraseña
    const { nombre, email, rol } = req.body;
    const bodyToSend = { nombre, email, password: req.body.password, rol }; 
    const response = await axios.post(`${AUTH_SERVICE}/register`, bodyToSend);
    res.status(response.status).json(response.data);
  } catch (error) {
    const status = error.response?.status || 500;
    const data = error.response?.data || { error: 'Error en el servicio de autenticación' };
    console.error('Gateway /register error:', error.message);
    res.status(status).json(data);
  }
});

// Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const response = await axios.post(`${AUTH_SERVICE}/login`, req.body);
    res.status(response.status || 200).json(response.data);
  } catch (error) {
    const status = error.response?.status || 500;
    const data = error.response?.data || { error: 'Error en el servicio de autenticación' };
    console.error('Gateway /login error:', error.message);
    res.status(status).json(data);
  }
});

// Refresh token
app.post('/api/auth/refresh', async (req, res) => {
  try {
    const response = await axios.post(`${AUTH_SERVICE}/refresh`, req.body);
    res.status(response.status || 200).json(response.data);
  } catch (error) {
    const status = error.response?.status || 500;
    const data = error.response?.data || { error: 'Error en el servicio de autenticación' };
    console.error('Gateway /refresh error:', error.message);
    res.status(status).json(data);
  }
});

// Logout (revocar refresh token)
app.post('/api/auth/logout', async (req, res) => {
  try {
    const response = await axios.post(`${AUTH_SERVICE}/logout`, req.body);
    res.status(response.status || 200).json(response.data);
  } catch (error) {
    const status = error.response?.status || 500;
    const data = error.response?.data || { error: 'Error en el servicio de autenticación' };
    console.error('Gateway /logout error:', error.message);
    res.status(status).json(data);
  }
});

// Verify token
app.post('/api/auth/verify', async (req, res) => {
  try {
    const response = await axios.post(`${AUTH_SERVICE}/verify`, req.body);
    res.status(response.status || 200).json(response.data);
  } catch (error) {
    const status = error.response?.status || 500;
    const data = error.response?.data || { error: 'Error en el servicio de autenticación' };
    console.error('Gateway /verify error:', error.message);
    res.status(status).json(data);
  }
});

// ================== CONTENT ROUTES ==================

// Obtener todos los contenidos
app.get('/api/contents', async (req, res) => {
  try {
    const incomingAuth = req.headers['authorization'];
    const normalized = normalizeAuthHeader(incomingAuth);
    const response = await axios.get(`${CONTENT_SERVICE}/contents`, {
      headers: normalized ? { authorization: normalized } : {}
    });
    res.status(response.status || 200).json(response.data);
  } catch (error) {
    const status = error.response?.status || 500;
    const data = error.response?.data || { error: 'Error en el servicio de contenidos' };
    console.error('Gateway GET /api/contents error:', error.message);
    res.status(status).json(data);
  }
});

// Obtener contenidos por categoría
app.get('/api/contents/:categoria', async (req, res) => {
  try {
    const incomingAuth = req.headers['authorization'];
    const normalized = normalizeAuthHeader(incomingAuth);
    const { categoria } = req.params;
    const response = await axios.get(`${CONTENT_SERVICE}/contents/${categoria}`, {
      headers: normalized ? { authorization: normalized } : {}
    });
    res.status(response.status || 200).json(response.data);
  } catch (error) {
    const status = error.response?.status || 500;
    const data = error.response?.data || { error: 'Error en el servicio de contenidos' };
    console.error('Gateway GET /api/contents/:categoria error:', error.message);
    res.status(status).json(data);
  }
});

// Crear contenido
app.post('/api/contents', async (req, res) => {
  try {
    const incomingAuth = req.headers['authorization'];
    const normalized = normalizeAuthHeader(incomingAuth);

    const response = await axios.post(`${CONTENT_SERVICE}/contents`, req.body, {
      headers: {
        ...req.headers, 
        authorization: normalized
      }
    });

    res.status(response.status || 201).json(response.data);
  } catch (error) {
    console.error('Gateway POST /api/contents error:', error.message, error.response?.data);
    const status = error.response?.status || 500;
    const data = error.response?.data || { error: 'Error en el servicio de contenidos' };
    res.status(status).json(data);
  }
});


// Actualizar contenido
app.put('/api/contents/:id', async (req, res) => {
  try {
    const incomingAuth = req.headers['authorization'];
    const normalized = normalizeAuthHeader(incomingAuth);
    const { id } = req.params;
    const response = await axios.put(`${CONTENT_SERVICE}/contents/${id}`, req.body, {
      headers: normalized ? { authorization: normalized } : {}
    });
    res.status(response.status || 200).json(response.data);
  } catch (error) {
    const status = error.response?.status || 500;
    const data = error.response?.data || { error: 'Error en el servicio de contenidos' };
    console.error('Gateway PUT /api/contents/:id error:', error.message);
    res.status(status).json(data);
  }
});

// Eliminar contenido
app.delete('/api/contents/:id', async (req, res) => {
  try {
    const incomingAuth = req.headers['authorization'];
    const normalized = normalizeAuthHeader(incomingAuth);
    const { id } = req.params;
    const response = await axios.delete(`${CONTENT_SERVICE}/contents/${id}`, {
      headers: normalized ? { authorization: normalized } : {}
    });
    res.status(response.status || 200).json(response.data);
  } catch (error) {
    const status = error.response?.status || 500;
    const data = error.response?.data || { error: 'Error en el servicio de contenidos' };
    console.error('Gateway DELETE /api/contents/:id error:', error.message);
    res.status(status).json(data);
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'API Gateway is running' });
});

app.listen(PORT, () => {
  console.log(` API Gateway running on port ${PORT}`);
});
