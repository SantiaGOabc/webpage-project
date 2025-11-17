import { useState } from 'react';
import { register } from '../services/authService';
import './Register.css';


export default function Register({ setPage }) {
const [nombre, setNombre] = useState('');
const [email, setEmail] = useState('');
const [password, setPassword] = useState('');


const handleRegister = async (e) => {
e.preventDefault();
await register(nombre, email, password);
setPage('login');
};


return (
<div className="form-container">
<h2>Registro</h2>


<form onSubmit={handleRegister}>
<input
type="text"
placeholder="Tu nombre"
value={nombre}
onChange={(e) => setNombre(e.target.value)}
/>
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
<button type="submit">Crear cuenta</button>
</form>


<p>
¿Ya tienes cuenta?
<span onClick={() => setPage('login')} className="link"> Iniciar sesión</span>
</p>
</div>
);
}