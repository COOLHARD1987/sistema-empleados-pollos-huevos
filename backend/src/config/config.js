require('dotenv').config();

const config = {
    env: process.env.NODE_ENV || 'development',
    port: process.env.PORT || 3000,
    
    database: {
        uri: process.env.MONGODB_URI,
        options: {
            useNewUrlParser: true,
            useUnifiedTopology: true,
            serverSelectionTimeoutMS: 5000
        }
    },
    
    jwt: {
        secret: process.env.JWT_SECRET,
        expire: process.env.JWT_EXPIRE || '24h'
    },
    
    cors: {
        origin: process.env.CORS_ORIGIN || 'http://localhost:4200'
    },
    
    security: {
        maxLoginAttempts: parseInt(process.env.MAX_LOGIN_ATTEMPTS) || 5,
        blockTimeMinutes: parseInt(process.env.BLOCK_TIME_MINUTES) || 15
    }
};

// Validar configuraciones
if (!config.jwt.secret && config.env === 'production') {
    throw new Error('JWT_SECRET es requerido en producción');
}

if (!config.database.uri && config.env === 'production') {
    throw new Error('MONGODB_URI es requerido en producción');
}

console.log(`✅ Configuración cargada para entorno: ${config.env}`);

module.exports = config;