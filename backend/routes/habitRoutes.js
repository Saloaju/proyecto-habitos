const express = require('express');
const router = express.Router();
const Habit = require('../models/Habit');

// GET: Obtener todos los hábitos
router.get('/', async (req, res) => {
    try {
        const habits = await Habit.find();
        res.json(habits);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// POST: Crear un nuevo hábito
router.post('/', async (req, res) => {
    const habit = new Habit({
        name: req.body.name
    });
    try {
        const newHabit = await habit.save();
        res.status(201).json(newHabit);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// DELETE: Eliminar un hábito
router.delete('/:id', async (req, res) => {
    try {
        await Habit.findByIdAndDelete(req.params.id);
        res.json({ message: 'Hábito eliminado' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// PUT: Marcar hábito como "Done" y manejar racha
router.put('/:id/done', async (req, res) => {
    try {
        const habit = await Habit.findById(req.params.id);
        if (!habit) return res.status(404).json({ message: 'Hábito no encontrado' });

        const today = new Date();
        today.setHours(0, 0, 0, 0); // Normalizar a medianoche

        let lastCompletedDate = habit.lastCompleted ? new Date(habit.lastCompleted) : null;
        if (lastCompletedDate) lastCompletedDate.setHours(0, 0, 0, 0);

        // Si nunca se ha completado, o si la racha se perdió (diferencia > 1 día)
        if (!lastCompletedDate) {
            habit.streak = 1;
        } else {
            const diffTime = Math.abs(today - lastCompletedDate);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 

            if (diffDays === 0) {
                return res.status(400).json({ message: 'Ya marcaste este hábito hoy' });
            } else if (diffDays === 1) {
                habit.streak += 1; // Sube la racha
            } else {
                habit.streak = 1; // Reinicio si pasaron más de un día
            }
        }

        habit.lastCompleted = new Date(); // Actualizar a la fecha/hora actual
        await habit.save();
        
        res.json(habit);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});


module.exports = router;