const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
require('dotenv').config();

// Configuración
const config = require('./src/config/config');
const database = require('./src/config/database');

// Rutas
const authRoutes = require('./src/routes/auth.routes');
const empleadoRoutes = require('./src/routes/empleado.routes');

// Middleware global de errores
const errorMiddleware = require('./src/middleware/error.middleware');

const app = express();

// Middleware básico
app.use(helmet());
app.use(cors({
    origin: config.cors.origin,
    credentials: true
}));
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rutas principales
app.get('/', (req, res) => {
    res.json({
        message: 'API Pollos y Huevos de Cundinamarca',
        version: '1.0.0',
        status: 'online',
        endpoints: {
            auth: '/api/auth',
            empleados: '/api/empleados'
        }
    });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/empleados', empleadoRoutes);

// Ruta 404
app.use('*', (req, res) => {
    res.status(404).json({
        error: 'Ruta no encontrada',
        path: req.originalUrl
    });
});

// Middleware de errores
app.use(errorMiddleware);

// Iniciar servidor
const PORT = config.port || 3000;

app.listen(PORT, () => {
    console.log(`🚀 Servidor backend ejecutándose en puerto ${PORT}`);
    console.log(`📊 Entorno: ${config.env}`);
    console.log(`🌐 CORS Origin: ${config.cors.origin}`);
});

module.exports = app;