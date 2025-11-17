export default function ProtectedRoute({ children }) {
const token = localStorage.getItem('accessToken');


if (!token) {
return <h3 style={{ padding: '20px' }}>No tienes acceso. Inicia sesión.</h3>;
}


return children;
}