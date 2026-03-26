"use client";
import { useState } from 'react';
import axios from '../../lib/axios'; // Importamos nuestra instancia configurada
import { useRouter } from 'next/navigation';
import Link from 'next/link'; // Importamos Link de Next.js para navegación

export default function Register() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const router = useRouter();

    const handleRegister = async (e) => {
        e.preventDefault();
        try {
            // Hacemos la petición POST al backend para registrar al usuario
            await axios.post('/auth/register', { email, password });
            
            // Si el registro es exitoso, avisamos al usuario y lo mandamos al login
            alert("Usuario creado exitosamente. Ahora puedes iniciar sesión.");
            router.push('/login');
            
        } catch (error) {
            // Mostramos el mensaje de error que viene desde el backend (ej. "El usuario ya existe")
            const errorMsg = error.response?.data?.message || "Error al registrar el usuario";
            alert(errorMsg);
        }
    };

    return (
        <div className="flex justify-center items-center h-screen bg-gray-100 font-sans">
            <form onSubmit={handleRegister} className="bg-white p-8 rounded-lg shadow-md w-96">
                <h2 className="text-2xl font-bold mb-6 text-gray-800 text-center">Crear Cuenta</h2>
                
                <input 
                    type="email" 
                    placeholder="Correo electrónico" 
                    value={email} 
                    onChange={(e) => setEmail(e.target.value)} 
                    className="w-full mb-4 p-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-green-400" 
                    required 
                />
                
                <input 
                    type="password" 
                    placeholder="Contraseña" 
                    value={password} 
                    onChange={(e) => setPassword(e.target.value)} 
                    className="w-full mb-6 p-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-green-400" 
                    required 
                />
                
                <button 
                    type="submit" 
                    className="w-full bg-green-500 hover:bg-green-600 text-white font-semibold py-3 rounded transition-colors"
                >
                    Registrarse
                </button>

                {/* Enlace para regresar al login si el usuario ya tiene cuenta */}
                <div className="mt-4 text-center text-sm text-gray-600">
                    ¿Ya tienes una cuenta?{' '}
                    <Link href="/login" className="text-blue-500 hover:underline">
                        Inicia sesión aquí
                    </Link>
                </div>
            </form>
        </div>
    );
}