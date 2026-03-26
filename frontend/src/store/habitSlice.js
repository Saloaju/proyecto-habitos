import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

// Thunk para obtener los hábitos del backend
export const fetchHabits = createAsyncThunk('habits/fetchHabits', async () => {
    const response = await axios.get('http://localhost:5000/api/habits');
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
            .addCase(fetchHabits.pending, (state) => { state.status = 'loading'; })
            .addCase(fetchHabits.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.list = action.payload;
            })
            .addCase(fetchHabits.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.error.message;
            });
    }
});

export default habitSlice.reducer;