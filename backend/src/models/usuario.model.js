const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const usuarioSchema = new mongoose.Schema({
    nombre: {
        type: String,
        required: [true, 'El nombre es obligatorio'],
        trim: true
    },
    documento: {
        type: String,
        required: [true, 'El documento es obligatorio'],
        unique: true,
        trim: true
    },
    password: {
        type: String,
        required: [true, 'La contraseña es obligatoria']
    },
    
    empleadoId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Empleado'
    },
    
    rol: {
        type: String,
        enum: ['admin', 'empleado', 'gerente', 'rh'],
        default: 'empleado'
    },
    
    activo: {
        type: Boolean,
        default: true
    },
    
    ultimoLogin: Date,
    intentosLogin: {
        type: Number,
        default: 0
    },
    bloqueadoHasta: Date
}, {
    timestamps: true
});

// Encriptar password antes de guardar
usuarioSchema.pre('save', async function(next) {
    if (!this.isModified('password')) return next();
    
    try {
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (error) {
        next(error);
    }
});

// Métodos de instancia
usuarioSchema.methods.compararPassword = async function(password) {
    return await bcrypt.compare(password, this.password);
};

usuarioSchema.methods.incrementarIntentos = async function() {
    this.intentosLogin += 1;
    
    if (this.intentosLogin >= 5) {
        const bloqueo = new Date();
        bloqueo.setMinutes(bloqueo.getMinutes() + 15);
        this.bloqueadoHasta = bloqueo;
    }
    
    return this.save();
};

usuarioSchema.methods.resetearIntentos = async function() {
    this.intentosLogin = 0;
    this.bloqueadoHasta = null;
    this.ultimoLogin = new Date();
    return this.save();
};

usuarioSchema.methods.estaBloqueado = function() {
    if (!this.bloqueadoHasta) return false;
    return new Date() < this.bloqueadoHasta;
};

// Transformar para respuesta
usuarioSchema.methods.toJSON = function() {
    const usuario = this.toObject();
    usuario.id = usuario._id;
    delete usuario._id;
    delete usuario.__v;
    delete usuario.password;
    return usuario;
};

const Usuario = mongoose.model('Usuario', usuarioSchema);

module.exports = Usuario;