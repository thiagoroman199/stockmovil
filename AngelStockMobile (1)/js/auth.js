/**
 * Auth.js - Manejo de autenticación de usuarios
 *
 * Este archivo contiene las funciones necesarias para gestionar
 * el registro, inicio de sesión y cierre de sesión de usuarios.
 */

// Objeto principal para manejar la autenticación
const Auth = {
    // Usuario actual (null si no hay sesión iniciada)
    currentUser: null,

    // Inicializar el módulo de autenticación
    init() {
        // Comprobar si hay una sesión guardada
        const savedSession = localStorage.getItem('currentUser');
        if (savedSession) {
            try {
                this.currentUser = JSON.parse(savedSession);
                this.updateUI();
            } catch (error) {
                console.error('Error al recuperar la sesión:', error);
                localStorage.removeItem('currentUser');
            }
        }

        // Configurar los eventos de los formularios
        this.setupEventListeners();
    },

    // Configurar los listeners de eventos
    setupEventListeners() {
        // Botón de inicio de sesión
        document.getElementById('btn-login').addEventListener('click', () => {
            document.getElementById('auth-section').classList.remove('d-none');
            document.getElementById('inventario-section').classList.add('d-none');
            document.getElementById('agregar-section').classList.add('d-none');
        });

        // Formulario de inicio de sesión
        document.getElementById('login-form').addEventListener('submit', (e) => {
            e.preventDefault();
            const username = document.getElementById('login-username').value;
            const password = document.getElementById('login-password').value;

            this.login(username, password);
        });

        // Botón de cierre de sesión
        document.getElementById('btn-logout').addEventListener('click', () => {
            this.logout();
        });

        // Enlace de inicio de sesión en el mensaje de solo lectura
        const loginLink = document.getElementById('login-link');
        if (loginLink) {
            loginLink.addEventListener('click', (e) => {
                e.preventDefault();
                document.getElementById('btn-login').click();
            });
        }
    },

    // Iniciar sesión
    async login(username, password) {
        try {
            const user = await DB.usuarios.getByUsername(username);

            if (!user) {
                App.showNotification('Error', 'Usuario no encontrado', 'error');
                return;
            }

            if (user.password !== password) {
                App.showNotification('Error', 'Contraseña incorrecta', 'error');
                return;
            }

            // Guardar la sesión
            this.currentUser = {
                username: user.username,
                role: user.role
            };

            localStorage.setItem('currentUser', JSON.stringify(this.currentUser));

            // Actualizar la interfaz
            this.updateUI();

            // Actualizar la visibilidad del enlace de usuarios
            if (typeof Users !== 'undefined') {
                Users.updateNavVisibility();
            }

            // Mostrar notificación de éxito
            if (user.role === 'admin') {
                App.showNotification('Éxito', '¡Bienvenido, ' + user.username + '! Tienes acceso completo al sistema.', 'success');
            } else {
                App.showNotification('Éxito', '¡Bienvenido, ' + user.username + '! Tu cuenta tiene permisos de solo lectura.', 'success');
            }

            // Volver a la vista de inventario
            document.getElementById('auth-section').classList.add('d-none');
            document.getElementById('inventario-section').classList.remove('d-none');

            // Limpiar el formulario
            document.getElementById('login-form').reset();
        } catch (error) {
            console.error('Error al iniciar sesión:', error);
            App.showNotification('Error', 'Error al iniciar sesión', 'error');
        }
    },

    // Cerrar sesión
    logout() {
        this.currentUser = null;
        localStorage.removeItem('currentUser');
        this.updateUI();

        // Actualizar la visibilidad del enlace de usuarios
        if (typeof Users !== 'undefined') {
            Users.updateNavVisibility();
        }

        // Volver a la vista de inventario si estamos en la sección de usuarios
        if (!document.getElementById('usuarios-section').classList.contains('d-none')) {
            document.getElementById('usuarios-section').classList.add('d-none');
            document.getElementById('usuario-form-section').classList.add('d-none');
            document.getElementById('inventario-section').classList.remove('d-none');

            // Actualizar la navegación
            document.getElementById('nav-inventario').classList.add('active');
            document.getElementById('nav-usuarios').classList.remove('active');
        }

        App.showNotification('Información', 'Has cerrado sesión correctamente', 'info');
    },

    // Actualizar la interfaz según el estado de autenticación
    updateUI() {
        const authSection = document.querySelector('.auth-section');
        const userSection = document.querySelector('.user-section');
        const usernameDisplay = document.getElementById('username-display');
        const readonlyMessage = document.getElementById('readonly-message');
        const adminBadge = document.getElementById('admin-badge');
        const userBadge = document.getElementById('user-badge');

        if (this.currentUser) {
            // Usuario autenticado
            authSection.classList.add('d-none');
            userSection.classList.remove('d-none');
            usernameDisplay.textContent = this.currentUser.username;

            // Mostrar badge según el rol
            if (this.currentUser.role === 'admin') {
                adminBadge.classList.remove('d-none');
                userBadge.classList.add('d-none');
            } else {
                adminBadge.classList.add('d-none');
                userBadge.classList.remove('d-none');
            }

            // Ocultar mensaje de solo lectura
            if (readonlyMessage) {
                readonlyMessage.classList.add('d-none');
            }
        } else {
            // No hay usuario autenticado
            authSection.classList.remove('d-none');
            userSection.classList.add('d-none');
            usernameDisplay.textContent = '';

            // Ocultar ambos badges
            adminBadge.classList.add('d-none');
            userBadge.classList.add('d-none');

            // Ocultar todas las secciones excepto la de autenticación
            document.getElementById('inventario-section').classList.add('d-none');
            document.getElementById('agregar-section').classList.add('d-none');
            document.getElementById('usuarios-section').classList.add('d-none');
            document.getElementById('ventas-section').classList.add('d-none');
            document.getElementById('empleados-section').classList.add('d-none');
            document.getElementById('clientes-section').classList.add('d-none');
            document.getElementById('auth-section').classList.remove('d-none');

            // Mostrar el formulario de login
            document.getElementById('login-tab').classList.add('active');
            document.getElementById('register-tab').classList.remove('active');
            document.getElementById('login-form').classList.remove('d-none');
            document.getElementById('register-form').classList.add('d-none');

            // Ya no necesitamos el mensaje de solo lectura
            if (readonlyMessage) {
                readonlyMessage.classList.add('d-none');
            }
        }
    },

    // Comprobar si el usuario está autenticado
    isAuthenticated() {
        return this.currentUser !== null;
    },

    // Comprobar si el usuario tiene rol de administrador
    isAdmin() {
        return this.currentUser && this.currentUser.role === 'admin';
    }
};

// Inicializar el módulo de autenticación cuando se carga la página
document.addEventListener('DOMContentLoaded', () => {
    // La inicialización se hará desde app.js para asegurar que DB esté inicializado primero
});
