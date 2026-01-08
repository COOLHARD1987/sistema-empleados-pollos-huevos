const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const authMiddleware = require('../middleware/auth.middleware');
const { body } = require('express-validator');

// Validaciones
const validarLogin = [
    body('nombre').trim().notEmpty().withMessage('El nombre es requerido'),
    body('documento').trim().notEmpty().withMessage('El documento es requerido')
];

const validarCambioPassword = [
    body('passwordActual').notEmpty().withMessage('La contraseña actual es requerida'),
    body('nuevoPassword')
        .notEmpty().withMessage('La nueva contraseña es requerida')
        .isLength({ min: 6 }).withMessage('La contraseña debe tener al menos 6 caracteres')
];

// Rutas públicas
router.post('/login', validarLogin, authController.login);
router.get('/verificar', authController.verificarToken);

// Rutas protegidas (requieren autenticación)
router.use(authMiddleware.verificarToken);

router.get('/perfil', authController.obtenerPerfil);
router.put('/perfil', 
    body('nombre').optional().trim().notEmpty().withMessage('El nombre no puede estar vacío'),
    authController.actualizarPerfil
);
router.put('/cambiar-password', validarCambioPassword, authController.cambiarPassword);
router.post('/logout', authController.logout);

// Rutas de administración (solo admin)
router.get('/usuarios', authMiddleware.verificarRol('admin'), async (req, res) => {
    // Implementar lista de usuarios si se necesita
    res.json({ message: 'Lista de usuarios (solo admin)' });
});

module.exports = router;