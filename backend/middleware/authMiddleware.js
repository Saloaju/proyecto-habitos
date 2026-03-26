const jwt = require('jsonwebtoken');

const protect = (req, res, next) => {
    let token;
    // Verificamos si hay un token en los headers de autorización
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            // Obtenemos el token (el formato es "Bearer <token>")
            token = req.headers.authorization.split(' ')[1];
            // Verificamos el token
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            // Agregamos el id del usuario a la request
            req.user = { id: decoded.id };
            next(); // Pasamos al siguiente middleware o controlador
        } catch (error) {
            res.status(401).json({ message: 'No autorizado, token fallido' });
        }
    }

    if (!token) {
        res.status(401).json({ message: 'No autorizado, no hay token' });
    }
};

module.exports = { protect };