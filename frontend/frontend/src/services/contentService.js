import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:4002', // <- Gateway
});

// Obtener todos los contenidos
export const getContents = async () => {
  const token = localStorage.getItem('accessToken');
  const res = await api.get('/contents', {
    headers: { Authorization: `Bearer ${token}` }
  });
  return res.data.contents;
};

// Obtener contenidos por categoría
export const getContentsByCategory = async (categoria) => {
  const token = localStorage.getItem('accessToken');
  const res = await api.get(`/contents/${categoria}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return res.data.contents;
};

// Crear contenido (con imagen)
export const createContent = async (contentData, imagenFile) => {
  const token = localStorage.getItem('accessToken');
  const formData = new FormData();
  formData.append('titulo', contentData.titulo);
  formData.append('descripcion', contentData.descripcion);
  formData.append('categoria', contentData.categoria);
  if (imagenFile) {
    formData.append('imagen', imagenFile);
  }

  const res = await api.post('/contents', formData, {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'multipart/form-data'
    }
  });

  return res.data;
};
