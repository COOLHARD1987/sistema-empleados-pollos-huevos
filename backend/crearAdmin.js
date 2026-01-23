const mongoose = require('mongoose');
require('dotenv').config();

mongoose.connect(process.env.MONGODB_URI);

const Empleado = require('./src/models/empleado.model');

async function crearAdmin() {
    try {
        const empleado = new Empleado({
            nombre: "ADMINISTRADOR",
            tipoDocumento: "Cédula",
            documento: "1000000000",
            fechaNacimiento: new Date("1990-01-01"),
            nacionalidad: "Colombiana",
            cargo: "Administrador",
            departamento: "Admin",
            fechaIngreso: new Date(),
            salario: 5000000,
            activo: true
        });

        await empleado.save();
        console.log("✅ Empleado ADMIN creado");
        console.log("📋 Login con:");
        console.log("   Nombre: ADMINISTRADOR");
        console.log("   Documento: 1000000000");
        
        process.exit(0);
    } catch (error) {
        console.error("❌ Error:", error);
        process.exit(1);
    }
}

crearAdmin();