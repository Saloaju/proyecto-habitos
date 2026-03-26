const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// POST: Registro de usuario
router.post('/register', async (req, res) => {
    try {
        const { email, password } = req.body;
        
        // 1. Verificar si el usuario ya existe en la base de datos
        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: "El usuario ya existe" });
        }

        // 2. Encriptar la contraseña (Hash)
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // 3. Crear el nuevo usuario
        const newUser = new User({ email, password: hashedPassword });
        await newUser.save();
        
        res.status(201).json({ message: "Usuario creado exitosamente" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// POST: Login de usuario
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        
        // 1. Buscar si el usuario existe
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: "Usuario no encontrado" });
        }

        // 2. Verificar que la contraseña coincida con la encriptada
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: "Credenciales inválidas" });
        }

        // 3. Generar el JWT (JSON Web Token)
        // Usamos el ID del usuario como carga útil (payload) y le damos 30 días de expiración
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '30d' });

        // 4. Enviar el token y los datos básicos al frontend
        res.json({ token, email: user.email });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;