/**
 * Clientes.js - Manejo de la gestión de clientes
 *
 * Este archivo contiene las funciones necesarias para gestionar
 * los clientes: listar, agregar, editar, eliminar, etc.
 */

// Objeto principal para manejar los clientes
const Clientes = {
    // Inicializar el módulo de clientes
    init() {
        console.log('Inicializando módulo de clientes');

        // Configurar los eventos
        this.setupEventListeners();

        console.log('Módulo de clientes inicializado');
    },

    // Configurar los listeners de eventos
    setupEventListeners() {
        // Configurar la búsqueda
        document.getElementById('clientes-search-btn').addEventListener('click', () => {
            this.searchClientes();
        });

        document.getElementById('clientes-search').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.searchClientes();
            }
        });

        document.getElementById('clientes-search-clear').addEventListener('click', () => {
            document.getElementById('clientes-search').value = '';
            this.loadClientes();
        });

        // Navegación a la sección de clientes
        document.getElementById('nav-clientes').addEventListener('click', (e) => {
            e.preventDefault();

            // Verificar si el usuario está autenticado
            if (!Auth.isAuthenticated()) {
                App.showNotification('Acceso restringido', 'Debe iniciar sesión para acceder al sistema', 'warning');
                App.checkAuthentication();
                return;
            }

            // Cargar los clientes
            this.loadClientes();

            // Mostrar la sección de clientes
            this.showSection();
        });

        // Botón para nuevo cliente
        document.getElementById('btn-nuevo-cliente').addEventListener('click', () => {
            // Verificar si el usuario tiene permisos de administrador
            if (!Auth.isAdmin()) {
                App.showNotification('Acceso restringido', 'Solo los administradores pueden agregar clientes', 'warning');
                return;
            }

            this.showNuevoClienteForm();
        });
    },

    // Mostrar la sección de clientes y ocultar las demás
    showSection() {
        // Ocultar todas las secciones
        document.getElementById('inventario-section').classList.add('d-none');
        document.getElementById('agregar-section').classList.add('d-none');
        document.getElementById('auth-section').classList.add('d-none');
        document.getElementById('usuarios-section').classList.add('d-none');
        document.getElementById('usuario-form-section').classList.add('d-none');
        document.getElementById('stock-section').classList.add('d-none');
        document.getElementById('ventas-section').classList.add('d-none');
        document.getElementById('empleados-section').classList.add('d-none');

        // Mostrar la sección de clientes
        document.getElementById('clientes-section').classList.remove('d-none');

        // Actualizar la navegación
        document.getElementById('nav-inventario').classList.remove('active');
        document.getElementById('nav-agregar').classList.remove('active');
        document.getElementById('nav-usuarios').classList.remove('active');
        document.getElementById('nav-stock').classList.remove('active');
        document.getElementById('nav-ventas').classList.remove('active');
        document.getElementById('nav-empleados').classList.remove('active');
        document.getElementById('nav-clientes').classList.add('active');
    },

    // Buscar clientes
    async searchClientes() {
        try {
            const searchTerm = document.getElementById('clientes-search').value.toLowerCase().trim();

            if (!searchTerm) {
                this.loadClientes();
                return;
            }

            // Obtener todos los clientes
            const clientes = await DB.clientes.getAll();

            // Filtrar clientes que coincidan con el término de búsqueda
            const clientesFiltrados = clientes.filter(cliente => {
                return (
                    // Buscar en nombre
                    cliente.nombre.toLowerCase().includes(searchTerm) ||
                    // Buscar en teléfono
                    (cliente.telefono && cliente.telefono.toLowerCase().includes(searchTerm)) ||
                    // Buscar en email
                    (cliente.email && cliente.email.toLowerCase().includes(searchTerm)) ||
                    // Buscar en dirección
                    (cliente.direccion && cliente.direccion.toLowerCase().includes(searchTerm)) ||
                    // Buscar en ID (convertido a string)
                    cliente.id.toString().includes(searchTerm)
                );
            });

            // Renderizar la tabla con los resultados
            this.renderClientesTable(clientesFiltrados);

            // Mostrar mensaje de resultados
            if (clientesFiltrados.length === 0) {
                App.showNotification('Información', 'No se encontraron clientes que coincidan con la búsqueda', 'info');
            } else {
                App.showNotification('Información', `Se encontraron ${clientesFiltrados.length} clientes`, 'info');
            }
        } catch (error) {
            console.error('Error al buscar clientes:', error);
            App.showNotification('Error', 'Error al buscar clientes', 'error');
        }
    },

    // Cargar los clientes
    async loadClientes() {
        try {
            const clientes = await DB.clientes.getAll();
            this.renderClientesTable(clientes);
        } catch (error) {
            console.error('Error al cargar clientes:', error);
            App.showNotification('Error', 'Error al cargar los clientes', 'error');
        }
    },

    // Renderizar la tabla de clientes
    renderClientesTable(clientes) {
        const tableBody = document.getElementById('clientes-table-body');
        const noClientesMessage = document.getElementById('no-clientes-message');

        // Limpiar la tabla
        tableBody.innerHTML = '';

        if (clientes.length === 0) {
            // Mostrar mensaje si no hay clientes
            noClientesMessage.classList.remove('d-none');
            return;
        }

        // Ocultar mensaje si hay clientes
        noClientesMessage.classList.add('d-none');

        // Renderizar cada cliente
        clientes.forEach(cliente => {
            const row = document.createElement('tr');

            // Determinar si mostrar los botones de editar según el rol
            const isAdmin = Auth.isAdmin();

            row.innerHTML = `
                <td>${cliente.id}</td>
                <td>${cliente.nombre}</td>
                <td>${cliente.telefono}</td>
                <td>${cliente.email}</td>
                <td>${cliente.direccion}</td>
                <td class="action-buttons">
                    <button class="btn btn-sm btn-info view-cliente-btn" data-id="${cliente.id}" title="Ver detalles">
                        <i class="fas fa-eye"></i>
                    </button>
                    ${isAdmin ? `
                    <button class="btn btn-sm btn-primary edit-cliente-btn" data-id="${cliente.id}" title="Editar">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-danger delete-cliente-btn" data-id="${cliente.id}" title="Eliminar">
                        <i class="fas fa-trash"></i>
                    </button>
                    ` : ''}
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
        document.querySelectorAll('.view-cliente-btn').forEach(button => {
            button.addEventListener('click', () => {
                const clienteId = parseInt(button.getAttribute('data-id'));
                this.showClienteDetails(clienteId);
            });
        });

        // Botones de editar
        document.querySelectorAll('.edit-cliente-btn').forEach(button => {
            button.addEventListener('click', () => {
                if (!Auth.isAdmin()) {
                    App.showNotification('Acceso restringido', 'Solo los administradores pueden editar clientes', 'warning');
                    return;
                }

                const clienteId = parseInt(button.getAttribute('data-id'));
                this.showEditClienteForm(clienteId);
            });
        });

        // Botones de eliminar
        document.querySelectorAll('.delete-cliente-btn').forEach(button => {
            button.addEventListener('click', () => {
                if (!Auth.isAdmin()) {
                    App.showNotification('Acceso restringido', 'Solo los administradores pueden eliminar clientes', 'warning');
                    return;
                }

                const clienteId = parseInt(button.getAttribute('data-id'));
                this.confirmDeleteCliente(clienteId);
            });
        });
    },

    // Mostrar detalles de un cliente
    async showClienteDetails(clienteId) {
        try {
            const cliente = await DB.clientes.getById(clienteId);

            if (!cliente) {
                App.showNotification('Error', 'Cliente no encontrado', 'error');
                return;
            }

            // Llenar los detalles del cliente en el modal
            document.getElementById('cliente-detalle-nombre').textContent = cliente.nombre;
            document.getElementById('cliente-detalle-tipo').textContent = cliente.tipo || 'Particular';
            document.getElementById('cliente-detalle-telefono').textContent = cliente.telefono;
            document.getElementById('cliente-detalle-email').textContent = cliente.email;
            document.getElementById('cliente-detalle-direccion').textContent = cliente.direccion;
            document.getElementById('cliente-detalle-notas').textContent = cliente.notas || 'Sin notas';

            // Buscar compras del cliente
            const ventas = await DB.ventas.getAll();
            const comprasCliente = ventas.filter(venta => venta.clienteId === cliente.id || venta.cliente === cliente.nombre);

            // Mostrar historial de compras
            const comprasElement = document.getElementById('cliente-detalle-compras');
            if (comprasCliente.length > 0) {
                let comprasHTML = '<div class="table-responsive"><table class="table table-sm"><thead><tr><th>Fecha</th><th>Total</th><th>Estado</th></tr></thead><tbody>';

                comprasCliente.forEach(compra => {
                    const fecha = new Date(compra.fecha).toLocaleDateString('es-ES');
                    const total = `$${compra.total.toFixed(2)}`;
                    const estadoClass = compra.estado === 'Completada' ? 'bg-success' : 'bg-warning';

                    comprasHTML += `<tr>
                        <td>${fecha}</td>
                        <td>${total}</td>
                        <td><span class="badge ${estadoClass}">${compra.estado}</span></td>
                    </tr>`;
                });

                comprasHTML += '</tbody></table></div>';
                comprasElement.innerHTML = comprasHTML;
            } else {
                comprasElement.textContent = 'No hay compras registradas';
            }

            // Configurar el botón de editar
            const btnEditar = document.getElementById('btn-editar-cliente-desde-detalle');
            btnEditar.onclick = () => {
                // Cerrar el modal de detalles
                const modalDetalles = bootstrap.Modal.getInstance(document.getElementById('ver-cliente-modal'));
                modalDetalles.hide();

                // Abrir el modal de edición
                setTimeout(() => {
                    this.showEditClienteForm(clienteId);
                }, 500); // Esperar a que se cierre el modal anterior
            };

            // Mostrar el modal
            const modal = new bootstrap.Modal(document.getElementById('ver-cliente-modal'));
            modal.show();
        } catch (error) {
            console.error('Error al cargar detalles del cliente:', error);
            App.showNotification('Error', 'Error al cargar detalles del cliente', 'error');
        }
    },

    // Este método ha sido reemplazado por la nueva implementación

    // Confirmar eliminación de un cliente
    confirmDeleteCliente(clienteId) {
        // En una implementación real, aquí se mostraría un modal de confirmación
        // Por ahora, simplemente mostraremos un confirm
        if (confirm(`¿Estás seguro de que deseas eliminar al cliente #${clienteId}?`)) {
            this.deleteCliente(clienteId);
        }
    },

    // Eliminar un cliente
    async deleteCliente(clienteId) {
        try {
            // Eliminar el cliente de la base de datos
            await DB.clientes.delete(clienteId);
            App.showNotification('Éxito', `Cliente #${clienteId} eliminado correctamente`, 'success');
            this.loadClientes();
        } catch (error) {
            console.error('Error al eliminar cliente:', error);
            App.showNotification('Error', 'Error al eliminar el cliente', 'error');
        }
    },

    // Mostrar formulario para nuevo cliente
    showNuevoClienteForm() {
        // Limpiar el formulario
        document.getElementById('cliente-form').reset();
        document.getElementById('cliente-id').value = '';
        document.getElementById('cliente-form-title').textContent = 'Nuevo Cliente';

        // Mostrar el modal
        const modal = new bootstrap.Modal(document.getElementById('nuevo-cliente-modal'));
        modal.show();

        // Configurar eventos del modal si no se han configurado antes
        if (!this.modalEventsConfigured) {
            this.setupModalEvents();
            this.modalEventsConfigured = true;
        }
    },

    // Configurar eventos del modal de nuevo cliente
    setupModalEvents() {
        // Botón para guardar cliente
        document.getElementById('btn-guardar-cliente').addEventListener('click', () => {
            this.guardarCliente();
        });
    },

    // Guardar cliente
    async guardarCliente() {
        try {
            // Validar formulario
            const form = document.getElementById('cliente-form');
            if (!form.checkValidity()) {
                form.reportValidity();
                return;
            }

            // Recopilar datos del formulario
            const clienteId = document.getElementById('cliente-id').value;
            const cliente = {
                nombre: document.getElementById('cliente-nombre').value,
                telefono: document.getElementById('cliente-telefono').value,
                email: document.getElementById('cliente-email').value,
                direccion: document.getElementById('cliente-direccion').value,
                tipo: document.getElementById('cliente-tipo').value,
                notas: document.getElementById('cliente-notas').value,
                createdAt: new Date().toISOString()
            };

            if (clienteId) {
                // Actualizar cliente existente
                cliente.id = parseInt(clienteId);
                await DB.clientes.update(cliente);
                App.showNotification('Éxito', 'Cliente actualizado correctamente', 'success');
            } else {
                // Crear nuevo cliente
                await DB.clientes.add(cliente);
                App.showNotification('Éxito', 'Cliente registrado correctamente', 'success');
            }

            // Cerrar el modal
            const modal = bootstrap.Modal.getInstance(document.getElementById('nuevo-cliente-modal'));
            modal.hide();

            // Recargar la lista de clientes
            this.loadClientes();
        } catch (error) {
            console.error('Error al guardar cliente:', error);
            App.showNotification('Error', 'Error al guardar el cliente', 'error');
        }
    },

    // Mostrar formulario para editar un cliente
    async showEditClienteForm(clienteId) {
        try {
            const cliente = await DB.clientes.getById(clienteId);

            if (!cliente) {
                App.showNotification('Error', 'Cliente no encontrado', 'error');
                return;
            }

            // Llenar el formulario con los datos del cliente
            document.getElementById('cliente-id').value = cliente.id;
            document.getElementById('cliente-nombre').value = cliente.nombre;
            document.getElementById('cliente-telefono').value = cliente.telefono;
            document.getElementById('cliente-email').value = cliente.email;
            document.getElementById('cliente-direccion').value = cliente.direccion;
            document.getElementById('cliente-tipo').value = cliente.tipo || 'Particular';
            document.getElementById('cliente-notas').value = cliente.notas || '';

            document.getElementById('cliente-form-title').textContent = 'Editar Cliente';

            // Mostrar el modal
            const modal = new bootstrap.Modal(document.getElementById('nuevo-cliente-modal'));
            modal.show();

            // Configurar eventos del modal si no se han configurado antes
            if (!this.modalEventsConfigured) {
                this.setupModalEvents();
                this.modalEventsConfigured = true;
            }
        } catch (error) {
            console.error('Error al cargar cliente para editar:', error);
            App.showNotification('Error', 'Error al cargar cliente para editar', 'error');
        }
    }
};

// Inicializar el módulo de clientes cuando se carga la página
document.addEventListener('DOMContentLoaded', () => {
    // La inicialización se hará desde app.js para asegurar que DB esté inicializado primero
});
