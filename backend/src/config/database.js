const mongoose = require('mongoose');
const config = require('./config');

class Database {
    constructor() {
        this.isConnected = false;
    }

    async connect() {
        try {
            if (this.isConnected) {
                console.log('✅ Usando conexión existente a MongoDB');
                return;
            }

            console.log(`🔗 Conectando a MongoDB: ${config.database.uri.substring(0, 50)}...`);
            
            await mongoose.connect(config.database.uri, config.database.options);
            
            this.isConnected = true;
            console.log('✅ MongoDB conectado exitosamente');
            
            mongoose.connection.on('error', (err) => {
                console.error('❌ Error de MongoDB:', err);
                this.isConnected = false;
            });

            mongoose.connection.on('disconnected', () => {
                console.log('⚠️  MongoDB desconectado');
                this.isConnected = false;
            });

            mongoose.connection.on('reconnected', () => {
                console.log('🔄 MongoDB reconectado');
                this.isConnected = true;
            });

        } catch (error) {
            console.error('❌ Error al conectar a MongoDB:', error.message);
            console.log('🔄 Reintentando en 5 segundos...');
            setTimeout(() => this.connect(), 5000);
        }
    }

    async disconnect() {
        try {
            await mongoose.disconnect();
            this.isConnected = false;
            console.log('✅ MongoDB desconectado');
        } catch (error) {
            console.error('❌ Error al desconectar MongoDB:', error);
        }
    }

    getStatus() {
        return {
            connected: this.isConnected,
            state: mongoose.connection.readyState,
            dbName: mongoose.connection.db?.databaseName,
            host: mongoose.connection.host
        };
    }
}

// Singleton
const database = new Database();

// Conectar automáticamente al importar
if (process.env.NODE_ENV !== 'test') {
    database.connect();
}

module.exports = database;