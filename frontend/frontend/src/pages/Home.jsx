import React from 'react';
import './Home.css';

export default function Home() {
  const token = localStorage.getItem('accessToken');

  return (
    <div className="home">
      <div className="home-card">
        <h1>Bienvenido a MiWeb</h1>
        <p>
          Esta es la página principal. Desde aquí puedes navegar a Contenido, Servicios,
          Contactos y más usando la barra de menú.
        </p>

        <div className="home-cta">
          {token ? (
            <>
              <p className="status">🔒 Estás autenticado</p>
              <p className="hint">Ve a <strong>Contenido</strong> para ver el material protegido.</p>
            </>
          ) : (
            <>
              <p className="status">🔓 No estás autenticado</p>
              <p className="hint">Usá <strong>Login</strong> o <strong>Register</strong> en la barra de menú para acceder.</p>
            </>
          )}
        </div>

        <div className="home-footer">
          <small>Proyecto demo — backend: API Gateway / Auth / Content</small>
        </div>
      </div>
    </div>
  );
}
