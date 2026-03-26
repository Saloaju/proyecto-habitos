"use client";
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchHabits, markHabitDone } from '../store/habitSlice';

export default function Home() {
    const dispatch = useDispatch();
    const { list, status } = useSelector((state) => state.habits);

    useEffect(() => {
        if (status === 'idle') {
            dispatch(fetchHabits());
        }
    }, [status, dispatch]);

    const handleDone = (id) => {
        dispatch(markHabitDone(id));
    };

    return (
        <main className="p-8 max-w-3xl mx-auto font-sans">
            <h1 className="text-3xl font-bold mb-6 text-gray-800">Mis Hábitos Atómicos</h1>
            
            {status === 'loading' && <p>Cargando hábitos...</p>}
            
            <div className="space-y-6">
                {list.map(habit => {
                    // Cálculo de porcentaje para la barra dinámica (max 66 días)
                    const percentage = Math.min((habit.streak / 66) * 100, 100);
                    // Cambiar de rojo a verde a medida que se acerca a 66
                    const barColor = habit.streak >= 33 ? (habit.streak >= 66 ? 'bg-green-500' : 'bg-yellow-400') : 'bg-red-400';

                    return (
                        <div key={habit._id} className="p-5 border border-gray-200 rounded-lg shadow-sm">
                            <div className="flex justify-between items-center mb-3">
                                <h2 className="text-xl font-semibold text-gray-700">{habit.name}</h2>
                                <button 
                                    onClick={() => handleDone(habit._id)}
                                    className="bg-blue-500 hover:bg-blue-600 text-white font-medium px-4 py-2 rounded transition"
                                >
                                    Done
                                </button>
                            </div>
                            
                            <p className="text-sm text-gray-500 mb-2">Racha: {habit.streak} / 66 días</p>
                            
                            {/* Barra de progreso dinámica */}
                            <div className="w-full bg-gray-200 rounded-full h-4">
                                <div className={`${barColor} h-4 rounded-full transition-all duration-500`} style={{ width: `${percentage}%` }}></div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </main>
    );
}