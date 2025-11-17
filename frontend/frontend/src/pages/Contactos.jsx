import React, { useEffect, useState } from 'react';
import { getContentsByCategory } from '../services/contentService';
import './Contactos.css';

export default function Contactos() {
  const [contents, setContents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;

    const fetchContents = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await getContentsByCategory('contactos');
        if (!mounted) return;
        setContents(data || []);
      } catch (err) {
        const message =
          err?.response?.status === 401
            ? 'No autorizado. Inicia sesión.'
            : err?.response?.status === 403
            ? 'Acceso denegado. Token inválido o expirado.'
            : 'Error al cargar contactos.';
        setError(message);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchContents();

    return () => {
      mounted = false;
    };
  }, []);

  if (loading) {
    return <div className="contents-root"><p>Cargando contactos...</p></div>;
  }

  if (error) {
    return (
      <div className="contents-root">
        <div className="error-box">{error}</div>
      </div>
    );
  }

  return (
    <div className="contents-root">
      <h2>Contactos</h2>

      {contents.length === 0 ? (
        <div className="empty">No hay contactos disponibles.</div>
      ) : (
        <ul className="contents-list">
          {contents.map((c) => (
            <li key={c.id} className="content-item">
              <div className="content-header">
                <strong className="content-title">{c.titulo || 'Sin título'}</strong>
                <span className="content-category">{c.categoria || 'Sin categoría'}</span>
              </div>
              {c.descripcion && <p className="content-desc">{c.descripcion}</p>}
              {c.imagen && (
                <img
                  src={`http://localhost:4002/uploads/${c.imagen}`}
                  alt={c.titulo}
                  style={{ maxWidth: '200px', marginTop: '10px' }}
                />
              )}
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