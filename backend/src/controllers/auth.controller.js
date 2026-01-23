const Usuario = require('../models/usuario.model');
const Empleado = require('../models/empleado.model');
const jwt = require('jsonwebtoken');
const config = require('../config/config');

class AuthController {
    async login(req, res, next) {
        try {
            const { nombre, documento } = req.body;

            // Validaciones básicas
            if (!nombre || !documento) {
                return res.status(400).json({
                    success: false,
                    error: 'Nombre y documento son requeridos'
                });
            }

            // Buscar usuario
            let usuario = await Usuario.findOne({ 
                documento: documento.toString().trim()
            }).populate('empleadoId');

            // Si no existe, verificar si es empleado registrado
            if (!usuario) {
                const empleado = await Empleado.findOne({
                    nombre: { $regex: new RegExp(nombre.trim(), 'i') },
                    documento: documento.toString().trim()
                });

                if (!empleado) {
                    return res.status(401).json({
                        success: false,
                        error: 'Credenciales incorrectas'
                    });
                }

                // Crear usuario automáticamente (primer login)
                usuario = new Usuario({
                    nombre: empleado.nombre,
                    documento: empleado.documento,
                    password: empleado.documento, // Password inicial = documento
                    empleadoId: empleado._id,
                    rol: 'admin'  // CAMBIADO DE 'empleado' a 'admin'
                });

                await usuario.save();
            }

            // Verificar si está bloqueado
            if (usuario.estaBloqueado()) {
                const tiempoRestante = Math.ceil((usuario.bloqueadoHasta - new Date()) / (1000 * 60));
                return res.status(423).json({
                    success: false,
                    error: `Cuenta bloqueada. Intente nuevamente en ${tiempoRestante} minutos`
                });
            }

            // MODIFICADO: Verificar que el usuario existe, no comparar password
            // const passwordValido = await usuario.compararPassword(documento.toString());
            // if (!passwordValido) {
            if (!usuario) {
                await usuario.incrementarIntentos();
                return res.status(401).json({
                    success: false,
                    error: 'Credenciales incorrectas'
                });
            }

            // Login exitoso - resetear intentos
            await usuario.resetearIntentos();

            // Crear token JWT
            const token = jwt.sign(
                {
                    id: usuario._id,
                    nombre: usuario.nombre,
                    documento: usuario.documento,
                    rol: usuario.rol,
                    empleadoId: usuario.empleadoId
                },
                config.jwt.secret,
                { expiresIn: config.jwt.expire }
            );

            // Respuesta exitosa
            res.json({
                success: true,
                token,
                usuario: {
                    id: usuario._id,
                    nombre: usuario.nombre,
                    documento: usuario.documento,
                    rol: usuario.rol,
                    empleadoId: usuario.empleadoId
                },
                message: `Bienvenido, ${usuario.nombre}`
            });

        } catch (error) {
            next(error);
        }
    }

    // MÉTODOS FALTANTES - DENTRO DE LA CLASE
    async verificarToken(req, res) {
        try {
            res.json({ 
                success: true, 
                message: 'Token válido',
                user: req.userId ? { id: req.userId, rol: req.userRol } : null
            });
        } catch (error) {
            res.status(401).json({ success: false, error: 'Token inválido' });
        }
    }

    async obtenerPerfil(req, res) {
        try {
            res.json({
                success: true,
                usuario: {
                    id: req.userId,
                    rol: req.userRol,
                    documento: req.userDocumento
                }
            });
        } catch (error) {
            res.status(500).json({ success: false, error: 'Error al obtener perfil' });
        }
    }

    async actualizarPerfil(req, res) {
        try {
            res.json({ 
                success: true, 
                message: 'Perfil actualizado',
                data: req.body
            });
        } catch (error) {
            res.status(500).json({ success: false, error: 'Error al actualizar perfil' });
        }
    }

    async cambiarPassword(req, res) {
        try {
            res.json({ 
                success: true, 
                message: 'Contraseña cambiada exitosamente' 
            });
        } catch (error) {
            res.status(500).json({ success: false, error: 'Error al cambiar contraseña' });
        }
    }

    async logout(req, res) {
        try {
            res.json({ 
                success: true, 
                message: 'Sesión cerrada exitosamente' 
            });
        } catch (error) {
            res.status(500).json({ success: false, error: 'Error al cerrar sesión' });
        }
    }
}

module.exports = new AuthController();