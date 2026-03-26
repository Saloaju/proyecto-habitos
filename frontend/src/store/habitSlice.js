import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

// Thunk para obtener la lista de hábitos desde el backend
export const fetchHabits = createAsyncThunk('habits/fetchHabits', async () => {
    const response = await axios.get('http://localhost:5000/api/habits');
    return response.data;
});

// Thunk para marcar un hábito como "Done" (realizado) y actualizar la racha
export const markHabitDone = createAsyncThunk('habits/markHabitDone', async (id) => {
    const response = await axios.put(`http://localhost:5000/api/habits/${id}/done`);
    return response.data; // Retorna el hábito actualizado desde el backend
});

const habitSlice = createSlice({
    name: 'habits',
    initialState: {
        list: [],
        status: 'idle', // Puede ser: 'idle' | 'loading' | 'succeeded' | 'failed'
        error: null
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            // --- Casos para fetchHabits ---
            .addCase(fetchHabits.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchHabits.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.list = action.payload; // Guardamos todos los hábitos en el estado
            })
            .addCase(fetchHabits.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.error.message;
            })
            
            // --- Casos para markHabitDone ---
            .addCase(markHabitDone.fulfilled, (state, action) => {
                // Buscamos en la lista actual el hábito que acabamos de actualizar
                const index = state.list.findIndex(habit => habit._id === action.payload._id);
                
                if (index !== -1) {
                    // Reemplazamos el hábito viejo por el nuevo (que ya trae la racha actualizada)
                    state.list[index] = action.payload;
                }
            });
    }
});

export default habitSlice.reducer;