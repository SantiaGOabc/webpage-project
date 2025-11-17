import { useState } from 'react';
import MenuBar from './components/MenuBar.jsx';
import Login from './components/Login.jsx';
import Register from './components/Register.jsx';
import Home from './pages/Home.jsx';
import Crear from './pages/Crear.jsx';
import Contactos from './pages/Contactos.jsx';
import Servicios from './pages/Servicios.jsx';
import Acerca from './pages/Acerca.jsx';
import ProtectedRoute from './router/ProtectedRoute.jsx';

function App() {
  const [page, setPage] = useState('inicio');

  const renderPage = () => {
    switch (page) {
      case 'inicio': return <Home />;
      case 'crear': 
        return (
          <ProtectedRoute>
            <Crear />
          </ProtectedRoute>
        );
      case 'contactos': return <Contactos />;
      case 'servicios': return <Servicios />;
      case 'acerca': return <Acerca />;
      case 'login': return <Login setPage={setPage} />;
      case 'register': return <Register setPage={setPage} />;
      default: return <Home />;
    }
  };

  return (
    <div>
      <MenuBar setPage={setPage} />
      <div style={{ padding: '20px' }}>
        {renderPage()}
      </div>
    </div>
  );
}

export default App;
