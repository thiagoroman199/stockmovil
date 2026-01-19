/**
 * Ventas.js - Manejo del registro de ventas
 *
 * Este archivo contiene las funciones necesarias para gestionar
 * el registro de ventas.
 */

// Objeto principal para manejar las ventas
const Ventas = {
    // Inicializar el módulo de ventas
    init() {
        console.log('Inicializando módulo de ventas');

        // Configurar los eventos
        this.setupEventListeners();

        console.log('Módulo de ventas inicializado');
    },

    // Configurar los listeners de eventos
    setupEventListeners() {
        // Configurar la búsqueda
        document.getElementById('ventas-search-btn').addEventListener('click', () => {
            this.searchVentas();
        });

        document.getElementById('ventas-search').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.searchVentas();
            }
        });

        document.getElementById('ventas-search-clear').addEventListener('click', () => {
            document.getElementById('ventas-search').value = '';
            this.loadVentas();
        });

        // Configurar el filtro por fecha
        document.getElementById('ventas-date-filter-btn').addEventListener('click', () => {
            this.filterVentasByDate();
        });

        document.getElementById('ventas-date-filter').addEventListener('change', () => {
            this.filterVentasByDate();
        });

        document.getElementById('ventas-date-filter-clear').addEventListener('click', () => {
            document.getElementById('ventas-date-filter').value = '';
            this.loadVentas();
        });

        // Navegación a la sección de ventas
        document.getElementById('nav-ventas').addEventListener('click', (e) => {
            e.preventDefault();

            // Verificar si el usuario está autenticado
            if (!Auth.isAuthenticated()) {
                App.showNotification('Acceso restringido', 'Debe iniciar sesión para acceder al sistema', 'warning');
                App.checkAuthentication();
                return;
            }

            // Cargar las ventas
            this.loadVentas();

            // Mostrar la sección de ventas
            this.showSection();
        });

        // Botón para nueva venta
        document.getElementById('btn-nueva-venta').addEventListener('click', () => {
            // Verificar si el usuario tiene permisos de administrador
            if (!Auth.isAdmin()) {
                App.showNotification('Acceso restringido', 'Solo los administradores pueden registrar nuevas ventas', 'warning');
                return;
            }

            this.showNuevaVentaForm();
        });
    },

    // Mostrar la sección de ventas y ocultar las demás
    showSection() {
        // Ocultar todas las secciones
        document.getElementById('inventario-section').classList.add('d-none');
        document.getElementById('agregar-section').classList.add('d-none');
        document.getElementById('auth-section').classList.add('d-none');
        document.getElementById('usuarios-section').classList.add('d-none');
        document.getElementById('usuario-form-section').classList.add('d-none');
        document.getElementById('stock-section').classList.add('d-none');
        document.getElementById('empleados-section').classList.add('d-none');
        document.getElementById('clientes-section').classList.add('d-none');

        // Mostrar la sección de ventas
        document.getElementById('ventas-section').classList.remove('d-none');

        // Actualizar la navegación
        document.getElementById('nav-inventario').classList.remove('active');
        document.getElementById('nav-agregar').classList.remove('active');
        document.getElementById('nav-usuarios').classList.remove('active');
        document.getElementById('nav-stock').classList.remove('active');
        document.getElementById('nav-ventas').classList.add('active');
        document.getElementById('nav-empleados').classList.remove('active');
        document.getElementById('nav-clientes').classList.remove('active');
    },

    // Cargar las ventas
    async loadVentas() {
        try {
            const ventas = await DB.ventas.getAll();
            this.renderVentasTable(ventas);
            this.updateResumenVentas(ventas);
            this.setupFiltroMeses(ventas);
        } catch (error) {
            console.error('Error al cargar ventas:', error);
            App.showNotification('Error', 'Error al cargar las ventas', 'error');
        }
    },

    // Configurar el filtro de meses
    setupFiltroMeses(ventas) {
        // Obtener los años únicos de las ventas
        const años = [...new Set(ventas.map(venta => new Date(venta.fecha).getFullYear()))];
        años.sort((a, b) => b - a); // Ordenar de más reciente a más antiguo

        // Si no hay años (no hay ventas), añadir el año actual
        if (años.length === 0) {
            años.push(new Date().getFullYear());
        }

        // Llenar el selector de años
        const añoSelect = document.getElementById('anio-filtro');
        añoSelect.innerHTML = '';

        años.forEach(año => {
            const option = document.createElement('option');
            option.value = año;
            option.textContent = año;
            añoSelect.appendChild(option);
        });

        // Establecer el mes actual en el selector
        const mesActual = new Date().getMonth();
        document.getElementById('mes-filtro').value = mesActual;

        // Configurar eventos de cambio para los selectores
        document.getElementById('mes-filtro').addEventListener('change', () => this.filtrarVentasPorMes());
        document.getElementById('anio-filtro').addEventListener('change', () => this.filtrarVentasPorMes());

        // Aplicar el filtro inicial
        this.filtrarVentasPorMes();
    },

    // Filtrar ventas por fecha
    async filterVentasByDate() {
        try {
            const dateFilter = document.getElementById('ventas-date-filter').value;

            if (!dateFilter) {
                this.loadVentas();
                return;
            }

            // Obtener todas las ventas
            const todasLasVentas = await DB.ventas.getAll();

            // Convertir la fecha seleccionada a un objeto Date
            const fechaSeleccionada = new Date(dateFilter);
            fechaSeleccionada.setHours(0, 0, 0, 0); // Establecer a inicio del día

            // Calcular el final del día
            const finDia = new Date(fechaSeleccionada);
            finDia.setHours(23, 59, 59, 999);

            // Filtrar ventas que coincidan con la fecha seleccionada
            const ventasFiltradas = todasLasVentas.filter(venta => {
                const fechaVenta = new Date(venta.fecha);
                return fechaVenta >= fechaSeleccionada && fechaVenta <= finDia;
            });

            // Actualizar la tabla con los resultados
            this.renderVentasTable(ventasFiltradas);

            // Formatear la fecha para mostrar en el mensaje
            const fechaFormateada = fechaSeleccionada.toLocaleDateString('es-ES', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric'
            });

            // Mostrar mensaje de resultados
            if (ventasFiltradas.length === 0) {
                App.showNotification('Información', `No se encontraron ventas para la fecha ${fechaFormateada}`, 'info');
            } else {
                App.showNotification('Información', `Se encontraron ${ventasFiltradas.length} ventas para la fecha ${fechaFormateada}`, 'info');
            }
        } catch (error) {
            console.error('Error al filtrar ventas por fecha:', error);
            App.showNotification('Error', 'Error al filtrar ventas por fecha', 'error');
        }
    },

    // Buscar ventas
    async searchVentas() {
        try {
            const searchTerm = document.getElementById('ventas-search').value.toLowerCase().trim();

            if (!searchTerm) {
                this.loadVentas();
                return;
            }

            // Obtener todas las ventas
            const todasLasVentas = await DB.ventas.getAll();

            // Filtrar ventas que coincidan con el término de búsqueda
            const ventasFiltradas = todasLasVentas.filter(venta => {
                return (
                    // Buscar en cliente
                    venta.cliente.toLowerCase().includes(searchTerm) ||
                    // Buscar en estado
                    venta.estado.toLowerCase().includes(searchTerm) ||
                    // Buscar en método de pago
                    (venta.metodoPago && venta.metodoPago.toLowerCase().includes(searchTerm)) ||
                    // Buscar en ID (convertido a string)
                    venta.id.toString().includes(searchTerm) ||
                    // Buscar en total (convertido a string)
                    venta.total.toString().includes(searchTerm)
                );
            });

            // Actualizar la tabla con los resultados
            this.renderVentasTable(ventasFiltradas);

            // Mostrar mensaje de resultados
            if (ventasFiltradas.length === 0) {
                App.showNotification('Información', 'No se encontraron ventas que coincidan con la búsqueda', 'info');
            } else {
                App.showNotification('Información', `Se encontraron ${ventasFiltradas.length} ventas`, 'info');
            }
        } catch (error) {
            console.error('Error al buscar ventas:', error);
            App.showNotification('Error', 'Error al buscar ventas', 'error');
        }
    },

    // Filtrar ventas por mes
    async filtrarVentasPorMes() {
        try {
            const mesSeleccionado = document.getElementById('mes-filtro').value;
            const añoSeleccionado = document.getElementById('anio-filtro').value;

            // Obtener todas las ventas
            const todasLasVentas = await DB.ventas.getAll();

            let ventasFiltradas;

            if (mesSeleccionado === 'todos') {
                // Si se seleccionó "Todos los meses", filtrar solo por año
                ventasFiltradas = todasLasVentas.filter(venta => {
                    const fechaVenta = new Date(venta.fecha);
                    return fechaVenta.getFullYear() === parseInt(añoSeleccionado);
                });
            } else {
                // Filtrar por mes y año
                ventasFiltradas = todasLasVentas.filter(venta => {
                    const fechaVenta = new Date(venta.fecha);
                    return fechaVenta.getMonth() === parseInt(mesSeleccionado) &&
                           fechaVenta.getFullYear() === parseInt(añoSeleccionado);
                });
            }

            // Actualizar la tabla y el resumen con las ventas filtradas
            this.renderVentasTable(ventasFiltradas);
            this.updateResumenVentas(ventasFiltradas);

            // Mostrar mensaje de filtro aplicado
            const mesNombre = mesSeleccionado === 'todos' ? 'Todos los meses' :
                             new Date(0, parseInt(mesSeleccionado)).toLocaleString('es-ES', { month: 'long' });

            App.showNotification('Filtro aplicado', `Mostrando ventas de ${mesNombre} de ${añoSeleccionado}`, 'info');
        } catch (error) {
            console.error('Error al filtrar ventas por mes:', error);
            App.showNotification('Error', 'Error al filtrar las ventas', 'error');
        }
    },

    // Actualizar el resumen de ventas
    updateResumenVentas(ventas) {
        // Si no hay ventas, mostrar valores por defecto
        if (!ventas || ventas.length === 0) {
            document.getElementById('ventas-total-count').textContent = '0';
            document.getElementById('ventas-total-ingresos').textContent = '$0.00';
            document.getElementById('ventas-promedio').textContent = '$0.00';
            document.getElementById('ventas-total-impuestos').textContent = '$0.00';
            document.getElementById('ventas-por-metodo-pago').innerHTML = '<p class="text-center">No hay datos disponibles</p>';
            document.getElementById('ventas-por-cliente').innerHTML = '<p class="text-center">No hay datos disponibles</p>';
            return;
        }

        // Calcular estadísticas generales
        const totalVentas = ventas.length;
        const totalIngresos = ventas.reduce((sum, venta) => sum + venta.total, 0);
        const promedioVenta = totalIngresos / totalVentas;

        // Actualizar los contadores
        document.getElementById('ventas-total-count').textContent = totalVentas;
        document.getElementById('ventas-total-ingresos').textContent = `$${totalIngresos.toFixed(2)}`;
        document.getElementById('ventas-promedio').textContent = `$${promedioVenta.toFixed(2)}`;

        // Ocultar el contador de impuestos
        const impuestosElement = document.getElementById('ventas-total-impuestos');
        if (impuestosElement) {
            impuestosElement.closest('.col-md-3').style.display = 'none';
        }

        // Calcular ventas por método de pago
        const ventasPorMetodo = {};
        ventas.forEach(venta => {
            const metodo = venta.metodoPago || 'No especificado';
            if (!ventasPorMetodo[metodo]) {
                ventasPorMetodo[metodo] = {
                    count: 0,
                    total: 0
                };
            }
            ventasPorMetodo[metodo].count++;
            ventasPorMetodo[metodo].total += venta.total;
        });

        // Generar tabla de ventas por método de pago
        let metodosHTML = '<div class="table-responsive"><table class="table table-sm table-striped"><thead class="table-dark"><tr><th>Método</th><th>Ventas</th><th>Total</th></tr></thead><tbody>';

        Object.keys(ventasPorMetodo).forEach(metodo => {
            metodosHTML += `<tr>
                <td>${metodo}</td>
                <td>${ventasPorMetodo[metodo].count}</td>
                <td>$${ventasPorMetodo[metodo].total.toFixed(2)}</td>
            </tr>`;
        });

        metodosHTML += '</tbody></table></div>';
        document.getElementById('ventas-por-metodo-pago').innerHTML = metodosHTML;

        // Calcular ventas por cliente
        const ventasPorCliente = {};
        ventas.forEach(venta => {
            if (!ventasPorCliente[venta.cliente]) {
                ventasPorCliente[venta.cliente] = {
                    count: 0,
                    total: 0
                };
            }
            ventasPorCliente[venta.cliente].count++;
            ventasPorCliente[venta.cliente].total += venta.total;
        });

        // Ordenar clientes por total de ventas (de mayor a menor)
        const clientesOrdenados = Object.keys(ventasPorCliente).sort((a, b) =>
            ventasPorCliente[b].total - ventasPorCliente[a].total
        ).slice(0, 5); // Tomar solo los 5 principales

        // Generar tabla de clientes principales
        let clientesHTML = '<div class="table-responsive"><table class="table table-sm table-striped"><thead class="table-dark"><tr><th>Cliente</th><th>Ventas</th><th>Total</th></tr></thead><tbody>';

        clientesOrdenados.forEach(cliente => {
            clientesHTML += `<tr>
                <td>${cliente}</td>
                <td>${ventasPorCliente[cliente].count}</td>
                <td>$${ventasPorCliente[cliente].total.toFixed(2)}</td>
            </tr>`;
        });

        clientesHTML += '</tbody></table></div>';
        document.getElementById('ventas-por-cliente').innerHTML = clientesHTML;
    },

    // Renderizar la tabla de ventas
    renderVentasTable(ventas) {
        const tableBody = document.getElementById('ventas-table-body');
        const noVentasMessage = document.getElementById('no-ventas-message');

        // Limpiar la tabla
        tableBody.innerHTML = '';

        if (ventas.length === 0) {
            // Mostrar mensaje si no hay ventas
            noVentasMessage.classList.remove('d-none');
            return;
        }

        // Ocultar mensaje si hay ventas
        noVentasMessage.classList.add('d-none');

        // Renderizar cada venta
        ventas.forEach(venta => {
            const row = document.createElement('tr');

            // Determinar la clase según el estado
            let estadoClass = '';
            if (venta.estado === 'Completada') {
                estadoClass = 'bg-success';
            } else if (venta.estado === 'Pendiente') {
                estadoClass = 'bg-warning';
            } else {
                estadoClass = 'bg-danger';
            }

            // Formatear la fecha
            const fechaFormateada = App.formatDate(venta.fecha);

            // Determinar si mostrar los botones de editar según el rol
            const isAdmin = Auth.isAdmin();

            row.innerHTML = `
                <td>${venta.id}</td>
                <td>${fechaFormateada}</td>
                <td>${venta.cliente}</td>
                <td>$${venta.total.toFixed(2)}</td>
                <td><span class="badge ${estadoClass}">${venta.estado}</span></td>
                <td>${venta.metodoPago || 'No especificado'}</td>
                <td class="action-buttons">
                    <button class="btn btn-sm btn-info view-venta-btn" data-id="${venta.id}" title="Ver detalles">
                        <i class="fas fa-eye"></i>
                    </button>
                    ${isAdmin ? `
                    <button class="btn btn-sm btn-danger delete-venta-btn" data-id="${venta.id}" title="Eliminar">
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
        document.querySelectorAll('.view-venta-btn').forEach(button => {
            button.addEventListener('click', () => {
                const ventaId = parseInt(button.getAttribute('data-id'));
                this.showVentaDetails(ventaId);
            });
        });

        // Botones de editar
        document.querySelectorAll('.edit-venta-btn').forEach(button => {
            button.addEventListener('click', () => {
                if (!Auth.isAdmin()) {
                    App.showNotification('Acceso restringido', 'Solo los administradores pueden editar ventas', 'warning');
                    return;
                }

                const ventaId = parseInt(button.getAttribute('data-id'));
                this.showEditVentaForm(ventaId);
            });
        });

        // Botones de eliminar
        document.querySelectorAll('.delete-venta-btn').forEach(button => {
            button.addEventListener('click', () => {
                if (!Auth.isAdmin()) {
                    App.showNotification('Acceso restringido', 'Solo los administradores pueden eliminar ventas', 'warning');
                    return;
                }

                const ventaId = parseInt(button.getAttribute('data-id'));
                this.confirmDeleteVenta(ventaId);
            });
        });
    },

    // Mostrar detalles de una venta
    async showVentaDetails(ventaId) {
        try {
            // Obtener la venta de la base de datos
            const venta = await DB.ventas.getById(ventaId);

            if (!venta) {
                App.showNotification('Error', 'Venta no encontrada', 'error');
                return;
            }

            // Llenar los detalles de la venta en el modal
            document.getElementById('venta-detalle-id').textContent = venta.id;
            document.getElementById('venta-detalle-fecha').textContent = App.formatDate(venta.fecha);
            document.getElementById('venta-detalle-cliente').textContent = venta.cliente;

            // Establecer el estado con la clase de color adecuada
            const estadoElement = document.getElementById('venta-detalle-estado');
            estadoElement.textContent = venta.estado;

            // Asignar clase de color según el estado
            estadoElement.className = 'badge';
            if (venta.estado === 'Completada') {
                estadoElement.classList.add('bg-success');
            } else if (venta.estado === 'Pendiente') {
                estadoElement.classList.add('bg-warning');
            } else if (venta.estado === 'Cancelada') {
                estadoElement.classList.add('bg-danger');
            } else {
                estadoElement.classList.add('bg-secondary');
            }

            // Método de pago
            document.getElementById('venta-detalle-metodo-pago').textContent = venta.metodoPago || 'No especificado';

            // Notas
            document.getElementById('venta-detalle-notas').textContent = venta.notas || 'Sin notas';

            // Subtotal y total
            document.getElementById('venta-detalle-subtotal').textContent = `$${venta.subtotal.toFixed(2)}`;
            document.getElementById('venta-detalle-total').textContent = `$${venta.total.toFixed(2)}`;

            // Productos
            const productosBody = document.getElementById('venta-detalle-productos');
            productosBody.innerHTML = '';

            venta.productos.forEach(producto => {
                const row = document.createElement('tr');
                const subtotal = producto.cantidad * producto.precio;

                row.innerHTML = `
                    <td>${producto.nombre}</td>
                    <td>${producto.cantidad}</td>
                    <td>$${producto.precio.toFixed(2)}</td>
                    <td>$${subtotal.toFixed(2)}</td>
                `;

                productosBody.appendChild(row);
            });

            // Llenar los datos en la sección de impresión
            document.getElementById('print-venta-id').textContent = venta.id;
            document.getElementById('print-venta-fecha').textContent = App.formatDate(venta.fecha);
            document.getElementById('print-venta-cliente').textContent = venta.cliente;
            document.getElementById('print-venta-estado').textContent = venta.estado;
            document.getElementById('print-venta-metodo-pago').textContent = venta.metodoPago || 'No especificado';
            document.getElementById('print-venta-notas').textContent = venta.notas || 'Sin notas';
            document.getElementById('print-venta-subtotal').textContent = `$${venta.subtotal.toFixed(2)}`;
            document.getElementById('print-venta-total').textContent = `$${venta.total.toFixed(2)}`;

            // Productos para impresión
            const printProductosBody = document.getElementById('print-venta-productos');
            printProductosBody.innerHTML = '';

            venta.productos.forEach(producto => {
                const row = document.createElement('tr');
                const subtotal = producto.cantidad * producto.precio;

                row.innerHTML = `
                    <td>${producto.nombre}</td>
                    <td>${producto.cantidad}</td>
                    <td>$${producto.precio.toFixed(2)}</td>
                    <td>$${subtotal.toFixed(2)}</td>
                `;

                printProductosBody.appendChild(row);
            });

            // Configurar el botón de impresión
            document.getElementById('btn-imprimir-venta').addEventListener('click', () => {
                this.printVenta();
            });

            // Mostrar el modal
            const modal = new bootstrap.Modal(document.getElementById('ver-venta-modal'));
            modal.show();
        } catch (error) {
            console.error('Error al mostrar detalles de la venta:', error);
            App.showNotification('Error', 'Error al cargar los detalles de la venta', 'error');
        }
    },

    // Mostrar formulario para editar una venta
    showEditVentaForm(ventaId) {
        // En una implementación real, aquí se mostraría un formulario para editar la venta
        // Por ahora, simplemente mostraremos una notificación
        App.showNotification('Información', `Edición de la venta #${ventaId} no disponible en esta versión`, 'info');
    },

    // Confirmar eliminación de una venta
    confirmDeleteVenta(ventaId) {
        // En una implementación real, aquí se mostraría un modal de confirmación
        // Por ahora, simplemente mostraremos un confirm
        if (confirm(`¿Estás seguro de que deseas eliminar la venta #${ventaId}?`)) {
            this.deleteVenta(ventaId);
        }
    },

    // Imprimir una venta
    printVenta() {
        try {
            // Cerrar el modal antes de imprimir
            const modal = bootstrap.Modal.getInstance(document.getElementById('ver-venta-modal'));
            modal.hide();

            // Esperar a que se cierre el modal
            setTimeout(() => {
                // Imprimir la venta
                window.print();

                // Mostrar notificación
                App.showNotification('Éxito', 'Venta enviada a impresión', 'success');
            }, 500);
        } catch (error) {
            console.error('Error al imprimir venta:', error);
            App.showNotification('Error', 'Error al imprimir la venta', 'error');
        }
    },

    // Eliminar una venta
    async deleteVenta(ventaId) {
        try {
            // Eliminar la venta de la base de datos
            await DB.ventas.delete(ventaId);
            App.showNotification('Éxito', `Venta #${ventaId} eliminada correctamente`, 'success');
            this.loadVentas();
        } catch (error) {
            console.error('Error al eliminar venta:', error);
            App.showNotification('Error', 'Error al eliminar la venta', 'error');
        }
    },

    // Mostrar formulario para nueva venta
    async showNuevaVentaForm() {
        try {
            // Limpiar el formulario
            document.getElementById('venta-form').reset();
            document.getElementById('venta-productos-body').innerHTML = '';
            document.getElementById('venta-subtotal').value = '0.00';
            document.getElementById('venta-total').value = '0.00';

            // Establecer la fecha actual
            const fechaActual = new Date();
            const fechaFormateada = fechaActual.toISOString().split('T')[0];
            document.getElementById('venta-fecha').value = fechaFormateada;

            // Cargar los clientes
            const clientes = await DB.clientes.getAll();
            const selectCliente = document.getElementById('venta-cliente');

            // Limpiar opciones anteriores
            selectCliente.innerHTML = '<option value="">Seleccionar cliente...</option>';

            // Agregar opciones de clientes
            clientes.forEach(cliente => {
                const option = document.createElement('option');
                option.value = cliente.id;
                option.textContent = cliente.nombre;
                selectCliente.appendChild(option);
            });

            // Mostrar el modal
            const modal = new bootstrap.Modal(document.getElementById('nueva-venta-modal'));
            modal.show();

            // Configurar eventos del modal si no se han configurado antes
            if (!this.modalEventsConfigured) {
                this.setupModalEvents();
                this.modalEventsConfigured = true;
            }
        } catch (error) {
            console.error('Error al preparar formulario de nueva venta:', error);
            App.showNotification('Error', 'Error al preparar formulario de nueva venta', 'error');
        }
    },

    // Configurar eventos del modal de nueva venta
    setupModalEvents() {
        // Botón para agregar producto a la venta
        document.getElementById('btn-agregar-producto-venta').addEventListener('click', async () => {
            try {
                // Limpiar el formulario
                document.getElementById('agregar-producto-venta-form').reset();
                document.getElementById('producto-venta-subtotal').value = '0.00';

                // Cargar los productos
                const productos = await DB.productos.getAll();
                const selectProducto = document.getElementById('producto-venta-id');

                // Limpiar opciones anteriores
                selectProducto.innerHTML = '<option value="">Seleccionar producto...</option>';

                // Agregar opciones de productos
                productos.forEach(producto => {
                    if (producto.cantidad > 0) { // Solo mostrar productos con stock
                        const option = document.createElement('option');
                        option.value = producto.id;
                        option.textContent = `${producto.nombre} - $${producto.precio.toFixed(2)} (${producto.cantidad} disponibles)`;
                        option.dataset.precio = producto.precio;
                        option.dataset.stock = producto.cantidad;
                        selectProducto.appendChild(option);
                    }
                });

                // Mostrar el modal
                const modal = new bootstrap.Modal(document.getElementById('agregar-producto-venta-modal'));
                modal.show();

                // Evento para calcular subtotal al cambiar cantidad o producto
                const calcularSubtotal = () => {
                    const productoSelect = document.getElementById('producto-venta-id');
                    const cantidad = parseInt(document.getElementById('producto-venta-cantidad').value) || 0;
                    const precio = parseFloat(document.getElementById('producto-venta-precio').value) || 0;

                    const subtotal = cantidad * precio;
                    document.getElementById('producto-venta-subtotal').value = subtotal.toFixed(2);
                };

                document.getElementById('producto-venta-id').addEventListener('change', () => {
                    const productoSelect = document.getElementById('producto-venta-id');
                    const selectedOption = productoSelect.options[productoSelect.selectedIndex];

                    if (selectedOption.value) {
                        const precio = parseFloat(selectedOption.dataset.precio);
                        document.getElementById('producto-venta-precio').value = precio.toFixed(2);
                        calcularSubtotal();
                    } else {
                        document.getElementById('producto-venta-precio').value = '';
                        document.getElementById('producto-venta-subtotal').value = '0.00';
                    }
                });

                document.getElementById('producto-venta-cantidad').addEventListener('input', calcularSubtotal);
                document.getElementById('producto-venta-precio').addEventListener('input', calcularSubtotal);

                // Botón para confirmar agregar producto
                document.getElementById('btn-confirmar-agregar-producto').addEventListener('click', () => {
                    const productoSelect = document.getElementById('producto-venta-id');
                    const selectedOption = productoSelect.options[productoSelect.selectedIndex];

                    if (!productoSelect.value) {
                        App.showNotification('Error', 'Debe seleccionar un producto', 'error');
                        return;
                    }

                    const cantidad = parseInt(document.getElementById('producto-venta-cantidad').value);
                    if (!cantidad || cantidad <= 0) {
                        App.showNotification('Error', 'La cantidad debe ser mayor a cero', 'error');
                        return;
                    }

                    const stock = parseInt(selectedOption.dataset.stock);
                    if (cantidad > stock) {
                        App.showNotification('Error', `Solo hay ${stock} unidades disponibles`, 'error');
                        return;
                    }

                    const precio = parseFloat(document.getElementById('producto-venta-precio').value);
                    if (!precio || precio <= 0) {
                        App.showNotification('Error', 'El precio debe ser mayor a cero', 'error');
                        return;
                    }

                    // Agregar producto a la tabla
                    this.agregarProductoAVenta({
                        id: parseInt(productoSelect.value),
                        nombre: selectedOption.textContent.split(' - ')[0],
                        cantidad: cantidad,
                        precio: precio,
                        subtotal: cantidad * precio
                    });

                    // Cerrar el modal
                    const modal = bootstrap.Modal.getInstance(document.getElementById('agregar-producto-venta-modal'));
                    modal.hide();
                });
            } catch (error) {
                console.error('Error al preparar formulario de agregar producto:', error);
                App.showNotification('Error', 'Error al preparar formulario de agregar producto', 'error');
            }
        });

        // Botón para guardar la venta
        document.getElementById('btn-guardar-venta').addEventListener('click', () => {
            this.guardarVenta();
        });
    },

    // Agregar producto a la tabla de venta
    agregarProductoAVenta(producto) {
        const tableBody = document.getElementById('venta-productos-body');

        // Verificar si el producto ya está en la tabla
        const existingRow = Array.from(tableBody.querySelectorAll('tr')).find(row => {
            return parseInt(row.dataset.productoId) === producto.id;
        });

        if (existingRow) {
            // Actualizar cantidad y subtotal
            const cantidadCell = existingRow.querySelector('.producto-cantidad');
            const subtotalCell = existingRow.querySelector('.producto-subtotal');
            const cantidadActual = parseInt(cantidadCell.textContent);
            const nuevaCantidad = cantidadActual + producto.cantidad;
            const nuevoSubtotal = nuevaCantidad * producto.precio;

            cantidadCell.textContent = nuevaCantidad;
            subtotalCell.textContent = `$${nuevoSubtotal.toFixed(2)}`;
            existingRow.dataset.subtotal = nuevoSubtotal;
        } else {
            // Crear nueva fila
            const row = document.createElement('tr');
            row.dataset.productoId = producto.id;
            row.dataset.precio = producto.precio;
            row.dataset.subtotal = producto.subtotal;

            row.innerHTML = `
                <td>${producto.nombre}</td>
                <td class="producto-cantidad">${producto.cantidad}</td>
                <td>$${producto.precio.toFixed(2)}</td>
                <td class="producto-subtotal">$${producto.subtotal.toFixed(2)}</td>
                <td>
                    <button type="button" class="btn btn-sm btn-danger eliminar-producto-btn">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            `;

            tableBody.appendChild(row);

            // Agregar evento para eliminar producto
            row.querySelector('.eliminar-producto-btn').addEventListener('click', () => {
                row.remove();
                this.actualizarTotales();
            });
        }

        // Actualizar totales
        this.actualizarTotales();
    },

    // Actualizar los totales de la venta
    actualizarTotales() {
        const tableBody = document.getElementById('venta-productos-body');
        const rows = tableBody.querySelectorAll('tr');

        let subtotal = 0;

        rows.forEach(row => {
            subtotal += parseFloat(row.dataset.subtotal);
        });

        // El total es igual al subtotal (sin impuesto)
        const total = subtotal;

        document.getElementById('venta-subtotal').value = subtotal.toFixed(2);
        document.getElementById('venta-total').value = total.toFixed(2);
    },

    // Guardar la venta
    async guardarVenta() {
        try {
            // Validar formulario
            const clienteId = document.getElementById('venta-cliente').value;
            if (!clienteId) {
                App.showNotification('Error', 'Debe seleccionar un cliente', 'error');
                return;
            }

            const fecha = document.getElementById('venta-fecha').value;
            if (!fecha) {
                App.showNotification('Error', 'Debe seleccionar una fecha', 'error');
                return;
            }

            const metodoPago = document.getElementById('venta-metodo-pago').value;
            if (!metodoPago) {
                App.showNotification('Error', 'Debe seleccionar un método de pago', 'error');
                return;
            }

            const tableBody = document.getElementById('venta-productos-body');
            const rows = tableBody.querySelectorAll('tr');

            if (rows.length === 0) {
                App.showNotification('Error', 'Debe agregar al menos un producto', 'error');
                return;
            }

            // Obtener datos del cliente
            const cliente = await DB.clientes.getById(parseInt(clienteId));

            // Recopilar productos
            const productos = [];
            rows.forEach(row => {
                productos.push({
                    id: parseInt(row.dataset.productoId),
                    nombre: row.cells[0].textContent,
                    cantidad: parseInt(row.cells[1].textContent),
                    precio: parseFloat(row.dataset.precio)
                });
            });

            // Crear objeto de venta
            const venta = {
                fecha: new Date(fecha).toISOString(),
                cliente: cliente.nombre,
                clienteId: cliente.id,
                productos: productos,
                subtotal: parseFloat(document.getElementById('venta-subtotal').value),
                impuesto: 0, // Sin impuesto
                total: parseFloat(document.getElementById('venta-total').value),
                metodoPago: metodoPago,
                estado: 'Completada',
                notas: document.getElementById('venta-notas').value,
                createdAt: new Date().toISOString()
            };

            // Guardar la venta
            const ventaId = await DB.ventas.add(venta);

            // Actualizar stock de productos
            for (const producto of productos) {
                const productoActual = await DB.productos.getById(producto.id);
                productoActual.cantidad -= producto.cantidad;
                await DB.productos.update(productoActual);
            }

            App.showNotification('Éxito', 'Venta registrada correctamente', 'success');

            // Cerrar el modal
            const modal = bootstrap.Modal.getInstance(document.getElementById('nueva-venta-modal'));
            modal.hide();

            // Recargar la tabla de ventas y actualizar el resumen
            this.loadVentas();
        } catch (error) {
            console.error('Error al guardar venta:', error);
            App.showNotification('Error', 'Error al guardar la venta', 'error');
        }
    }
};

// Inicializar el módulo de ventas cuando se carga la página
document.addEventListener('DOMContentLoaded', () => {
    // La inicialización se hará desde app.js para asegurar que DB esté inicializado primero
});
