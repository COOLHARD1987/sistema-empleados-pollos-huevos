const express = require('express');
const router = express.Router();
const empleadoController = require('../controllers/empleado.controller');
const authMiddleware = require('../middleware/auth.middleware');
const { body, param, query } = require('express-validator');

// Validaciones comunes
const validarEmpleado = [
    body('nombre').trim().notEmpty().withMessage('El nombre es obligatorio'),
    body('tipoDocumento').isIn(['Cédula', 'Pasaporte', 'Cédula Extranjería']).withMessage('Tipo de documento inválido'),
    body('documento').trim().notEmpty().withMessage('El documento es obligatorio'),
    body('fechaNacimiento').isISO8601().withMessage('Fecha de nacimiento inválida'),
    body('cargo').trim().notEmpty().withMessage('El cargo es obligatorio'),
    body('departamento').trim().notEmpty().withMessage('El departamento es obligatorio'),
    body('fechaIngreso').isISO8601().withMessage('Fecha de ingreso inválida'),
    body('salario').isFloat({ min: 0 }).withMessage('Salario debe ser un número positivo'),
    body('correo').optional().isEmail().withMessage('Correo electrónico inválido'),
    body('telefono').optional().matches(/^[0-9+\-\s()]+$/).withMessage('Teléfono inválido')
];

// Todas las rutas requieren autenticación
router.use(authMiddleware.verificarToken);

// Rutas CRUD - MODIFICADO: Agregar 'admin' a los roles permitidos
router.post('/', 
    authMiddleware.verificarRol('admin', 'gerente', 'rh'),
    validarEmpleado,
    empleadoController.crear
);

router.get('/', 
    query('page').optional().isInt({ min: 1 }).withMessage('Página debe ser un número positivo'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Límite debe estar entre 1 y 100'),
    empleadoController.obtenerTodos
);

router.get('/estadisticas', empleadoController.estadisticas);

router.get('/buscar',
    query('termino').trim().notEmpty().withMessage('Término de búsqueda es requerido'),
    empleadoController.buscar
);

router.get('/exportar-csv', 
    authMiddleware.verificarRol('admin', 'gerente'),
    empleadoController.exportarCSV
);

router.get('/:id', 
    param('id').isMongoId().withMessage('ID inválido'),
    empleadoController.obtenerPorId
);

router.put('/:id',
    authMiddleware.verificarRol('admin', 'gerente', 'rh'),
    param('id').isMongoId().withMessage('ID inválido'),
    validarEmpleado,
    empleadoController.actualizar
);

router.delete('/:id',
    authMiddleware.verificarRol('admin', 'gerente'),
    param('id').isMongoId().withMessage('ID inválido'),
    empleadoController.eliminar
);

// Ruta para reactivar empleado
router.put('/:id/reactivar',
    authMiddleware.verificarRol('admin', 'gerente'),
    param('id').isMongoId().withMessage('ID inválido'),
    async (req, res, next) => {
        try {
            const { id } = req.params;
            const empleado = await require('../models/empleado.model').findByIdAndUpdate(
                id,
                { activo: true },
                { new: true }
            ).lean();

            if (!empleado) {
                return res.status(404).json({
                    success: false,
                    error: 'Empleado no encontrado'
                });
            }

            res.json({
                success: true,
                message: 'Empleado reactivado exitosamente'
            });
        } catch (error) {
            next(error);
        }
    }
);

module.exports = router;