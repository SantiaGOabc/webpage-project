import './MenuBar.css';

export default function MenuBar({ setPage }) {
  const logout = () => {
    localStorage.removeItem('accessToken');
    setPage('login');
  };

  return (
    <nav className="menu-bar">
      <h2 className="logo">MiWeb</h2>
      <ul>
        <li onClick={() => setPage('inicio')}>Inicio</li>
        <li onClick={() => setPage('crear')}>Crear</li> 
        <li onClick={() => setPage('servicios')}>Servicios</li>
        <li onClick={() => setPage('contactos')}>Contactos</li>
        <li onClick={() => setPage('acerca')}>Acerca de</li>
        <li onClick={() => setPage('login')} className="auth">Login</li>
        <li onClick={logout} className="logout">Salir</li>
      </ul>
    </nav>
  );
}