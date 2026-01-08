const errorMiddleware = (error, req, res, next) => {
    console.error('🔴 Error:', error);

    // Error de validación de Mongoose
    if (error.name === 'ValidationError') {
        const errors = Object.values(error.errors).map(err => ({
            campo: err.path,
            mensaje: err.message
        }));

        return res.status(400).json({
            success: false,
            error: 'Error de validación',
            detalles: errors
        });
    }

    // Error de duplicado (unique constraint)
    if (error.code === 11000) {
        const campo = Object.keys(error.keyPattern)[0];
        return res.status(400).json({
            success: false,
            error: `El valor del campo ${campo} ya existe`
        });
    }

    // Error de MongoDB
    if (error.name === 'MongoError') {
        return res.status(500).json({
            success: false,
            error: 'Error de base de datos'
        });
    }

    // Error de Cast (ID inválido)
    if (error.name === 'CastError') {
        return res.status(400).json({
            success: false,
            error: 'ID inválido'
        });
    }

    // Error JWT
    if (error.name === 'JsonWebTokenError') {
        return res.status(401).json({
            success: false,
            error: 'Token inválido'
        });
    }

    // Error por defecto
    res.status(500).json({
        success: false,
        error: 'Error interno del servidor',
        message: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
};

module.exports = errorMiddleware;