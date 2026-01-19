/**
 * Users.js - Manejo de la gestión de usuarios
 *
 * Este archivo contiene las funciones necesarias para gestionar
 * los usuarios: listar, agregar, editar, eliminar, etc.
 */

// Objeto principal para manejar los usuarios
const Users = {
    // Usuario actual para edición
    currentUser: null,

    // Inicializar el módulo de usuarios
    init() {
        console.log('Inicializando módulo de usuarios');
        // Ocultar el enlace de usuarios si no es administrador
        this.updateNavVisibility();

        // Configurar los eventos
        this.setupEventListeners();
        console.log('Módulo de usuarios inicializado');
    },

    // Actualizar la visibilidad del enlace de usuarios según el rol
    updateNavVisibility() {
        const navItemUsuarios = document.getElementById('nav-item-usuarios');

        if (navItemUsuarios) {
            if (Auth.isAdmin()) {
                navItemUsuarios.classList.remove('d-none');
            } else {
                navItemUsuarios.classList.add('d-none');
            }
        }
    },

    // Configurar los listeners de eventos
    setupEventListeners() {
        // Navegación a la sección de usuarios
        document.getElementById('nav-usuarios').addEventListener('click', (e) => {
            e.preventDefault();
            console.log('Clic en Gestionar Usuarios');

            if (!Auth.isAdmin()) {
                console.log('No es administrador');
                App.showNotification('Acceso restringido', 'Solo los administradores pueden gestionar usuarios', 'warning');
                return;
            }

            console.log('Es administrador, cargando sección de usuarios');

            // Cargar la lista de usuarios
            this.loadUsers();

            // Mostrar la sección de usuarios
            document.getElementById('inventario-section').classList.add('d-none');
            document.getElementById('agregar-section').classList.add('d-none');
            document.getElementById('auth-section').classList.add('d-none');
            document.getElementById('usuarios-section').classList.remove('d-none');
            document.getElementById('usuario-form-section').classList.add('d-none');

            // Actualizar la navegación
            document.getElementById('nav-inventario').classList.remove('active');
            document.getElementById('nav-agregar').classList.remove('active');
            document.getElementById('nav-usuarios').classList.add('active');
        });

        // Botón para crear nuevo usuario
        document.getElementById('btn-nuevo-usuario').addEventListener('click', () => {
            // Resetear el formulario
            document.getElementById('user-form').reset();
            document.getElementById('edit-username').value = '';
            document.getElementById('user-username').disabled = false;
            document.getElementById('user-form-title').textContent = 'Nuevo Usuario';

            // Mostrar el formulario
            document.getElementById('usuarios-section').classList.add('d-none');
            document.getElementById('usuario-form-section').classList.remove('d-none');
        });

        // Botón cancelar en formulario de usuario
        document.getElementById('btn-cancel-user').addEventListener('click', () => {
            document.getElementById('usuarios-section').classList.remove('d-none');
            document.getElementById('usuario-form-section').classList.add('d-none');
        });

        // Formulario de usuario
        document.getElementById('user-form').addEventListener('submit', (e) => {
            e.preventDefault();

            const editUsername = document.getElementById('edit-username').value;
            const userData = {
                username: document.getElementById('user-username').value,
                password: document.getElementById('user-password').value,
                role: document.getElementById('user-role').value
            };

            if (editUsername) {
                // Estamos editando un usuario existente
                this.updateUser(editUsername, userData);
            } else {
                // Estamos creando un nuevo usuario
                this.addUser(userData);
            }
        });

        // Botón para confirmar eliminación de usuario
        document.getElementById('confirm-delete-user').addEventListener('click', () => {
            if (this.currentUser) {
                this.deleteUser(this.currentUser);
                const modal = bootstrap.Modal.getInstance(document.getElementById('delete-user-modal'));
                modal.hide();
            }
        });
    },

    // Cargar todos los usuarios
    async loadUsers() {
        try {
            console.log('Cargando usuarios...');
            const usuarios = await DB.usuarios.getAll();
            console.log('Usuarios cargados:', usuarios);
            this.renderUsersTable(usuarios);
        } catch (error) {
            console.error('Error al cargar usuarios:', error);
            App.showNotification('Error', 'Error al cargar los usuarios', 'error');
        }
    },

    // Renderizar la tabla de usuarios
    renderUsersTable(usuarios) {
        const tableBody = document.getElementById('users-table-body');
        const noUsersMessage = document.getElementById('no-users-message');

        // Limpiar la tabla
        tableBody.innerHTML = '';

        if (usuarios.length === 0) {
            // Mostrar mensaje si no hay usuarios
            noUsersMessage.classList.remove('d-none');
            return;
        }

        // Ocultar mensaje si hay usuarios
        noUsersMessage.classList.add('d-none');

        // Renderizar cada usuario
        usuarios.forEach(usuario => {
            const row = document.createElement('tr');

            // Formatear el rol para mostrar
            const rolFormateado = usuario.role === 'admin' ? 'Administrador' : 'Usuario';

            // Formatear la fecha
            const fechaFormateada = App.formatDate(usuario.createdAt);

            row.innerHTML = `
                <td>${usuario.username}</td>
                <td><span class="badge ${usuario.role === 'admin' ? 'bg-danger' : 'bg-primary'}">${rolFormateado}</span></td>
                <td>${fechaFormateada}</td>
                <td class="action-buttons">
                    <button class="btn btn-sm btn-primary edit-user-btn" data-username="${usuario.username}" title="Editar">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-danger delete-user-btn" data-username="${usuario.username}" title="Eliminar" ${usuario.username === 'admin' ? 'disabled' : ''}>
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
        // Botones de editar
        document.querySelectorAll('.edit-user-btn').forEach(button => {
            button.addEventListener('click', async () => {
                const username = button.getAttribute('data-username');
                try {
                    const usuario = await DB.usuarios.getByUsername(username);
                    this.editUser(usuario);
                } catch (error) {
                    console.error('Error al obtener usuario para editar:', error);
                    App.showNotification('Error', 'Error al obtener usuario para editar', 'error');
                }
            });
        });

        // Botones de eliminar
        document.querySelectorAll('.delete-user-btn').forEach(button => {
            button.addEventListener('click', async () => {
                const username = button.getAttribute('data-username');

                // No permitir eliminar al usuario admin
                if (username === 'admin') {
                    App.showNotification('Acción no permitida', 'No se puede eliminar al usuario administrador principal', 'warning');
                    return;
                }

                try {
                    const usuario = await DB.usuarios.getByUsername(username);
                    this.confirmDelete(usuario);
                } catch (error) {
                    console.error('Error al obtener usuario para eliminar:', error);
                    App.showNotification('Error', 'Error al obtener usuario para eliminar', 'error');
                }
            });
        });
    },

    // Preparar formulario para editar un usuario
    editUser(usuario) {
        document.getElementById('edit-username').value = usuario.username;
        document.getElementById('user-username').value = usuario.username;
        document.getElementById('user-username').disabled = true; // No permitir cambiar el nombre de usuario
        document.getElementById('user-password').value = ''; // No mostrar la contraseña actual
        document.getElementById('user-role').value = usuario.role;

        document.getElementById('user-form-title').textContent = 'Editar Usuario';

        // Mostrar el formulario
        document.getElementById('usuarios-section').classList.add('d-none');
        document.getElementById('usuario-form-section').classList.remove('d-none');
    },

    // Confirmar eliminación de un usuario
    confirmDelete(usuario) {
        this.currentUser = usuario.username;
        document.getElementById('delete-user-name').textContent = usuario.username;

        const modal = new bootstrap.Modal(document.getElementById('delete-user-modal'));
        modal.show();
    },

    // Agregar un nuevo usuario
    async addUser(userData) {
        try {
            // Comprobar si el usuario ya existe
            const existingUser = await DB.usuarios.getByUsername(userData.username);

            if (existingUser) {
                App.showNotification('Error', 'El nombre de usuario ya está en uso', 'error');
                return;
            }

            // Crear el nuevo usuario
            const newUser = {
                username: userData.username,
                password: userData.password,
                role: userData.role,
                createdAt: new Date().toISOString()
            };

            await DB.usuarios.add(newUser);

            App.showNotification('Éxito', 'Usuario creado correctamente', 'success');

            // Volver a la lista de usuarios
            document.getElementById('user-form').reset();
            document.getElementById('usuarios-section').classList.remove('d-none');
            document.getElementById('usuario-form-section').classList.add('d-none');

            // Recargar la lista de usuarios
            this.loadUsers();
        } catch (error) {
            console.error('Error al crear usuario:', error);
            App.showNotification('Error', 'Error al crear usuario', 'error');
        }
    },

    // Actualizar un usuario existente
    async updateUser(username, userData) {
        try {
            // Obtener el usuario actual
            const currentUser = await DB.usuarios.getByUsername(username);

            if (!currentUser) {
                App.showNotification('Error', 'Usuario no encontrado', 'error');
                return;
            }

            // Si la contraseña está vacía, mantener la actual
            if (!userData.password) {
                userData.password = currentUser.password;
            }

            // Actualizar el usuario
            const updatedUser = {
                username: username,
                password: userData.password,
                role: userData.role,
                createdAt: currentUser.createdAt,
                updatedAt: new Date().toISOString()
            };

            await DB.usuarios.update(updatedUser);

            App.showNotification('Éxito', 'Usuario actualizado correctamente', 'success');

            // Volver a la lista de usuarios
            document.getElementById('user-form').reset();
            document.getElementById('usuarios-section').classList.remove('d-none');
            document.getElementById('usuario-form-section').classList.add('d-none');

            // Recargar la lista de usuarios
            this.loadUsers();
        } catch (error) {
            console.error('Error al actualizar usuario:', error);
            App.showNotification('Error', 'Error al actualizar usuario', 'error');
        }
    },

    // Eliminar un usuario
    async deleteUser(username) {
        try {
            // No permitir eliminar al usuario admin
            if (username === 'admin') {
                App.showNotification('Acción no permitida', 'No se puede eliminar al usuario administrador principal', 'warning');
                return;
            }

            await DB.usuarios.delete(username);

            App.showNotification('Éxito', 'Usuario eliminado correctamente', 'success');

            // Recargar la lista de usuarios
            this.loadUsers();
        } catch (error) {
            console.error('Error al eliminar usuario:', error);
            App.showNotification('Error', 'Error al eliminar usuario', 'error');
        }
    },

    // Método para manejar el clic en el enlace de navegación
    handleNavUsuariosClick(e) {
        e.preventDefault();
        console.log('Clic en Gestionar Usuarios (método directo)');

        if (!Auth.isAdmin()) {
            console.log('No es administrador');
            App.showNotification('Acceso restringido', 'Solo los administradores pueden gestionar usuarios', 'warning');
            return;
        }

        console.log('Es administrador, cargando sección de usuarios');

        // Cargar la lista de usuarios
        this.loadUsers();

        // Mostrar la sección de usuarios
        document.getElementById('inventario-section').classList.add('d-none');
        document.getElementById('agregar-section').classList.add('d-none');
        document.getElementById('auth-section').classList.add('d-none');
        document.getElementById('usuarios-section').classList.remove('d-none');
        document.getElementById('usuario-form-section').classList.add('d-none');

        // Actualizar la navegación
        document.getElementById('nav-inventario').classList.remove('active');
        document.getElementById('nav-agregar').classList.remove('active');
        document.getElementById('nav-usuarios').classList.add('active');
    }
};

// Inicializar el módulo de usuarios cuando se carga la página
document.addEventListener('DOMContentLoaded', () => {
    // La inicialización se hará desde app.js para asegurar que DB esté inicializado primero
});
