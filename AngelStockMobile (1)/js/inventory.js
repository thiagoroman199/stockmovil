/**
 * Inventory.js - Manejo del inventario de productos
 *
 * Este archivo contiene las funciones necesarias para gestionar
 * el inventario de productos: listar, agregar, editar, eliminar, etc.
 */

// Objeto principal para manejar el inventario
const Inventory = {
    // Producto actual para edición
    currentProduct: null,

    // Inicializar el módulo de inventario
    init() {
        // Cargar los productos iniciales
        this.loadProducts();

        // Configurar los eventos
        this.setupEventListeners();
    },

    // Configurar los listeners de eventos
    setupEventListeners() {
        // Navegación
        document.getElementById('nav-inventario').addEventListener('click', (e) => {
            e.preventDefault();

            // Verificar si el usuario está autenticado
            if (!Auth.isAuthenticated()) {
                App.showNotification('Acceso restringido', 'Debe iniciar sesión para acceder al sistema', 'warning');
                App.checkAuthentication();
                return;
            }

            document.getElementById('inventario-section').classList.remove('d-none');
            document.getElementById('agregar-section').classList.add('d-none');
            document.getElementById('auth-section').classList.add('d-none');
            document.getElementById('usuarios-section').classList.add('d-none');
            document.getElementById('usuario-form-section').classList.add('d-none');
            document.getElementById('stock-section').classList.add('d-none');
            document.getElementById('ventas-section').classList.add('d-none');
            document.getElementById('empleados-section').classList.add('d-none');
            document.getElementById('clientes-section').classList.add('d-none');

            // Actualizar la navegación
            document.getElementById('nav-inventario').classList.add('active');
            document.getElementById('nav-agregar').classList.remove('active');
            document.getElementById('nav-usuarios').classList.remove('active');
            document.getElementById('nav-stock').classList.remove('active');
            document.getElementById('nav-ventas').classList.remove('active');
            document.getElementById('nav-empleados').classList.remove('active');
            document.getElementById('nav-clientes').classList.remove('active');
        });

        document.getElementById('nav-agregar').addEventListener('click', (e) => {
            e.preventDefault();
            if (!Auth.isAuthenticated()) {
                App.showNotification('Acceso restringido', 'Debe iniciar sesión para acceder al sistema', 'warning');
                App.checkAuthentication();
                return;
            }

            // Verificar si el usuario tiene permisos de administrador
            if (!Auth.isAdmin()) {
                App.showNotification('Acceso restringido', 'Solo los administradores pueden agregar productos. Tu cuenta tiene permisos de solo lectura.', 'warning');
                return;
            }

            // Resetear el formulario y prepararlo para agregar
            document.getElementById('product-form').reset();
            document.getElementById('product-id').value = '';
            document.getElementById('form-title').textContent = 'Agregar Nuevo Producto';
            this.currentProduct = null;

            document.getElementById('inventario-section').classList.add('d-none');
            document.getElementById('agregar-section').classList.remove('d-none');
            document.getElementById('auth-section').classList.add('d-none');
            document.getElementById('usuarios-section').classList.add('d-none');
            document.getElementById('usuario-form-section').classList.add('d-none');
            document.getElementById('stock-section').classList.add('d-none');
            document.getElementById('ventas-section').classList.add('d-none');
            document.getElementById('empleados-section').classList.add('d-none');
            document.getElementById('clientes-section').classList.add('d-none');

            // Actualizar la navegación
            document.getElementById('nav-inventario').classList.remove('active');
            document.getElementById('nav-agregar').classList.add('active');
            document.getElementById('nav-usuarios').classList.remove('active');
            document.getElementById('nav-stock').classList.remove('active');
            document.getElementById('nav-ventas').classList.remove('active');
            document.getElementById('nav-empleados').classList.remove('active');
            document.getElementById('nav-clientes').classList.remove('active');
        });

        // Botón cancelar en formulario
        document.getElementById('btn-cancel').addEventListener('click', () => {
            document.getElementById('inventario-section').classList.remove('d-none');
            document.getElementById('agregar-section').classList.add('d-none');

            // Actualizar la navegación
            document.getElementById('nav-inventario').classList.add('active');
            document.getElementById('nav-agregar').classList.remove('active');
        });

        // Formulario de producto
        document.getElementById('product-form').addEventListener('submit', (e) => {
            e.preventDefault();

            if (!Auth.isAuthenticated()) {
                App.showNotification('Acceso restringido', 'Debes iniciar sesión para guardar productos. Actualmente estás en modo de solo lectura.', 'warning');
                return;
            }

            if (!Auth.isAdmin()) {
                App.showNotification('Acceso restringido', 'Solo los administradores pueden guardar productos. Tu cuenta tiene permisos de solo lectura.', 'warning');
                return;
            }

            const productData = {
                nombre: document.getElementById('product-name').value,
                categoria: document.getElementById('product-category').value,
                cantidad: parseInt(document.getElementById('product-quantity').value),
                precio: parseFloat(document.getElementById('product-price').value),
                descripcion: document.getElementById('product-description').value
            };

            const productId = document.getElementById('product-id').value;

            if (productId) {
                // Editar producto existente
                productData.id = parseInt(productId);
                this.updateProduct(productData);
            } else {
                // Agregar nuevo producto
                this.addProduct(productData);
            }
        });

        // Búsqueda de productos
        document.getElementById('search-button').addEventListener('click', () => {
            const query = document.getElementById('search-input').value.trim();
            if (query) {
                this.searchProducts(query);
            } else {
                this.loadProducts();
            }
        });

        document.getElementById('search-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                const query = document.getElementById('search-input').value.trim();
                if (query) {
                    this.searchProducts(query);
                } else {
                    this.loadProducts();
                }
            }
        });

        // Filtros
        document.getElementById('filter-all').addEventListener('click', () => {
            document.getElementById('category-select').classList.add('d-none');
            this.loadProducts();
        });

        document.getElementById('filter-low-stock').addEventListener('click', () => {
            document.getElementById('category-select').classList.add('d-none');
            this.filterLowStock();
        });

        document.getElementById('filter-category').addEventListener('click', () => {
            document.getElementById('category-select').classList.remove('d-none');
        });

        document.getElementById('category-select').addEventListener('change', () => {
            const category = document.getElementById('category-select').value;
            if (category) {
                this.filterByCategory(category);
            } else {
                this.loadProducts();
            }
        });

        // Modal de eliminación
        document.getElementById('confirm-delete').addEventListener('click', () => {
            if (this.currentProduct) {
                this.deleteProduct(this.currentProduct.id);
                const modal = bootstrap.Modal.getInstance(document.getElementById('delete-modal'));
                modal.hide();
            }
        });
    },

    // Cargar todos los productos
    async loadProducts() {
        try {
            const productos = await DB.productos.getAll();
            this.renderProductTable(productos);
        } catch (error) {
            console.error('Error al cargar productos:', error);
            App.showNotification('Error', 'Error al cargar los productos', 'error');
        }
    },

    // Renderizar la tabla de productos
    renderProductTable(productos) {
        const tableBody = document.getElementById('inventory-table-body');
        const noProductsMessage = document.getElementById('no-products-message');

        // Limpiar la tabla
        tableBody.innerHTML = '';

        if (productos.length === 0) {
            // Mostrar mensaje si no hay productos
            noProductsMessage.classList.remove('d-none');
            return;
        }

        // Ocultar mensaje si hay productos
        noProductsMessage.classList.add('d-none');

        // Renderizar cada producto
        productos.forEach(producto => {
            const row = document.createElement('tr');

            // Aplicar clase según el nivel de stock
            if (producto.cantidad === 0) {
                row.classList.add('out-of-stock');
            } else if (producto.cantidad < 10) {
                row.classList.add('low-stock');
            }

            // Calcular el valor total
            const valorTotal = (producto.cantidad * producto.precio).toFixed(2);

            // Formatear la categoría para mostrar
            const categoriaFormatada = this.formatCategory(producto.categoria);

            // Determinar si mostrar los botones de editar/eliminar según el rol
            const isAdmin = Auth.isAdmin();

            row.innerHTML = `
                <td>${producto.id}</td>
                <td>${producto.nombre}</td>
                <td><span class="category-badge category-${producto.categoria}">${categoriaFormatada}</span></td>
                <td>${producto.cantidad}</td>
                <td>$${producto.precio.toFixed(2)}</td>
                <td>$${valorTotal}</td>
                <td class="action-buttons">
                    <button class="btn btn-sm btn-info view-btn" data-id="${producto.id}" title="Ver detalles">
                        <i class="fas fa-eye"></i>
                    </button>
                    ${isAdmin ? `
                    <button class="btn btn-sm btn-primary edit-btn" data-id="${producto.id}" title="Editar">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-danger delete-btn" data-id="${producto.id}" title="Eliminar">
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
        document.querySelectorAll('.view-btn').forEach(button => {
            button.addEventListener('click', async () => {
                const productId = parseInt(button.getAttribute('data-id'));
                try {
                    const producto = await DB.productos.getById(productId);
                    this.showProductDetails(producto);
                } catch (error) {
                    console.error('Error al obtener detalles del producto:', error);
                    App.showNotification('Error', 'Error al obtener detalles del producto', 'error');
                }
            });
        });

        // Botones de editar
        document.querySelectorAll('.edit-btn').forEach(button => {
            button.addEventListener('click', async () => {
                if (!Auth.isAuthenticated()) {
                    App.showNotification('Acceso restringido', 'Debes iniciar sesión para editar productos. Actualmente estás en modo de solo lectura.', 'warning');
                    return;
                }

                if (!Auth.isAdmin()) {
                    App.showNotification('Acceso restringido', 'Solo los administradores pueden editar productos. Tu cuenta tiene permisos de solo lectura.', 'warning');
                    return;
                }

                const productId = parseInt(button.getAttribute('data-id'));
                try {
                    const producto = await DB.productos.getById(productId);
                    this.editProduct(producto);
                } catch (error) {
                    console.error('Error al obtener producto para editar:', error);
                    App.showNotification('Error', 'Error al obtener producto para editar', 'error');
                }
            });
        });

        // Botones de eliminar
        document.querySelectorAll('.delete-btn').forEach(button => {
            button.addEventListener('click', async () => {
                if (!Auth.isAuthenticated()) {
                    App.showNotification('Acceso restringido', 'Debes iniciar sesión para eliminar productos. Actualmente estás en modo de solo lectura.', 'warning');
                    return;
                }

                if (!Auth.isAdmin()) {
                    App.showNotification('Acceso restringido', 'Solo los administradores pueden eliminar productos. Tu cuenta tiene permisos de solo lectura.', 'warning');
                    return;
                }

                const productId = parseInt(button.getAttribute('data-id'));
                try {
                    const producto = await DB.productos.getById(productId);
                    this.confirmDelete(producto);
                } catch (error) {
                    console.error('Error al obtener producto para eliminar:', error);
                    App.showNotification('Error', 'Error al obtener producto para eliminar', 'error');
                }
            });
        });
    },

    // Mostrar detalles de un producto
    showProductDetails(producto) {
        document.getElementById('details-product-name').textContent = producto.nombre;
        document.getElementById('details-product-id').textContent = producto.id;
        document.getElementById('details-product-category').textContent = this.formatCategory(producto.categoria);
        document.getElementById('details-product-quantity').textContent = producto.cantidad;
        document.getElementById('details-product-price').textContent = `$${producto.precio.toFixed(2)}`;
        document.getElementById('details-product-total').textContent = `$${(producto.cantidad * producto.precio).toFixed(2)}`;
        document.getElementById('details-product-description').textContent = producto.descripcion || 'Sin descripción';

        const modal = new bootstrap.Modal(document.getElementById('product-details-modal'));
        modal.show();
    },

    // Preparar formulario para editar un producto
    editProduct(producto) {
        this.currentProduct = producto;

        document.getElementById('product-id').value = producto.id;
        document.getElementById('product-name').value = producto.nombre;
        document.getElementById('product-category').value = producto.categoria;
        document.getElementById('product-quantity').value = producto.cantidad;
        document.getElementById('product-price').value = producto.precio;
        document.getElementById('product-description').value = producto.descripcion || '';

        document.getElementById('form-title').textContent = 'Editar Producto';

        document.getElementById('inventario-section').classList.add('d-none');
        document.getElementById('agregar-section').classList.remove('d-none');
    },

    // Confirmar eliminación de un producto
    confirmDelete(producto) {
        this.currentProduct = producto;
        const modal = new bootstrap.Modal(document.getElementById('delete-modal'));
        modal.show();
    },

    // Agregar un nuevo producto
    async addProduct(productData) {
        try {
            await DB.productos.add(productData);
            App.showNotification('Éxito', 'Producto agregado correctamente', 'success');
            document.getElementById('product-form').reset();
            document.getElementById('inventario-section').classList.remove('d-none');
            document.getElementById('agregar-section').classList.add('d-none');

            // Actualizar la navegación
            document.getElementById('nav-inventario').classList.add('active');
            document.getElementById('nav-agregar').classList.remove('active');
            this.loadProducts();
        } catch (error) {
            console.error('Error al agregar producto:', error);
            App.showNotification('Error', 'Error al agregar producto', 'error');
        }
    },

    // Actualizar un producto existente
    async updateProduct(productData) {
        try {
            await DB.productos.update(productData);
            App.showNotification('Éxito', 'Producto actualizado correctamente', 'success');
            document.getElementById('product-form').reset();
            document.getElementById('inventario-section').classList.remove('d-none');
            document.getElementById('agregar-section').classList.add('d-none');

            // Actualizar la navegación
            document.getElementById('nav-inventario').classList.add('active');
            document.getElementById('nav-agregar').classList.remove('active');
            this.loadProducts();
        } catch (error) {
            console.error('Error al actualizar producto:', error);
            App.showNotification('Error', 'Error al actualizar producto', 'error');
        }
    },

    // Eliminar un producto
    async deleteProduct(productId) {
        try {
            await DB.productos.delete(productId);
            App.showNotification('Éxito', 'Producto eliminado correctamente', 'success');
            this.loadProducts();
        } catch (error) {
            console.error('Error al eliminar producto:', error);
            App.showNotification('Error', 'Error al eliminar producto', 'error');
        }
    },

    // Buscar productos por nombre
    async searchProducts(query) {
        try {
            const productos = await DB.productos.searchByName(query);
            this.renderProductTable(productos);

            if (productos.length === 0) {
                App.showNotification('Información', 'No se encontraron productos con ese nombre', 'info');
            }
        } catch (error) {
            console.error('Error al buscar productos:', error);
            App.showNotification('Error', 'Error al buscar productos', 'error');
        }
    },

    // Filtrar productos por categoría
    async filterByCategory(category) {
        try {
            const productos = await DB.productos.filterByCategory(category);
            this.renderProductTable(productos);

            if (productos.length === 0) {
                App.showNotification('Información', 'No hay productos en esta categoría', 'info');
            }
        } catch (error) {
            console.error('Error al filtrar por categoría:', error);
            App.showNotification('Error', 'Error al filtrar productos', 'error');
        }
    },

    // Filtrar productos con bajo stock
    async filterLowStock() {
        try {
            const productos = await DB.productos.filterLowStock();
            this.renderProductTable(productos);

            if (productos.length === 0) {
                App.showNotification('Información', 'No hay productos con bajo stock', 'info');
            }
        } catch (error) {
            console.error('Error al filtrar por stock bajo:', error);
            App.showNotification('Error', 'Error al filtrar productos', 'error');
        }
    },

    // Formatear el nombre de la categoría para mostrar
    formatCategory(categoria) {
        const categorias = {
            'madera-dura': 'Madera Dura',
            'madera-blanda': 'Madera Blanda',
            'tableros': 'Tableros',
            'acabados': 'Acabados',
            'herrajes': 'Herrajes'
        };

        return categorias[categoria] || categoria;
    }
};

// Inicializar el módulo de inventario cuando se carga la página
document.addEventListener('DOMContentLoaded', () => {
    // La inicialización se hará desde app.js para asegurar que DB esté inicializado primero
});
