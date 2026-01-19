/**
 * Stock.js - Manejo del control de stock
 *
 * Este archivo contiene las funciones necesarias para gestionar
 * el control de stock de los productos.
 */

// Objeto principal para manejar el stock
const Stock = {
    // Inicializar el módulo de stock
    init() {
        console.log('Inicializando módulo de stock');

        // Configurar los eventos
        this.setupEventListeners();

        console.log('Módulo de stock inicializado');
    },

    // Configurar los listeners de eventos
    setupEventListeners() {
        // Configurar la búsqueda
        document.getElementById('stock-search-btn').addEventListener('click', () => {
            this.searchStock();
        });

        document.getElementById('stock-search').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.searchStock();
            }
        });

        document.getElementById('stock-search-clear').addEventListener('click', () => {
            document.getElementById('stock-search').value = '';
            this.loadStock();
        });

        // Navegación a la sección de stock
        document.getElementById('nav-stock').addEventListener('click', (e) => {
            e.preventDefault();

            // Verificar si el usuario está autenticado
            if (!Auth.isAuthenticated()) {
                App.showNotification('Acceso restringido', 'Debe iniciar sesión para acceder al sistema', 'warning');
                App.checkAuthentication();
                return;
            }

            // Cargar los datos de stock
            this.loadStock();

            // Mostrar la sección de stock
            this.showSection();
        });

        // Botón para actualizar stock
        document.getElementById('btn-actualizar-stock').addEventListener('click', () => {
            // Verificar si el usuario tiene permisos de administrador
            if (!Auth.isAdmin()) {
                App.showNotification('Acceso restringido', 'Solo los administradores pueden actualizar el stock', 'warning');
                return;
            }

            this.loadStock();
            App.showNotification('Éxito', 'Stock actualizado correctamente', 'success');
        });
    },

    // Mostrar la sección de stock y ocultar las demás
    showSection() {
        // Ocultar todas las secciones
        document.getElementById('inventario-section').classList.add('d-none');
        document.getElementById('agregar-section').classList.add('d-none');
        document.getElementById('auth-section').classList.add('d-none');
        document.getElementById('usuarios-section').classList.add('d-none');
        document.getElementById('usuario-form-section').classList.add('d-none');
        document.getElementById('ventas-section').classList.add('d-none');
        document.getElementById('empleados-section').classList.add('d-none');
        document.getElementById('clientes-section').classList.add('d-none');

        // Mostrar la sección de stock
        document.getElementById('stock-section').classList.remove('d-none');

        // Actualizar la navegación
        document.getElementById('nav-inventario').classList.remove('active');
        document.getElementById('nav-agregar').classList.remove('active');
        document.getElementById('nav-usuarios').classList.remove('active');
        document.getElementById('nav-stock').classList.add('active');
        document.getElementById('nav-ventas').classList.remove('active');
        document.getElementById('nav-empleados').classList.remove('active');
        document.getElementById('nav-clientes').classList.remove('active');
    },

    // Buscar en stock
    async searchStock() {
        try {
            const searchTerm = document.getElementById('stock-search').value.toLowerCase().trim();

            if (!searchTerm) {
                this.loadStock();
                return;
            }

            // Obtener todos los productos
            const productos = await DB.productos.getAll();

            // Filtrar productos que coincidan con el término de búsqueda
            const productosFiltrados = productos.filter(producto => {
                const categoriaFormatada = Inventory.formatCategory(producto.categoria);
                return (
                    // Buscar en nombre
                    producto.nombre.toLowerCase().includes(searchTerm) ||
                    // Buscar en categoría
                    categoriaFormatada.toLowerCase().includes(searchTerm) ||
                    // Buscar en ID (convertido a string)
                    producto.id.toString().includes(searchTerm)
                );
            });

            // Renderizar la tabla con los resultados
            this.renderStockTable(productosFiltrados);

            // Mostrar mensaje de resultados
            if (productosFiltrados.length === 0) {
                App.showNotification('Información', 'No se encontraron productos que coincidan con la búsqueda', 'info');
            } else {
                App.showNotification('Información', `Se encontraron ${productosFiltrados.length} productos`, 'info');
            }
        } catch (error) {
            console.error('Error al buscar productos:', error);
            App.showNotification('Error', 'Error al buscar productos', 'error');
        }
    },

    // Cargar los datos de stock
    async loadStock() {
        try {
            const productos = await DB.productos.getAll();
            this.renderStockTable(productos);
        } catch (error) {
            console.error('Error al cargar stock:', error);
            App.showNotification('Error', 'Error al cargar los datos de stock', 'error');
        }
    },

    // Renderizar la tabla de stock
    renderStockTable(productos) {
        const tableBody = document.getElementById('stock-table-body');
        const noStockMessage = document.getElementById('no-stock-message');

        // Limpiar la tabla
        tableBody.innerHTML = '';

        if (productos.length === 0) {
            // Mostrar mensaje si no hay productos
            noStockMessage.classList.remove('d-none');
            return;
        }

        // Ocultar mensaje si hay productos
        noStockMessage.classList.add('d-none');

        // Renderizar cada producto
        productos.forEach(producto => {
            const row = document.createElement('tr');

            // Determinar el estado del stock
            let estado = '';
            let estadoClass = '';

            if (producto.cantidad === 0) {
                estado = 'Sin stock';
                estadoClass = 'bg-danger';
            } else if (producto.cantidad < 10) {
                estado = 'Stock bajo';
                estadoClass = 'bg-warning';
            } else {
                estado = 'Stock normal';
                estadoClass = 'bg-success';
            }

            // Formatear la categoría para mostrar
            const categoriaFormatada = Inventory.formatCategory(producto.categoria);

            // Determinar si mostrar los botones de editar según el rol
            const isAdmin = Auth.isAdmin();

            row.innerHTML = `
                <td>${producto.id}</td>
                <td>${producto.nombre}</td>
                <td><span class="category-badge category-${producto.categoria}">${categoriaFormatada}</span></td>
                <td>${producto.cantidad}</td>
                <td>10</td>
                <td><span class="badge ${estadoClass}">${estado}</span></td>
                <td class="action-buttons">
                    ${isAdmin ? `
                    <button class="btn btn-sm btn-primary update-stock-btn" data-id="${producto.id}" title="Actualizar stock">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-danger delete-stock-btn" data-id="${producto.id}" title="Eliminar">
                        <i class="fas fa-trash"></i>
                    </button>
                    ` : ''}
                    <button class="btn btn-sm btn-info view-stock-btn" data-id="${producto.id}" title="Ver historial">
                        <i class="fas fa-history"></i>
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
        // Botones de actualizar stock
        document.querySelectorAll('.update-stock-btn').forEach(button => {
            button.addEventListener('click', async () => {
                if (!Auth.isAdmin()) {
                    App.showNotification('Acceso restringido', 'Solo los administradores pueden actualizar el stock', 'warning');
                    return;
                }

                const productId = parseInt(button.getAttribute('data-id'));
                try {
                    const producto = await DB.productos.getById(productId);
                    this.showUpdateStockForm(producto);
                } catch (error) {
                    console.error('Error al obtener producto para actualizar stock:', error);
                    App.showNotification('Error', 'Error al obtener producto para actualizar stock', 'error');
                }
            });
        });

        // Botones de eliminar stock
        document.querySelectorAll('.delete-stock-btn').forEach(button => {
            button.addEventListener('click', async () => {
                if (!Auth.isAdmin()) {
                    App.showNotification('Acceso restringido', 'Solo los administradores pueden eliminar productos', 'warning');
                    return;
                }

                const productId = parseInt(button.getAttribute('data-id'));
                try {
                    const producto = await DB.productos.getById(productId);
                    this.confirmDeleteProduct(producto);
                } catch (error) {
                    console.error('Error al obtener producto para eliminar:', error);
                    App.showNotification('Error', 'Error al obtener producto para eliminar', 'error');
                }
            });
        });

        // Botones de ver historial
        document.querySelectorAll('.view-stock-btn').forEach(button => {
            button.addEventListener('click', async () => {
                const productId = parseInt(button.getAttribute('data-id'));
                try {
                    const producto = await DB.productos.getById(productId);
                    this.showStockHistory(producto);
                } catch (error) {
                    console.error('Error al obtener historial de stock:', error);
                    App.showNotification('Error', 'Error al obtener historial de stock', 'error');
                }
            });
        });
    },

    // Mostrar formulario para actualizar stock
    showUpdateStockForm(producto) {
        // En una implementación real, aquí se mostraría un modal con un formulario
        // para actualizar el stock del producto

        // Por ahora, simplemente mostraremos un prompt
        const newStock = prompt(`Actualizar stock de ${producto.nombre}\nStock actual: ${producto.cantidad}\nIngrese el nuevo stock:`, producto.cantidad);

        if (newStock !== null) {
            const cantidad = parseInt(newStock);
            if (!isNaN(cantidad) && cantidad >= 0) {
                this.updateStock(producto.id, cantidad);
            } else {
                App.showNotification('Error', 'La cantidad debe ser un número válido mayor o igual a cero', 'error');
            }
        }
    },

    // Confirmar eliminación de un producto
    confirmDeleteProduct(producto) {
        if (confirm(`¿Estás seguro de que deseas eliminar el producto "${producto.nombre}"? Esta acción no se puede deshacer.`)) {
            this.deleteProduct(producto.id);
        }
    },

    // Eliminar un producto
    async deleteProduct(productId) {
        try {
            await DB.productos.delete(productId);
            App.showNotification('Éxito', 'Producto eliminado correctamente', 'success');
            this.loadStock();
        } catch (error) {
            console.error('Error al eliminar producto:', error);
            App.showNotification('Error', 'Error al eliminar el producto', 'error');
        }
    },

    // Actualizar el stock de un producto
    async updateStock(productId, newStock) {
        try {
            const producto = await DB.productos.getById(productId);

            if (!producto) {
                App.showNotification('Error', 'Producto no encontrado', 'error');
                return;
            }

            // Actualizar la cantidad
            producto.cantidad = newStock;

            // Guardar los cambios
            await DB.productos.update(producto);

            App.showNotification('Éxito', `Stock de ${producto.nombre} actualizado a ${newStock}`, 'success');

            // Recargar la tabla de stock
            this.loadStock();
        } catch (error) {
            console.error('Error al actualizar stock:', error);
            App.showNotification('Error', 'Error al actualizar stock', 'error');
        }
    },

    // Mostrar historial de stock
    showStockHistory(producto) {
        // En una implementación real, aquí se mostraría un modal con el historial
        // de cambios en el stock del producto

        // Por ahora, simplemente mostraremos una notificación
        App.showNotification('Información', `Historial de stock para ${producto.nombre} no disponible en esta versión`, 'info');
    }
};

// Inicializar el módulo de stock cuando se carga la página
document.addEventListener('DOMContentLoaded', () => {
    // La inicialización se hará desde app.js para asegurar que DB esté inicializado primero
});
