import React, { useEffect, useState } from 'react';
import {jwtDecode} from 'jwt-decode';
import { getContents, createContent } from '../services/contentService';
import './Crear.css';

export default function Crear() {
  const [contents, setContents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [newContent, setNewContent] = useState({ titulo: '', descripcion: '', categoria: '' });
  const [imagenFile, setImagenFile] = useState(null);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      try {
        const decoded = jwtDecode(token);
        if (decoded.rol === 'admin') setIsAdmin(true);
      } catch (err) {
        console.error('Token inválido', err);
      }
    }

    const fetchContents = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await getContents();
        setContents(data || []);
      } catch (err) {
        setError('Error al cargar contenidos.');
      } finally {
        setLoading(false);
      }
    };

    fetchContents();
  }, []);

  const handleCreateContent = async (e) => {
    e.preventDefault();
    if (!newContent.titulo || !newContent.categoria) {
      setError('Título y categoría son requeridos.');
      return;
    }
    setCreating(true);
    setError('');
    try {
      await createContent(newContent, imagenFile);
      const data = await getContents();
      setContents(data || []);
      setNewContent({ titulo: '', descripcion: '', categoria: '' });
      setImagenFile(null);
    } catch (err) {
      setError(err.response?.data?.error || 'Error al crear contenido.');
    } finally {
      setCreating(false);
    }
  };

  if (!isAdmin) return <div className="contents-root"><p>No tienes permisos para acceder a esta página.</p></div>;
  if (loading) return <div className="contents-root"><p>Cargando contenidos...</p></div>;

  return (
    <div className="contents-root">
      <h2>Crear Contenido</h2>
      {error && <div className="error-box">{error}</div>}

      <form onSubmit={handleCreateContent} className="create-form">
        <div>
          <label>Título:</label>
          <input
            type="text"
            value={newContent.titulo}
            onChange={(e) => setNewContent({ ...newContent, titulo: e.target.value })}
            required
          />
        </div>
        <div>
          <label>Descripción:</label>
          <textarea
            value={newContent.descripcion}
            onChange={(e) => setNewContent({ ...newContent, descripcion: e.target.value })}
          />
        </div>
        <div>
          <label>Categoría:</label>
          <select
            value={newContent.categoria}
            onChange={(e) => setNewContent({ ...newContent, categoria: e.target.value })}
            required
          >
            <option value="">Selecciona una categoría</option>
            <option value="contenido">Contenido</option>
            <option value="servicios">Servicios</option>
            <option value="contactos">Contactos</option>
            <option value="acerca">Acerca de</option>
          </select>
        </div>
        {newContent.categoria === 'servicios' && (
          <div>
            <label>Imagen del Servicio:</label>
            <input type="file" accept="image/*" onChange={(e) => setImagenFile(e.target.files[0])} />
          </div>
        )}
        <button type="submit" disabled={creating}>
          {creating ? 'Creando...' : 'Crear Contenido'}
        </button>
      </form>

      <h3>Contenidos Existentes</h3>
      {contents.length === 0 ? (
        <div className="empty">No hay contenidos disponibles.</div>
      ) : (
        <ul className="contents-list">
          {contents.map((c) => (
            <li key={c.id} className="content-item">
              <div className="content-header">
                <strong className="content-title">{c.titulo || 'Sin título'}</strong>
                <span className="content-category">{c.categoria || 'Sin categoría'}</span>
              </div>
              {c.descripcion && <p className="content-desc">{c.descripcion}</p>}
              {c.imagen && <img src={`http://localhost:4002/uploads/${c.imagen}`} alt={c.titulo} style={{ maxWidth: '200px' }} />}
              <div className="content-meta">
                <small>Creado por: {c.user_id || 'desconocido'}</small>
                <small>{c.created_at ? new Date(c.created_at).toLocaleString() : ''}</small>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
