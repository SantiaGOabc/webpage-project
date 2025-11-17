import { useState } from 'react';
import { login } from '../services/authService';
import './Login.css';


export default function Login({ setPage }) {
const [email, setEmail] = useState('');
const [password, setPassword] = useState('');
const [error, setError] = useState('');


const handleLogin = async (e) => {
e.preventDefault();
try {
const data = await login(email, password);
localStorage.setItem('accessToken', data.accessToken);
setPage('inicio');
} catch (err) {
setError('Credenciales incorrectas');
}
};


return (
<div className="form-container">
<h2>Iniciar Sesión</h2>
{error && <p className="error">{error}</p>}


<form onSubmit={handleLogin}>
<input
type="email"
placeholder="Email"
value={email}
onChange={(e) => setEmail(e.target.value)}
/>
<input
type="password"
placeholder="Contraseña"
value={password}
onChange={(e) => setPassword(e.target.value)}
/>
<button type="submit">Ingresar</button>
</form>


<p>
¿No tienes cuenta?
<span onClick={() => setPage('register')} className="link"> Regístrate</span>
</p>
</div>
);
}