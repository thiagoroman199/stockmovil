/**
 * Empleados.js - Manejo de la gestión de empleados
 *
 * Este archivo contiene las funciones necesarias para gestionar
 * los empleados: listar, agregar, editar, eliminar, etc.
 */

// Objeto principal para manejar los empleados
const Empleados = {
    // Inicializar el módulo de empleados
    init() {
        console.log('Inicializando módulo de empleados');

        // Configurar los eventos
        this.setupEventListeners();

        console.log('Módulo de empleados inicializado');
    },

    // Configurar los listeners de eventos
    setupEventListeners() {
        // Configurar la búsqueda
        document.getElementById('empleados-search-btn').addEventListener('click', () => {
            this.searchEmpleados();
        });

        document.getElementById('empleados-search').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.searchEmpleados();
            }
        });

        document.getElementById('empleados-search-clear').addEventListener('click', () => {
            document.getElementById('empleados-search').value = '';
            this.loadEmpleados();
        });

        // Navegación a la sección de empleados
        document.getElementById('nav-empleados').addEventListener('click', (e) => {
            e.preventDefault();

            // Verificar si el usuario está autenticado
            if (!Auth.isAuthenticated()) {
                App.showNotification('Acceso restringido', 'Debe iniciar sesión para acceder al sistema', 'warning');
                App.checkAuthentication();
                return;
            }

            // Verificar si el usuario tiene permisos de administrador
            if (!Auth.isAdmin()) {
                App.showNotification('Acceso restringido', 'Solo los administradores pueden gestionar empleados', 'warning');
                return;
            }

            // Cargar los empleados
            this.loadEmpleados();

            // Mostrar la sección de empleados
            this.showSection();
        });

        // Botón para nuevo empleado
        document.getElementById('btn-nuevo-empleado').addEventListener('click', () => {
            // Verificar si el usuario tiene permisos de administrador
            if (!Auth.isAdmin()) {
                App.showNotification('Acceso restringido', 'Solo los administradores pueden agregar empleados', 'warning');
                return;
            }

            this.showNuevoEmpleadoForm();
        });
    },

    // Mostrar la sección de empleados y ocultar las demás
    showSection() {
        // Ocultar todas las secciones
        document.getElementById('inventario-section').classList.add('d-none');
        document.getElementById('agregar-section').classList.add('d-none');
        document.getElementById('auth-section').classList.add('d-none');
        document.getElementById('usuarios-section').classList.add('d-none');
        document.getElementById('usuario-form-section').classList.add('d-none');
        document.getElementById('stock-section').classList.add('d-none');
        document.getElementById('ventas-section').classList.add('d-none');
        document.getElementById('clientes-section').classList.add('d-none');

        // Mostrar la sección de empleados
        document.getElementById('empleados-section').classList.remove('d-none');

        // Actualizar la navegación
        document.getElementById('nav-inventario').classList.remove('active');
        document.getElementById('nav-agregar').classList.remove('active');
        document.getElementById('nav-usuarios').classList.remove('active');
        document.getElementById('nav-stock').classList.remove('active');
        document.getElementById('nav-ventas').classList.remove('active');
        document.getElementById('nav-empleados').classList.add('active');
        document.getElementById('nav-clientes').classList.remove('active');
    },

    // Buscar empleados
    async searchEmpleados() {
        try {
            const searchTerm = document.getElementById('empleados-search').value.toLowerCase().trim();

            if (!searchTerm) {
                this.loadEmpleados();
                return;
            }

            // Obtener todos los empleados
            const empleados = await DB.empleados.getAll();

            // Filtrar empleados que coincidan con el término de búsqueda
            const empleadosFiltrados = empleados.filter(empleado => {
                return (
                    // Buscar en nombre
                    empleado.nombre.toLowerCase().includes(searchTerm) ||
                    // Buscar en puesto
                    (empleado.puesto && empleado.puesto.toLowerCase().includes(searchTerm)) ||
                    // Buscar en teléfono
                    (empleado.telefono && empleado.telefono.toLowerCase().includes(searchTerm)) ||
                    // Buscar en email
                    (empleado.email && empleado.email.toLowerCase().includes(searchTerm)) ||
                    // Buscar en CVU/ALIAS
                    (empleado.cvu && empleado.cvu.toLowerCase().includes(searchTerm)) ||
                    // Buscar en ID (convertido a string)
                    empleado.id.toString().includes(searchTerm)
                );
            });

            // Renderizar la tabla con los resultados
            this.renderEmpleadosTable(empleadosFiltrados);

            // Mostrar mensaje de resultados
            if (empleadosFiltrados.length === 0) {
                App.showNotification('Información', 'No se encontraron empleados que coincidan con la búsqueda', 'info');
            } else {
                App.showNotification('Información', `Se encontraron ${empleadosFiltrados.length} empleados`, 'info');
            }
        } catch (error) {
            console.error('Error al buscar empleados:', error);
            App.showNotification('Error', 'Error al buscar empleados', 'error');
        }
    },

    // Cargar los empleados
    async loadEmpleados() {
        try {
            const empleados = await DB.empleados.getAll();
            this.renderEmpleadosTable(empleados);
        } catch (error) {
            console.error('Error al cargar empleados:', error);
            App.showNotification('Error', 'Error al cargar los empleados', 'error');
        }
    },

    // Renderizar la tabla de empleados
    renderEmpleadosTable(empleados) {
        const tableBody = document.getElementById('empleados-table-body');
        const noEmpleadosMessage = document.getElementById('no-empleados-message');

        // Limpiar la tabla
        tableBody.innerHTML = '';

        if (empleados.length === 0) {
            // Mostrar mensaje si no hay empleados
            noEmpleadosMessage.classList.remove('d-none');
            return;
        }

        // Ocultar mensaje si hay empleados
        noEmpleadosMessage.classList.add('d-none');

        // Renderizar cada empleado
        empleados.forEach(empleado => {
            const row = document.createElement('tr');

            row.innerHTML = `
                <td>${empleado.id}</td>
                <td>${empleado.nombre}</td>
                <td>${empleado.cargo}</td>
                <td>${empleado.telefono}</td>
                <td>${empleado.email}</td>
                <td class="action-buttons">
                    <button class="btn btn-sm btn-info view-empleado-btn" data-id="${empleado.id}" title="Ver detalles">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn btn-sm btn-primary edit-empleado-btn" data-id="${empleado.id}" title="Editar">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-danger delete-empleado-btn" data-id="${empleado.id}" title="Eliminar">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            `;

            tableBody.appendChild(row);
        });

        // Agregar eventos a los botones de acción
        this.addActionButtonEvents();
    },

    // Agregar eventos a los botones de acción en la tabla
    addActionButtonEvents() {
        // Botones de ver detalles
        document.querySelectorAll('.view-empleado-btn').forEach(button => {
            button.addEventListener('click', () => {
                const empleadoId = parseInt(button.getAttribute('data-id'));
                this.showEmpleadoDetails(empleadoId);
            });
        });

        // Botones de editar
        document.querySelectorAll('.edit-empleado-btn').forEach(button => {
            button.addEventListener('click', () => {
                const empleadoId = parseInt(button.getAttribute('data-id'));
                this.showEditEmpleadoForm(empleadoId);
            });
        });

        // Botones de eliminar
        document.querySelectorAll('.delete-empleado-btn').forEach(button => {
            button.addEventListener('click', () => {
                const empleadoId = parseInt(button.getAttribute('data-id'));
                this.confirmDeleteEmpleado(empleadoId);
            });
        });
    },

    // Mostrar detalles de un empleado
    async showEmpleadoDetails(empleadoId) {
        try {
            const empleado = await DB.empleados.getById(empleadoId);

            if (!empleado) {
                App.showNotification('Error', 'Empleado no encontrado', 'error');
                return;
            }

            // Llenar los detalles del empleado en el modal
            document.getElementById('empleado-detalle-nombre').textContent = empleado.nombre;
            document.getElementById('empleado-detalle-cargo').textContent = empleado.cargo;
            document.getElementById('empleado-detalle-telefono').textContent = empleado.telefono;
            document.getElementById('empleado-detalle-email').textContent = empleado.email;
            document.getElementById('empleado-detalle-direccion').textContent = empleado.direccion;

            // Formatear la fecha de contratación
            const fechaContratacion = empleado.fechaContratacion ? new Date(empleado.fechaContratacion) : null;
            let fechaFormateada = 'No disponible';
            if (fechaContratacion) {
                fechaFormateada = fechaContratacion.toLocaleDateString('es-ES', {
                    day: '2-digit',
                    month: 'long',
                    year: 'numeric'
                });
            }
            document.getElementById('empleado-detalle-fecha-contratacion').textContent = fechaFormateada;

            // Formatear el salario
            document.getElementById('empleado-detalle-salario').textContent = `$${empleado.salario.toFixed(2)}`;

            // Mostrar CVU/ALIAS
            document.getElementById('empleado-detalle-cvu').textContent = empleado.cvu || 'No disponible';

            // Calcular antigüedad
            let antiguedad = 'No disponible';
            if (fechaContratacion) {
                const hoy = new Date();
                const diferenciaMeses = (hoy.getFullYear() - fechaContratacion.getFullYear()) * 12 +
                                        (hoy.getMonth() - fechaContratacion.getMonth());

                const años = Math.floor(diferenciaMeses / 12);
                const meses = diferenciaMeses % 12;

                if (años > 0 && meses > 0) {
                    antiguedad = `${años} año${años !== 1 ? 's' : ''} y ${meses} mes${meses !== 1 ? 'es' : ''}`;
                } else if (años > 0) {
                    antiguedad = `${años} año${años !== 1 ? 's' : ''}`;
                } else {
                    antiguedad = `${meses} mes${meses !== 1 ? 'es' : ''}`;
                }
            }
            document.getElementById('empleado-detalle-antiguedad').textContent = antiguedad;

            // Configurar el botón de editar
            const btnEditar = document.getElementById('btn-editar-desde-detalle');
            btnEditar.onclick = () => {
                // Cerrar el modal de detalles
                const modalDetalles = bootstrap.Modal.getInstance(document.getElementById('ver-empleado-modal'));
                modalDetalles.hide();

                // Abrir el modal de edición
                setTimeout(() => {
                    this.showEditEmpleadoForm(empleadoId);
                }, 500); // Esperar a que se cierre el modal anterior
            };

            // Mostrar el modal
            const modal = new bootstrap.Modal(document.getElementById('ver-empleado-modal'));
            modal.show();
        } catch (error) {
            console.error('Error al cargar detalles del empleado:', error);
            App.showNotification('Error', 'Error al cargar detalles del empleado', 'error');
        }
    },

    // Este método ha sido reemplazado por la nueva implementación

    // Confirmar eliminación de un empleado
    confirmDeleteEmpleado(empleadoId) {
        // En una implementación real, aquí se mostraría un modal de confirmación
        // Por ahora, simplemente mostraremos un confirm
        if (confirm(`¿Estás seguro de que deseas eliminar al empleado #${empleadoId}?`)) {
            this.deleteEmpleado(empleadoId);
        }
    },

    // Eliminar un empleado
    async deleteEmpleado(empleadoId) {
        try {
            // Eliminar el empleado de la base de datos
            await DB.empleados.delete(empleadoId);
            App.showNotification('Éxito', `Empleado #${empleadoId} eliminado correctamente`, 'success');
            this.loadEmpleados();
        } catch (error) {
            console.error('Error al eliminar empleado:', error);
            App.showNotification('Error', 'Error al eliminar el empleado', 'error');
        }
    },

    // Mostrar formulario para nuevo empleado
    showNuevoEmpleadoForm() {
        // Limpiar el formulario
        document.getElementById('empleado-form').reset();
        document.getElementById('empleado-id').value = '';
        document.getElementById('empleado-form-title').textContent = 'Nuevo Empleado';

        // Establecer la fecha actual
        const fechaActual = new Date();
        const fechaFormateada = fechaActual.toISOString().split('T')[0];
        document.getElementById('empleado-fecha-contratacion').value = fechaFormateada;

        // Mostrar el modal
        const modal = new bootstrap.Modal(document.getElementById('nuevo-empleado-modal'));
        modal.show();

        // Configurar eventos del modal si no se han configurado antes
        if (!this.modalEventsConfigured) {
            this.setupModalEvents();
            this.modalEventsConfigured = true;
        }
    },

    // Configurar eventos del modal de nuevo empleado
    setupModalEvents() {
        // Botón para guardar empleado
        document.getElementById('btn-guardar-empleado').addEventListener('click', () => {
            this.guardarEmpleado();
        });
    },

    // Guardar empleado
    async guardarEmpleado() {
        try {
            // Validar formulario
            const form = document.getElementById('empleado-form');
            if (!form.checkValidity()) {
                form.reportValidity();
                return;
            }

            // Recopilar datos del formulario
            const empleadoId = document.getElementById('empleado-id').value;
            const empleado = {
                nombre: document.getElementById('empleado-nombre').value,
                cargo: document.getElementById('empleado-cargo').value,
                telefono: document.getElementById('empleado-telefono').value,
                email: document.getElementById('empleado-email').value,
                direccion: document.getElementById('empleado-direccion').value,
                fechaContratacion: document.getElementById('empleado-fecha-contratacion').value,
                salario: parseFloat(document.getElementById('empleado-salario').value),
                cvu: document.getElementById('empleado-cvu').value,
                createdAt: new Date().toISOString()
            };

            if (empleadoId) {
                // Actualizar empleado existente
                empleado.id = parseInt(empleadoId);
                await DB.empleados.update(empleado);
                App.showNotification('Éxito', 'Empleado actualizado correctamente', 'success');
            } else {
                // Crear nuevo empleado
                await DB.empleados.add(empleado);
                App.showNotification('Éxito', 'Empleado registrado correctamente', 'success');
            }

            // Cerrar el modal
            const modal = bootstrap.Modal.getInstance(document.getElementById('nuevo-empleado-modal'));
            modal.hide();

            // Recargar la lista de empleados
            this.loadEmpleados();
        } catch (error) {
            console.error('Error al guardar empleado:', error);
            App.showNotification('Error', 'Error al guardar el empleado', 'error');
        }
    },

    // Mostrar formulario para editar un empleado
    async showEditEmpleadoForm(empleadoId) {
        try {
            const empleado = await DB.empleados.getById(empleadoId);

            if (!empleado) {
                App.showNotification('Error', 'Empleado no encontrado', 'error');
                return;
            }

            // Llenar el formulario con los datos del empleado
            document.getElementById('empleado-id').value = empleado.id;
            document.getElementById('empleado-nombre').value = empleado.nombre;
            document.getElementById('empleado-cargo').value = empleado.cargo;
            document.getElementById('empleado-telefono').value = empleado.telefono;
            document.getElementById('empleado-email').value = empleado.email;
            document.getElementById('empleado-direccion').value = empleado.direccion;

            // Formatear la fecha de contratación
            const fechaContratacion = empleado.fechaContratacion ? empleado.fechaContratacion.split('T')[0] : '';
            document.getElementById('empleado-fecha-contratacion').value = fechaContratacion;

            document.getElementById('empleado-salario').value = empleado.salario;
            document.getElementById('empleado-cvu').value = empleado.cvu || '';

            document.getElementById('empleado-form-title').textContent = 'Editar Empleado';

            // Mostrar el modal
            const modal = new bootstrap.Modal(document.getElementById('nuevo-empleado-modal'));
            modal.show();

            // Configurar eventos del modal si no se han configurado antes
            if (!this.modalEventsConfigured) {
                this.setupModalEvents();
                this.modalEventsConfigured = true;
            }
        } catch (error) {
            console.error('Error al cargar empleado para editar:', error);
            App.showNotification('Error', 'Error al cargar empleado para editar', 'error');
        }
    }
};

// Inicializar el módulo de empleados cuando se carga la página
document.addEventListener('DOMContentLoaded', () => {
    // La inicialización se hará desde app.js para asegurar que DB esté inicializado primero
});
