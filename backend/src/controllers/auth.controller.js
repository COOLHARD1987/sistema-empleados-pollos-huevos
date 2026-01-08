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
                    rol: 'empleado'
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

            // Verificar credenciales
            const passwordValido = await usuario.compararPassword(documento.toString());

            if (!passwordValido) {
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

    async verificarToken(req, res, next) {
        try {
            const token = req.headers.authorization?.replace('Bearer ', '');

            if (!token) {
                return res.status(401).json({
                    success: false,
                    error: 'Token no proporcionado'
                });
            }

            const decoded = jwt.verify(token, config.jwt.secret);
            
            // Verificar que el usuario aún existe
            const usuario = await Usuario.findById(decoded.id);
            
            if (!usuario || !usuario.activo) {
                return res.status(401).json({
                    success: false,
                    error: 'Usuario no encontrado o inactivo'
                });
            }

            res.json({
                success: true,
                usuario: {
                    id: usuario._id,
                    nombre: usuario.nombre,
                    documento: usuario.documento,
                    rol: usuario.rol,
                    empleadoId: usuario.empleadoId
                }
            });

        } catch (error) {
            if (error.name === 'JsonWebTokenError') {
                return res.status(401).json({
                    success: false,
                    error: 'Token inválido'
                });
            }
            if (error.name === 'TokenExpiredError') {
                return res.status(401).json({
                    success: false,
                    error: 'Token expirado'
                });
            }
            next(error);
        }
    }

    async obtenerPerfil(req, res, next) {
        try {
            const usuario = await Usuario.findById(req.userId)
                .populate('empleadoId')
                .select('-password -__v');
            
            if (!usuario) {
                return res.status(404).json({
                    success: false,
                    error: 'Usuario no encontrado'
                });
            }

            res.json({
                success: true,
                usuario: usuario.toJSON()
            });

        } catch (error) {
            next(error);
        }
    }

    async actualizarPerfil(req, res, next) {
        try {
            const { nombre } = req.body;
            
            const usuario = await Usuario.findByIdAndUpdate(
                req.userId,
                { nombre },
                { new: true }
            ).select('-password -__v');

            if (!usuario) {
                return res.status(404).json({
                    success: false,
                    error: 'Usuario no encontrado'
                });
            }

            res.json({
                success: true,
                usuario: usuario.toJSON(),
                message: 'Perfil actualizado exitosamente'
            });

        } catch (error) {
            next(error);
        }
    }

    async cambiarPassword(req, res, next) {
        try {
            const { passwordActual, nuevoPassword } = req.body;

            if (!passwordActual || !nuevoPassword) {
                return res.status(400).json({
                    success: false,
                    error: 'Ambas contraseñas son requeridas'
                });
            }

            const usuario = await Usuario.findById(req.userId);
            
            if (!usuario) {
                return res.status(404).json({
                    success: false,
                    error: 'Usuario no encontrado'
                });
            }

            // Verificar password actual
            const passwordValido = await usuario.compararPassword(passwordActual);
            
            if (!passwordValido) {
                return res.status(401).json({
                    success: false,
                    error: 'Contraseña actual incorrecta'
                });
            }

            // Actualizar password
            usuario.password = nuevoPassword;
            await usuario.save();

            res.json({
                success: true,
                message: 'Contraseña cambiada exitosamente'
            });

        } catch (error) {
            next(error);
        }
    }

    async logout(req, res, next) {
        try {
            // En JWT stateless, el logout es cliente-side
            // Aquí podríamos invalidar token si usamos blacklist
            
            res.json({
                success: true,
                message: 'Sesión cerrada exitosamente'
            });
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new AuthController();