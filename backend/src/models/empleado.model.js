const mongoose = require('mongoose');

const empleadoSchema = new mongoose.Schema({
    // Datos Personales
    nombre: {
        type: String,
        required: [true, 'El nombre es obligatorio'],
        trim: true,
        uppercase: true
    },
    tipoDocumento: {
        type: String,
        required: [true, 'El tipo de documento es obligatorio'],
        enum: ['Cédula', 'Pasaporte', 'Cédula Extranjería']
    },
    documento: {
        type: String,
        required: [true, 'El documento es obligatorio'],
        unique: true,
        trim: true
    },
    fechaNacimiento: {
        type: Date,
        required: [true, 'La fecha de nacimiento es obligatoria']
    },
    nacionalidad: {
        type: String,
        default: 'Colombiana'
    },
    estadoCivil: {
        type: String,
        enum: ['Soltero', 'Casado', 'Divorciado', 'Viudo', 'Unión Libre', ''],
        default: ''
    },

    // Contacto
    direccion: {
        type: String,
        trim: true
    },
    ciudad: {
        type: String,
        trim: true
    },
    telefono: {
        type: String,
        trim: true
    },
    correo: {
        type: String,
        trim: true,
        lowercase: true,
        match: [/^\S+@\S+\.\S+$/, 'Por favor ingrese un correo válido']
    },

    // Información Laboral
    cargo: {
        type: String,
        required: [true, 'El cargo es obligatorio'],
        trim: true
    },
    departamento: {
        type: String,
        required: [true, 'El departamento es obligatorio'],
        trim: true
    },
    tipoContrato: {
        type: String,
        enum: ['Término fijo', 'Término indefinido', 'Prestación de servicios', 'Obra o labor', ''],
        default: ''
    },
    fechaIngreso: {
        type: Date,
        required: [true, 'La fecha de ingreso es obligatoria']
    },
    jornada: {
        type: String,
        enum: ['Completa', 'Parcial', 'Medio tiempo', 'Turnos', ''],
        default: ''
    },
    salario: {
        type: Number,
        required: [true, 'El salario es obligatorio'],
        min: [0, 'El salario no puede ser negativo']
    },
    jefeInmediato: {
        type: String,
        trim: true
    },

    // Seguridad Social
    eps: {
        type: String,
        trim: true
    },
    afp: {
        type: String,
        trim: true
    },
    arl: {
        type: String,
        trim: true
    },
    cajaCompensacion: {
        type: String,
        trim: true
    },

    // Auditoría
    activo: {
        type: Boolean,
        default: true
    },
    fechaCreacion: {
        type: Date,
        default: Date.now
    },
    fechaActualizacion: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: { createdAt: 'fechaCreacion', updatedAt: 'fechaActualizacion' }
});

// Índices para búsqueda eficiente
empleadoSchema.index({ documento: 1 }, { unique: true });
empleadoSchema.index({ nombre: 1 });
empleadoSchema.index({ departamento: 1 });
empleadoSchema.index({ activo: 1 });

// Método para formatear datos
empleadoSchema.methods.toJSON = function() {
    const empleado = this.toObject();
    empleado.id = empleado._id;
    delete empleado._id;
    delete empleado.__v;
    return empleado;
};

// Middleware para actualizar fecha
empleadoSchema.pre('save', function(next) {
    this.fechaActualizacion = new Date();
    next();
});

empleadoSchema.pre('findOneAndUpdate', function(next) {
    this.set({ fechaActualizacion: new Date() });
    next();
});

const Empleado = mongoose.model('Empleado', empleadoSchema);

module.exports = Empleado;