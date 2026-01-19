/**
 * Database.js - Manejo de la base de datos del inventario
 *
 * Este archivo simula una base de datos utilizando IndexedDB,
 * que es una base de datos NoSQL incorporada en los navegadores modernos.
 * Esto permite almacenar datos de forma persistente sin necesidad de un servidor.
 */

// Objeto principal para manejar la base de datos
const DB = {
    // Nombre de la base de datos y versión
    dbName: 'InventarioMaderasDB',
    dbVersion: 3, // Incrementamos la versión para añadir nuevas tablas
    db: null,

    // Método para inicializar la base de datos
    init() {
        return new Promise((resolve, reject) => {
            // Abrir conexión a IndexedDB
            const request = indexedDB.open(this.dbName, this.dbVersion);

            // Se ejecuta si la base de datos necesita ser creada o actualizada
            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                const oldVersion = event.oldVersion;

                // Crear almacén para usuarios si no existe
                if (!db.objectStoreNames.contains('usuarios')) {
                    const usuariosStore = db.createObjectStore('usuarios', { keyPath: 'username' });
                    usuariosStore.createIndex('username', 'username', { unique: true });

                    // Agregar un usuario administrador por defecto
                    usuariosStore.add({
                        username: 'admin',
                        password: 'madera123', // En una aplicación real, esto debería estar hasheado
                        role: 'admin',
                        createdAt: new Date().toISOString()
                    });
                } else if (oldVersion < 2) {
                    // Si estamos actualizando de la versión 1 a la 2, actualizar el usuario admin
                    const transaction = event.target.transaction;
                    const usuariosStore = transaction.objectStore('usuarios');

                    // Eliminar el usuario admin anterior si existe
                    usuariosStore.delete('admin').onsuccess = () => {
                        // Agregar el nuevo usuario admin con la contraseña actualizada
                        usuariosStore.add({
                            username: 'admin',
                            password: 'madera123',
                            role: 'admin',
                            createdAt: new Date().toISOString()
                        });
                    };
                }

                // Crear almacén para productos si no existe
                if (!db.objectStoreNames.contains('productos')) {
                    const productosStore = db.createObjectStore('productos', { keyPath: 'id', autoIncrement: true });
                    productosStore.createIndex('nombre', 'nombre', { unique: false });
                    productosStore.createIndex('categoria', 'categoria', { unique: false });

                    // Agregar algunos productos de ejemplo
                    const ejemplos = [
                        {
                            nombre: 'Pino Radiata',
                            categoria: 'madera-blanda',
                            cantidad: 50,
                            precio: 15.99,
                            descripcion: 'Madera de pino radiata de alta calidad, ideal para construcción.',
                            createdAt: new Date().toISOString()
                        },
                        {
                            nombre: 'Roble Americano',
                            categoria: 'madera-dura',
                            cantidad: 25,
                            precio: 45.50,
                            descripcion: 'Madera de roble americano, excelente para muebles de alta gama.',
                            createdAt: new Date().toISOString()
                        },
                        {
                            nombre: 'MDF 18mm',
                            categoria: 'tableros',
                            cantidad: 100,
                            precio: 28.75,
                            descripcion: 'Tablero de MDF de 18mm de espesor, medidas estándar.',
                            createdAt: new Date().toISOString()
                        },
                        {
                            nombre: 'Barniz Poliuretano',
                            categoria: 'acabados',
                            cantidad: 30,
                            precio: 12.99,
                            descripcion: 'Barniz de poliuretano transparente, acabado brillante.',
                            createdAt: new Date().toISOString()
                        },
                        {
                            nombre: 'Bisagras Ocultas',
                            categoria: 'herrajes',
                            cantidad: 200,
                            precio: 3.50,
                            descripcion: 'Bisagras ocultas para muebles, alta resistencia.',
                            createdAt: new Date().toISOString()
                        }
                    ];

                    ejemplos.forEach(producto => {
                        productosStore.add(producto);
                    });
                }

                // Crear almacén para ventas si no existe
                if (!db.objectStoreNames.contains('ventas')) {
                    const ventasStore = db.createObjectStore('ventas', { keyPath: 'id', autoIncrement: true });
                    ventasStore.createIndex('fecha', 'fecha', { unique: false });
                    ventasStore.createIndex('cliente', 'cliente', { unique: false });

                    // Agregar algunas ventas de ejemplo
                    const ventasEjemplo = [
                        {
                            fecha: new Date(2023, 3, 15).toISOString(),
                            cliente: 'Juan Pérez',
                            productos: [
                                { id: 1, nombre: 'Pino Radiata', cantidad: 5, precio: 15.99 },
                                { id: 3, nombre: 'MDF 18mm', cantidad: 2, precio: 28.75 }
                            ],
                            subtotal: 137.45,
                            impuesto: 21.99,
                            total: 159.44,
                            estado: 'Completada',
                            notas: 'Entrega en domicilio',
                            createdAt: new Date().toISOString()
                        },
                        {
                            fecha: new Date(2023, 3, 16).toISOString(),
                            cliente: 'María López',
                            productos: [
                                { id: 2, nombre: 'Roble Americano', cantidad: 3, precio: 45.50 },
                                { id: 4, nombre: 'Barniz Poliuretano', cantidad: 2, precio: 12.99 }
                            ],
                            subtotal: 162.48,
                            impuesto: 26.00,
                            total: 188.48,
                            estado: 'Completada',
                            notas: '',
                            createdAt: new Date().toISOString()
                        },
                        {
                            fecha: new Date(2023, 3, 17).toISOString(),
                            cliente: 'Carlos Rodríguez',
                            productos: [
                                { id: 2, nombre: 'Roble Americano', cantidad: 10, precio: 45.50 },
                                { id: 5, nombre: 'Bisagras Ocultas', cantidad: 20, precio: 3.50 }
                            ],
                            subtotal: 525.00,
                            impuesto: 84.00,
                            total: 609.00,
                            estado: 'Pendiente',
                            notas: 'Cliente solicita factura',
                            createdAt: new Date().toISOString()
                        }
                    ];

                    ventasEjemplo.forEach(venta => {
                        ventasStore.add(venta);
                    });
                }

                // Crear almacén para empleados si no existe
                if (!db.objectStoreNames.contains('empleados')) {
                    const empleadosStore = db.createObjectStore('empleados', { keyPath: 'id', autoIncrement: true });
                    empleadosStore.createIndex('nombre', 'nombre', { unique: false });
                    empleadosStore.createIndex('cargo', 'cargo', { unique: false });

                    // Agregar algunos empleados de ejemplo
                    const empleadosEjemplo = [
                        {
                            nombre: 'Juan Pérez',
                            cargo: 'Gerente',
                            telefono: '555-1234',
                            email: 'juan@ejemplo.com',
                            direccion: 'Calle Principal 123',
                            fechaContratacion: new Date(2020, 1, 15).toISOString(),
                            salario: 3500,
                            cvu: '1234567890123456789012',
                            createdAt: new Date().toISOString()
                        },
                        {
                            nombre: 'María López',
                            cargo: 'Vendedor',
                            telefono: '555-5678',
                            email: 'maria@ejemplo.com',
                            direccion: 'Avenida Central 456',
                            fechaContratacion: new Date(2021, 3, 10).toISOString(),
                            salario: 2200,
                            cvu: 'maria.lopez.banco',
                            createdAt: new Date().toISOString()
                        },
                        {
                            nombre: 'Carlos Rodríguez',
                            cargo: 'Almacenista',
                            telefono: '555-9012',
                            email: 'carlos@ejemplo.com',
                            direccion: 'Plaza Mayor 789',
                            fechaContratacion: new Date(2022, 6, 5).toISOString(),
                            salario: 1800,
                            cvu: '9876543210987654321098',
                            createdAt: new Date().toISOString()
                        }
                    ];

                    empleadosEjemplo.forEach(empleado => {
                        empleadosStore.add(empleado);
                    });
                }

                // Crear almacén para clientes si no existe
                if (!db.objectStoreNames.contains('clientes')) {
                    const clientesStore = db.createObjectStore('clientes', { keyPath: 'id', autoIncrement: true });
                    clientesStore.createIndex('nombre', 'nombre', { unique: false });
                    clientesStore.createIndex('email', 'email', { unique: false });

                    // Agregar algunos clientes de ejemplo
                    const clientesEjemplo = [
                        {
                            nombre: 'Juan Pérez',
                            telefono: '555-1234',
                            email: 'juan@ejemplo.com',
                            direccion: 'Calle Principal 123',
                            tipo: 'Particular',
                            notas: 'Cliente frecuente',
                            createdAt: new Date().toISOString()
                        },
                        {
                            nombre: 'María López',
                            telefono: '555-5678',
                            email: 'maria@ejemplo.com',
                            direccion: 'Avenida Central 456',
                            tipo: 'Empresa',
                            notas: 'Requiere factura',
                            createdAt: new Date().toISOString()
                        },
                        {
                            nombre: 'Carlos Rodríguez',
                            telefono: '555-9012',
                            email: 'carlos@ejemplo.com',
                            direccion: 'Plaza Mayor 789',
                            tipo: 'Particular',
                            notas: '',
                            createdAt: new Date().toISOString()
                        }
                    ];

                    clientesEjemplo.forEach(cliente => {
                        clientesStore.add(cliente);
                    });
                }
            };

            // Manejo de errores
            request.onerror = (event) => {
                console.error('Error al abrir la base de datos:', event.target.error);
                reject(event.target.error);
            };

            // Conexión exitosa
            request.onsuccess = (event) => {
                this.db = event.target.result;
                console.log('Base de datos inicializada correctamente');
                resolve(this.db);
            };
        });
    },

    // Métodos para usuarios
    usuarios: {
        // Obtener todos los usuarios
        getAll() {
            return new Promise((resolve, reject) => {
                const transaction = DB.db.transaction(['usuarios'], 'readonly');
                const store = transaction.objectStore('usuarios');
                const request = store.getAll();

                request.onsuccess = () => {
                    resolve(request.result);
                };

                request.onerror = (event) => {
                    reject(event.target.error);
                };
            });
        },

        // Obtener un usuario por nombre de usuario
        getByUsername(username) {
            return new Promise((resolve, reject) => {
                const transaction = DB.db.transaction(['usuarios'], 'readonly');
                const store = transaction.objectStore('usuarios');
                const request = store.get(username);

                request.onsuccess = () => {
                    resolve(request.result);
                };

                request.onerror = (event) => {
                    reject(event.target.error);
                };
            });
        },

        // Agregar un nuevo usuario
        add(usuario) {
            return new Promise((resolve, reject) => {
                const transaction = DB.db.transaction(['usuarios'], 'readwrite');
                const store = transaction.objectStore('usuarios');
                const request = store.add(usuario);

                request.onsuccess = () => {
                    resolve(true);
                };

                request.onerror = (event) => {
                    reject(event.target.error);
                };
            });
        },

        // Actualizar un usuario existente
        update(usuario) {
            return new Promise((resolve, reject) => {
                const transaction = DB.db.transaction(['usuarios'], 'readwrite');
                const store = transaction.objectStore('usuarios');
                const request = store.put(usuario);

                request.onsuccess = () => {
                    resolve(true);
                };

                request.onerror = (event) => {
                    reject(event.target.error);
                };
            });
        },

        // Eliminar un usuario
        delete(username) {
            return new Promise((resolve, reject) => {
                const transaction = DB.db.transaction(['usuarios'], 'readwrite');
                const store = transaction.objectStore('usuarios');
                const request = store.delete(username);

                request.onsuccess = () => {
                    resolve(true);
                };

                request.onerror = (event) => {
                    reject(event.target.error);
                };
            });
        }
    },

    // Métodos para ventas
    ventas: {
        // Obtener todas las ventas
        getAll() {
            return new Promise((resolve, reject) => {
                const transaction = DB.db.transaction(['ventas'], 'readonly');
                const store = transaction.objectStore('ventas');
                const request = store.getAll();

                request.onsuccess = () => {
                    resolve(request.result);
                };

                request.onerror = (event) => {
                    reject(event.target.error);
                };
            });
        },

        // Obtener una venta por ID
        getById(id) {
            return new Promise((resolve, reject) => {
                const transaction = DB.db.transaction(['ventas'], 'readonly');
                const store = transaction.objectStore('ventas');
                const request = store.get(id);

                request.onsuccess = () => {
                    resolve(request.result);
                };

                request.onerror = (event) => {
                    reject(event.target.error);
                };
            });
        },

        // Agregar una nueva venta
        add(venta) {
            return new Promise((resolve, reject) => {
                const transaction = DB.db.transaction(['ventas'], 'readwrite');
                const store = transaction.objectStore('ventas');
                const request = store.add(venta);

                request.onsuccess = () => {
                    resolve(request.result);
                };

                request.onerror = (event) => {
                    reject(event.target.error);
                };
            });
        },

        // Actualizar una venta existente
        update(venta) {
            return new Promise((resolve, reject) => {
                const transaction = DB.db.transaction(['ventas'], 'readwrite');
                const store = transaction.objectStore('ventas');
                const request = store.put(venta);

                request.onsuccess = () => {
                    resolve(true);
                };

                request.onerror = (event) => {
                    reject(event.target.error);
                };
            });
        },

        // Eliminar una venta
        delete(id) {
            return new Promise((resolve, reject) => {
                const transaction = DB.db.transaction(['ventas'], 'readwrite');
                const store = transaction.objectStore('ventas');
                const request = store.delete(id);

                request.onsuccess = () => {
                    resolve(true);
                };

                request.onerror = (event) => {
                    reject(event.target.error);
                };
            });
        }
    },

    // Métodos para empleados
    empleados: {
        // Obtener todos los empleados
        getAll() {
            return new Promise((resolve, reject) => {
                const transaction = DB.db.transaction(['empleados'], 'readonly');
                const store = transaction.objectStore('empleados');
                const request = store.getAll();

                request.onsuccess = () => {
                    resolve(request.result);
                };

                request.onerror = (event) => {
                    reject(event.target.error);
                };
            });
        },

        // Obtener un empleado por ID
        getById(id) {
            return new Promise((resolve, reject) => {
                const transaction = DB.db.transaction(['empleados'], 'readonly');
                const store = transaction.objectStore('empleados');
                const request = store.get(id);

                request.onsuccess = () => {
                    resolve(request.result);
                };

                request.onerror = (event) => {
                    reject(event.target.error);
                };
            });
        },

        // Agregar un nuevo empleado
        add(empleado) {
            return new Promise((resolve, reject) => {
                const transaction = DB.db.transaction(['empleados'], 'readwrite');
                const store = transaction.objectStore('empleados');
                const request = store.add(empleado);

                request.onsuccess = () => {
                    resolve(request.result);
                };

                request.onerror = (event) => {
                    reject(event.target.error);
                };
            });
        },

        // Actualizar un empleado existente
        update(empleado) {
            return new Promise((resolve, reject) => {
                const transaction = DB.db.transaction(['empleados'], 'readwrite');
                const store = transaction.objectStore('empleados');
                const request = store.put(empleado);

                request.onsuccess = () => {
                    resolve(true);
                };

                request.onerror = (event) => {
                    reject(event.target.error);
                };
            });
        },

        // Eliminar un empleado
        delete(id) {
            return new Promise((resolve, reject) => {
                const transaction = DB.db.transaction(['empleados'], 'readwrite');
                const store = transaction.objectStore('empleados');
                const request = store.delete(id);

                request.onsuccess = () => {
                    resolve(true);
                };

                request.onerror = (event) => {
                    reject(event.target.error);
                };
            });
        }
    },

    // Métodos para clientes
    clientes: {
        // Obtener todos los clientes
        getAll() {
            return new Promise((resolve, reject) => {
                const transaction = DB.db.transaction(['clientes'], 'readonly');
                const store = transaction.objectStore('clientes');
                const request = store.getAll();

                request.onsuccess = () => {
                    resolve(request.result);
                };

                request.onerror = (event) => {
                    reject(event.target.error);
                };
            });
        },

        // Obtener un cliente por ID
        getById(id) {
            return new Promise((resolve, reject) => {
                const transaction = DB.db.transaction(['clientes'], 'readonly');
                const store = transaction.objectStore('clientes');
                const request = store.get(id);

                request.onsuccess = () => {
                    resolve(request.result);
                };

                request.onerror = (event) => {
                    reject(event.target.error);
                };
            });
        },

        // Agregar un nuevo cliente
        add(cliente) {
            return new Promise((resolve, reject) => {
                const transaction = DB.db.transaction(['clientes'], 'readwrite');
                const store = transaction.objectStore('clientes');
                const request = store.add(cliente);

                request.onsuccess = () => {
                    resolve(request.result);
                };

                request.onerror = (event) => {
                    reject(event.target.error);
                };
            });
        },

        // Actualizar un cliente existente
        update(cliente) {
            return new Promise((resolve, reject) => {
                const transaction = DB.db.transaction(['clientes'], 'readwrite');
                const store = transaction.objectStore('clientes');
                const request = store.put(cliente);

                request.onsuccess = () => {
                    resolve(true);
                };

                request.onerror = (event) => {
                    reject(event.target.error);
                };
            });
        },

        // Eliminar un cliente
        delete(id) {
            return new Promise((resolve, reject) => {
                const transaction = DB.db.transaction(['clientes'], 'readwrite');
                const store = transaction.objectStore('clientes');
                const request = store.delete(id);

                request.onsuccess = () => {
                    resolve(true);
                };

                request.onerror = (event) => {
                    reject(event.target.error);
                };
            });
        }
    },

    // Métodos para productos
    productos: {
        // Obtener todos los productos
        getAll() {
            return new Promise((resolve, reject) => {
                const transaction = DB.db.transaction(['productos'], 'readonly');
                const store = transaction.objectStore('productos');
                const request = store.getAll();

                request.onsuccess = () => {
                    resolve(request.result);
                };

                request.onerror = (event) => {
                    reject(event.target.error);
                };
            });
        },

        // Obtener un producto por ID
        getById(id) {
            return new Promise((resolve, reject) => {
                const transaction = DB.db.transaction(['productos'], 'readonly');
                const store = transaction.objectStore('productos');
                const request = store.get(id);

                request.onsuccess = () => {
                    resolve(request.result);
                };

                request.onerror = (event) => {
                    reject(event.target.error);
                };
            });
        },

        // Agregar un nuevo producto
        add(producto) {
            return new Promise((resolve, reject) => {
                const transaction = DB.db.transaction(['productos'], 'readwrite');
                const store = transaction.objectStore('productos');

                // Asegurarse de que el producto tenga la fecha de creación
                producto.createdAt = new Date().toISOString();

                const request = store.add(producto);

                request.onsuccess = (event) => {
                    // Devolver el ID generado automáticamente
                    resolve(event.target.result);
                };

                request.onerror = (event) => {
                    reject(event.target.error);
                };
            });
        },

        // Actualizar un producto existente
        update(producto) {
            return new Promise((resolve, reject) => {
                const transaction = DB.db.transaction(['productos'], 'readwrite');
                const store = transaction.objectStore('productos');

                // Asegurarse de que el producto tenga la fecha de actualización
                producto.updatedAt = new Date().toISOString();

                const request = store.put(producto);

                request.onsuccess = () => {
                    resolve(true);
                };

                request.onerror = (event) => {
                    reject(event.target.error);
                };
            });
        },

        // Eliminar un producto
        delete(id) {
            return new Promise((resolve, reject) => {
                const transaction = DB.db.transaction(['productos'], 'readwrite');
                const store = transaction.objectStore('productos');
                const request = store.delete(id);

                request.onsuccess = () => {
                    resolve(true);
                };

                request.onerror = (event) => {
                    reject(event.target.error);
                };
            });
        },

        // Buscar productos por nombre
        searchByName(query) {
            return new Promise((resolve, reject) => {
                this.getAll().then(productos => {
                    const resultados = productos.filter(producto =>
                        producto.nombre.toLowerCase().includes(query.toLowerCase())
                    );
                    resolve(resultados);
                }).catch(error => {
                    reject(error);
                });
            });
        },

        // Filtrar productos por categoría
        filterByCategory(categoria) {
            return new Promise((resolve, reject) => {
                this.getAll().then(productos => {
                    const resultados = productos.filter(producto =>
                        producto.categoria === categoria
                    );
                    resolve(resultados);
                }).catch(error => {
                    reject(error);
                });
            });
        },

        // Filtrar productos con bajo stock (menos de 10 unidades)
        filterLowStock() {
            return new Promise((resolve, reject) => {
                this.getAll().then(productos => {
                    const resultados = productos.filter(producto =>
                        producto.cantidad < 10
                    );
                    resolve(resultados);
                }).catch(error => {
                    reject(error);
                });
            });
        }
    }
};

// Inicializar la base de datos cuando se carga la página
document.addEventListener('DOMContentLoaded', () => {
    DB.init().catch(error => {
        console.error('Error al inicializar la base de datos:', error);
        // Mostrar un mensaje al usuario
        alert('Error al inicializar la base de datos. Por favor, recarga la página.');
    });
});
