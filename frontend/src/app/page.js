"use client";
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchHabits } from '../store/habitSlice';

export default function Home() {
    const dispatch = useDispatch();
    // Integración de lista dinámica según la lista de hábitos de redux
    const { list, status } = useSelector((state) => state.habits);

    useEffect(() => {
        if (status === 'idle') {
            dispatch(fetchHabits());
        }
    }, [status, dispatch]);

    return (
        <main className="p-8 max-w-3xl mx-auto font-sans">
            <h1 className="text-3xl font-bold mb-6 text-gray-800">Mis Hábitos Atómicos</h1>
            
            {status === 'loading' && <p>Cargando hábitos...</p>}
            
            <div className="space-y-6">
                {list.map(habit => (
                    <div key={habit._id} className="p-5 border border-gray-200 rounded-lg shadow-sm">
                        <div className="flex justify-between items-center mb-3">
                            <h2 className="text-xl font-semibold text-gray-700">{habit.name}</h2>
                            
                            {/* Integración boton de "Done" (no debe funcionar por ahora) */}
                            <button className="bg-blue-500 text-white px-4 py-2 rounded opacity-50 cursor-not-allowed">
                                Done
                            </button>
                        </div>
                        
                        <p className="text-sm text-gray-500 mb-2">Racha: {habit.streak} / 66 días</p>
                        
                        {/* Integración barra de progreso (no debe ser dinámica por ahora) */}
                        <div className="w-full bg-gray-200 rounded-full h-4">
                            <div className="bg-red-400 h-4 rounded-full" style={{ width: '20%' }}></div>
                        </div>
                    </div>
                ))}
                
                {list.length === 0 && status === 'succeeded' && (
                    <p className="text-gray-500">No tienes hábitos todavía. ¡Pronto agregaremos la opción para crear!</p>
                )}
            </div>
        </main>
    );
}