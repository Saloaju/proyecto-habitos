const express = require('express');
const router = express.Router();
const Habit = require('../models/Habit');
const { protect } = require('../middleware/authMiddleware'); // Importamos el middleware

// 1. Aplicamos el middleware a TODAS las rutas de este archivo
// A partir de esta línea, se requiere enviar un JWT válido para acceder
router.use(protect); 

// GET: Obtener todos los hábitos (SOLO los del usuario logueado)
router.get('/', async (req, res) => {
    try {
        // Filtramos por el ID del usuario que viene en el token (req.user.id)
        const habits = await Habit.find({ userId: req.user.id });
        res.json(habits);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// POST: Crear un nuevo hábito
router.post('/', async (req, res) => {
    try {
        const habit = new Habit({
            name: req.body.name,
            userId: req.user.id // Asignamos el hábito al usuario logueado
        });
        
        const newHabit = await habit.save();
        res.status(201).json(newHabit);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// PUT: Marcar hábito como "Done" y manejar la racha
router.put('/:id/done', async (req, res) => {
    try {
        const habit = await Habit.findById(req.params.id);
        
        if (!habit) {
            return res.status(404).json({ message: 'Hábito no encontrado' });
        }

        // VERIFICACIÓN DE SEGURIDAD: Asegurarnos de que el usuario logueado sea el dueño del hábito
        if (habit.userId.toString() !== req.user.id) {
            return res.status(401).json({ message: 'No autorizado para modificar este hábito' });
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0); // Normalizar a medianoche

        let lastCompletedDate = habit.lastCompleted ? new Date(habit.lastCompleted) : null;
        if (lastCompletedDate) lastCompletedDate.setHours(0, 0, 0, 0);

        // Lógica de racha (Semana 4)
        if (!lastCompletedDate) {
            habit.streak = 1; // Primera vez que lo completa
        } else {
            const diffTime = Math.abs(today - lastCompletedDate);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 

            if (diffDays === 0) {
                return res.status(400).json({ message: 'Ya marcaste este hábito hoy' });
            } else if (diffDays === 1) {
                habit.streak += 1; // Mantiene la racha
            } else {
                habit.streak = 1; // Perdió la racha, se reinicia
            }
        }

        habit.lastCompleted = new Date(); // Actualizar a la fecha y hora actual
        await habit.save();
        
        res.json(habit);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// DELETE: Eliminar un hábito
router.delete('/:id', async (req, res) => {
    try {
        const habit = await Habit.findById(req.params.id);

        if (!habit) {
            return res.status(404).json({ message: 'Hábito no encontrado' });
        }

        // VERIFICACIÓN DE SEGURIDAD: Asegurarnos de que el usuario logueado sea el dueño
        if (habit.userId.toString() !== req.user.id) {
            return res.status(401).json({ message: 'No autorizado para eliminar este hábito' });
        }

        await Habit.findByIdAndDelete(req.params.id);
        res.json({ message: 'Hábito eliminado exitosamente' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;