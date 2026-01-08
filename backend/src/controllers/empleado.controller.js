const Empleado = require('../models/empleado.model');
const { validationResult } = require('express-validator');

class EmpleadoController {
    // Crear nuevo empleado
    async crear(req, res, next) {
        try {
            // Validar errores de express-validator
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({
                    success: false,
                    errors: errors.array()
                });
            }

            const datos = req.body;

            // Verificar si ya existe empleado con mismo documento
            const existe = await Empleado.findOne({ documento: datos.documento });
            if (existe) {
                return res.status(400).json({
                    success: false,
                    error: 'Ya existe un empleado con este documento'
                });
            }

            // Crear nuevo empleado
            const empleado = new Empleado(datos);
            await empleado.save();

            res.status(201).json({
                success: true,
                data: empleado.toJSON(),
                message: 'Empleado registrado exitosamente'
            });

        } catch (error) {
            next(error);
        }
    }

    // Obtener todos los empleados
    async obtenerTodos(req, res, next) {
        try {
            const { page = 1, limit = 50, search, departamento, activo } = req.query;
            
            // Construir filtro
            const filtro = {};
            
            if (search) {
                filtro.$or = [
                    { nombre: { $regex: search, $options: 'i' } },
                    { documento: { $regex: search, $options: 'i' } },
                    { correo: { $regex: search, $options: 'i' } }
                ];
            }
            
            if (departamento) {
                filtro.departamento = { $regex: new RegExp(departamento, 'i') };
            }
            
            if (activo !== undefined) {
                filtro.activo = activo === 'true';
            }

            // Paginación
            const skip = (parseInt(page) - 1) * parseInt(limit);
            
            const [empleados, total] = await Promise.all([
                Empleado.find(filtro)
                    .sort({ fechaCreacion: -1 })
                    .skip(skip)
                    .limit(parseInt(limit))
                    .lean(),
                Empleado.countDocuments(filtro)
            ]);

            // Formatear datos
            const empleadosFormateados = empleados.map(emp => ({
                ...emp,
                id: emp._id,
                _id: undefined,
                __v: undefined,
                salarioFormateado: new Intl.NumberFormat('es-CO', {
                    style: 'currency',
                    currency: 'COP'
                }).format(emp.salario)
            }));

            res.json({
                success: true,
                data: empleadosFormateados,
                pagination: {
                    page: parseInt(page),
                    limit: parseInt(limit),
                    total,
                    pages: Math.ceil(total / parseInt(limit))
                }
            });

        } catch (error) {
            next(error);
        }
    }

    // Obtener empleado por ID
    async obtenerPorId(req, res, next) {
        try {
            const { id } = req.params;
            
            const empleado = await Empleado.findById(id).lean();
            
            if (!empleado) {
                return res.status(404).json({
                    success: false,
                    error: 'Empleado no encontrado'
                });
            }

            // Formatear respuesta
            empleado.id = empleado._id;
            delete empleado._id;
            delete empleado.__v;

            res.json({
                success: true,
                data: empleado
            });

        } catch (error) {
            next(error);
        }
    }

    // Actualizar empleado
    async actualizar(req, res, next) {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({
                    success: false,
                    errors: errors.array()
                });
            }

            const { id } = req.params;
            const datos = req.body;

            // Verificar que no exista otro empleado con el mismo documento
            if (datos.documento) {
                const existe = await Empleado.findOne({
                    documento: datos.documento,
                    _id: { $ne: id }
                });
                
                if (existe) {
                    return res.status(400).json({
                        success: false,
                        error: 'Ya existe otro empleado con este documento'
                    });
                }
            }

            const empleado = await Empleado.findByIdAndUpdate(
                id,
                datos,
                { new: true, runValidators: true }
            ).lean();

            if (!empleado) {
                return res.status(404).json({
                    success: false,
                    error: 'Empleado no encontrado'
                });
            }

            empleado.id = empleado._id;
            delete empleado._id;
            delete empleado.__v;

            res.json({
                success: true,
                data: empleado,
                message: 'Empleado actualizado exitosamente'
            });

        } catch (error) {
            next(error);
        }
    }

    // Eliminar empleado (soft delete)
    async eliminar(req, res, next) {
        try {
            const { id } = req.params;

            const empleado = await Empleado.findByIdAndUpdate(
                id,
                { activo: false },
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
                message: 'Empleado desactivado exitosamente'
            });

        } catch (error) {
            next(error);
        }
    }

    // Estadísticas
    async estadisticas(req, res, next) {
        try {
            const [
                total,
                activos,
                porDepartamento,
                porCargo
            ] = await Promise.all([
                Empleado.countDocuments(),
                Empleado.countDocuments({ activo: true }),
                Empleado.aggregate([
                    { $group: { _id: '$departamento', count: { $sum: 1 } } },
                    { $sort: { count: -1 } }
                ]),
                Empleado.aggregate([
                    { $group: { _id: '$cargo', count: { $sum: 1 } } },
                    { $sort: { count: -1 } }
                ])
            ]);

            res.json({
                success: true,
                data: {
                    total,
                    activos,
                    inactivos: total - activos,
                    porDepartamento,
                    porCargo
                }
            });

        } catch (error) {
            next(error);
        }
    }

    // Buscar empleados por término
    async buscar(req, res, next) {
        try {
            const { termino } = req.query;

            if (!termino || termino.trim().length < 2) {
                return res.status(400).json({
                    success: false,
                    error: 'Término de búsqueda debe tener al menos 2 caracteres'
                });
            }

            const empleados = await Empleado.find({
                $or: [
                    { nombre: { $regex: termino, $options: 'i' } },
                    { documento: { $regex: termino, $options: 'i' } },
                    { correo: { $regex: termino, $options: 'i' } },
                    { cargo: { $regex: termino, $options: 'i' } },
                    { departamento: { $regex: termino, $options: 'i' } }
                ]
            })
            .limit(20)
            .lean();

            const empleadosFormateados = empleados.map(emp => ({
                ...emp,
                id: emp._id,
                _id: undefined,
                __v: undefined
            }));

            res.json({
                success: true,
                data: empleadosFormateados,
                total: empleados.length
            });

        } catch (error) {
            next(error);
        }
    }

    // Exportar empleados a CSV
    async exportarCSV(req, res, next) {
        try {
            const empleados = await Empleado.find().lean();

            // Crear encabezados CSV
            let csv = 'Nombre,Tipo Documento,Documento,Fecha Nacimiento,Nacionalidad,Cargo,Departamento,Salario,Estado\n';
            
            empleados.forEach(emp => {
                csv += `"${emp.nombre || ''}",`;
                csv += `"${emp.tipoDocumento || ''}",`;
                csv += `"${emp.documento || ''}",`;
                csv += `"${emp.fechaNacimiento ? new Date(emp.fechaNacimiento).toISOString().split('T')[0] : ''}",`;
                csv += `"${emp.nacionalidad || ''}",`;
                csv += `"${emp.cargo || ''}",`;
                csv += `"${emp.departamento || ''}",`;
                csv += `"${emp.salario || 0}",`;
                csv += `"${emp.activo ? 'Activo' : 'Inactivo'}"\n`;
            });

            res.setHeader('Content-Type', 'text/csv');
            res.setHeader('Content-Disposition', 'attachment; filename=empleados.csv');
            res.send(csv);

        } catch (error) {
            next(error);
        }
    }
}

module.exports = new EmpleadoController();