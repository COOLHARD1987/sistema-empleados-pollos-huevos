const jwt = require('jsonwebtoken');
const config = require('../config/config');

const authMiddleware = {
    // Verificar token JWT
    verificarToken: (req, res, next) => {
        try {
            // Obtener token del header
            const authHeader = req.headers.authorization;
            
            if (!authHeader || !authHeader.startsWith('Bearer ')) {
                return res.status(401).json({
                    success: false,
                    error: 'Token no proporcionado'
                });
            }

            const token = authHeader.split(' ')[1];

            // Verificar token
            const decoded = jwt.verify(token, config.jwt.secret);
            
            // Agregar información del usuario al request
            req.userId = decoded.id;
            req.userRol = decoded.rol;
            req.userDocumento = decoded.documento;

            next();

        } catch (error) {
            if (error.name === 'JsonWebTokenError') {
                return res.status(401).json({
                    success: false,
                    error: 'Token inválido'
                });
            }
            
            if (error.name === 'TokenExpiredError') {
                return res.status(401).json({
                    success: false,
                    error: 'Token expirado'
                });
            }

            next(error);
        }
    },

    // Verificar rol específico
    verificarRol: (...roles) => {
        return (req, res, next) => {
            if (!req.userRol) {
                return res.status(401).json({
                    success: false,
                    error: 'Usuario no autenticado'
                });
            }

            if (!roles.includes(req.userRol)) {
                return res.status(403).json({
                    success: false,
                    error: 'No tiene permisos para esta acción'
                });
            }

            next();
        };
    },

    // Verificar que el usuario sea el dueño del recurso o admin
    verificarPropietarioOAdmin: (campoId = 'id') => {
        return (req, res, next) => {
            if (!req.userId) {
                return res.status(401).json({
                    success: false,
                    error: 'Usuario no autenticado'
                });
            }

            // Si es admin, permitir acceso
            if (req.userRol === 'admin') {
                return next();
            }

            // Si el ID en el parámetro coincide con el usuario
            if (req.params[campoId] === req.userId.toString()) {
                return next();
            }

            // Si tiene empleadoId y coincide
            if (req.userEmpleadoId && req.params[campoId] === req.userEmpleadoId.toString()) {
                return next();
            }

            return res.status(403).json({
                success: false,
                error: 'No tiene permisos para acceder a este recurso'
            });
        };
    }
};

module.exports = authMiddleware;