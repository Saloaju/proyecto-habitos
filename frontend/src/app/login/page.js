"use client";
import { useState } from 'react';
import axios from '../../lib/axios';
import { useRouter } from 'next/navigation';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const router = useRouter();

    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post('/auth/login', { email, password });
            localStorage.setItem('token', res.data.token);
            router.push('/'); // Redirige al Home
        } catch (error) {
            alert("Error al iniciar sesión");
        }
    };

    return (
        <div className="flex justify-center items-center h-screen bg-gray-100">
            <form onSubmit={handleLogin} className="bg-white p-8 rounded shadow-md w-96">
                <h2 className="text-2xl font-bold mb-4">Iniciar Sesión</h2>
                <input type="email" placeholder="Email" value={email} onChange={(e)=>setEmail(e.target.value)} className="w-full mb-3 p-2 border rounded" required />
                <input type="password" placeholder="Contraseña" value={password} onChange={(e)=>setPassword(e.target.value)} className="w-full mb-3 p-2 border rounded" required />
                <button type="submit" className="w-full bg-blue-500 text-white p-2 rounded">Entrar</button>
            </form>
        </div>
    );
}