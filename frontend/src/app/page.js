"use client";
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchHabits, markHabitDone, addHabit } from '../store/habitSlice';
import { useRouter } from 'next/navigation';

export default function Home() {
    const dispatch = useDispatch();
    const router = useRouter();
    
    // Obtenemos la lista de hábitos y el estado desde Redux
    const { list, status } = useSelector((state) => state.habits);
    
    // Estado local para controlar el input del nuevo hábito
    const [newHabitName, setNewHabitName] = useState('');

    useEffect(() => {
        // Verificamos que estamos en el cliente (navegador) para acceder a localStorage
        if (typeof window !== 'undefined') {
            const token = localStorage.getItem('token');
            
            // Si no hay token, lo mandamos al login (Protección de ruta)
            if (!token) {
                router.push('/login');
            } 
            // Si hay token y los hábitos aún no se han cargado, los pedimos al backend
            else if (status === 'idle') {
                dispatch(fetchHabits());
            }
        }
    }, [status, dispatch, router]);

    // Función para manejar la creación de un nuevo hábito
    const handleAddHabit = (e) => {
        e.preventDefault(); // Evita que la página se recargue
        if(newHabitName.trim() === '') return; // Evita crear hábitos vacíos
        
        dispatch(addHabit(newHabitName));
        setNewHabitName(''); // Limpia el campo de texto después de agregar
    };

    // Función para marcar un hábito como realizado hoy
    const handleDone = (id) => {
        dispatch(markHabitDone(id));
    };

    // Función para cerrar sesión
    const handleLogout = () => {
        localStorage.removeItem('token'); // Borramos el token de seguridad
        router.push('/login'); // Lo redirigimos al login
    };

    return (
        <main className="p-8 max-w-3xl mx-auto font-sans">
            {/* Cabecera con título y botón de Cerrar Sesión */}
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold text-gray-800">Mis Hábitos Atómicos</h1>
                <button 
                    onClick={handleLogout} 
                    className="text-red-500 hover:text-red-700 font-medium underline transition-colors"
                >
                    Cerrar Sesión
                </button>
            </div>
            
            {/* Formulario para agregar un nuevo hábito */}
            <form onSubmit={handleAddHabit} className="mb-8 flex gap-3">
                <input 
                    type="text" 
                    value={newHabitName} 
                    onChange={(e) => setNewHabitName(e.target.value)} 
                    placeholder="Escribe un nuevo hábito (ej. Leer 10 páginas)..." 
                    className="border border-gray-300 p-3 flex-grow rounded focus:outline-none focus:ring-2 focus:ring-green-400"
                />
                <button 
                    type="submit" 
                    className="bg-green-500 hover:bg-green-600 text-white px-6 py-3 rounded font-semibold transition-colors shadow-sm"
                >
                    Agregar
                </button>
            </form>

            {status === 'loading' && <p className="text-gray-500 mb-4">Cargando tus hábitos...</p>}
            
            {/* Lista de hábitos */}
            <div className="space-y-6">
                {list.map(habit => {
                    // Cálculo de porcentaje para la barra dinámica (max 66 días según el libro)
                    const percentage = Math.min((habit.streak / 66) * 100, 100);
                    
                    // Lógica de colores: Rojo al inicio, Amarillo a la mitad, Verde al llegar a 66
                    const barColor = habit.streak >= 33 
                        ? (habit.streak >= 66 ? 'bg-green-500' : 'bg-yellow-400') 
                        : 'bg-red-400';

                    return (
                        <div key={habit._id} className="p-5 border border-gray-200 rounded-lg shadow-sm bg-white hover:shadow-md transition-shadow">
                            <div className="flex justify-between items-center mb-3">
                                <h2 className="text-xl font-semibold text-gray-700">{habit.name}</h2>
                                <button 
                                    onClick={() => handleDone(habit._id)}
                                    className="bg-blue-500 hover:bg-blue-600 text-white font-medium px-5 py-2 rounded transition-colors shadow-sm"
                                >
                                    Done
                                </button>
                            </div>
                            
                            <p className="text-sm text-gray-500 mb-2 font-medium">
                                Racha: {habit.streak} / 66 días
                            </p>
                            
                            {/* Barra de progreso dinámica */}
                            <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
                                <div 
                                    className={`${barColor} h-4 rounded-full transition-all duration-700 ease-in-out`} 
                                    style={{ width: `${percentage}%` }}
                                ></div>
                            </div>
                        </div>
                    );
                })}
                
                {/* Mensaje por si la lista está vacía */}
                {list.length === 0 && status === 'succeeded' && (
                    <div className="text-center py-10 bg-gray-50 rounded-lg border border-dashed border-gray-300">
                        <p className="text-gray-500">No tienes hábitos todavía.</p>
                        <p className="text-gray-400 text-sm mt-1">¡Comienza agregando uno en el formulario de arriba!</p>
                    </div>
                )}
            </div>
        </main>
    );
}