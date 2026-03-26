import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from '../lib/axios'; // Usamos nuestra instancia con el interceptor de JWT

// 1. Thunk para obtener la lista de hábitos
export const fetchHabits = createAsyncThunk('habits/fetchHabits', async () => {
    const response = await axios.get('/habits');
    return response.data;
});

// 2. Thunk para marcar un hábito como "Done"
export const markHabitDone = createAsyncThunk('habits/markHabitDone', async (id) => {
    const response = await axios.put(`/habits/${id}/done`);
    return response.data;
});

// 3. NUEVO THUNK (Paso 5): Para crear un nuevo hábito
export const addHabit = createAsyncThunk('habits/addHabit', async (name) => {
    // Hacemos un POST a /habits enviando el nombre del hábito
    const response = await axios.post('/habits', { name });
    // Retorna el hábito recién creado (con su _id, racha en 0, etc.)
    return response.data; 
});

const habitSlice = createSlice({
    name: 'habits',
    initialState: {
        list: [],
        status: 'idle',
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
                state.list = action.payload;
            })
            .addCase(fetchHabits.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.error.message;
            })
            
            // --- Casos para markHabitDone ---
            .addCase(markHabitDone.fulfilled, (state, action) => {
                const index = state.list.findIndex(habit => habit._id === action.payload._id);
                if (index !== -1) {
                    state.list[index] = action.payload;
                }
            })
            
            // --- NUEVO CASO (Paso 5): Actualizar la lista al agregar un hábito ---
            .addCase(addHabit.fulfilled, (state, action) => {
                // Al crearse correctamente en el backend, lo insertamos al final de nuestra lista local
                // Esto hace que aparezca en la pantalla automáticamente sin tener que recargar la página
                state.list.push(action.payload);
            });
    }
});

export default habitSlice.reducer;