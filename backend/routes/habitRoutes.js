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

module.exports = router;