/**
 * App.js - Punto de entrada principal de la aplicación
 *
 * Este archivo inicializa todos los componentes de la aplicación
 * y proporciona funciones de utilidad comunes.
 */

// Objeto principal de la aplicación
const App = {
    // Inicializar la aplicación
    init() {
        // Inicializar componentes en el orden correcto
        this.initComponents();

        // Configurar eventos globales
        this.setupGlobalEvents();

        // Configurar evento para el enlace de usuarios
        const navUsuarios = document.getElementById('nav-usuarios');
        if (navUsuarios) {
            navUsuarios.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('Clic en Gestionar Usuarios (desde app.js)');

                if (!Auth.isAdmin()) {
                    App.showNotification('Acceso restringido', 'Solo los administradores pueden gestionar usuarios', 'warning');
                    return;
                }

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

                // Cargar la lista de usuarios
                Users.loadUsers();
            });
        }

        // Verificar si hay un usuario autenticado, si no, mostrar la pantalla de login
        this.checkAuthentication();

        console.log('Aplicación inicializada correctamente');
    },

    // Verificar si hay un usuario autenticado
    checkAuthentication() {
        if (!Auth.isAuthenticated()) {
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

            // Mostrar notificación
            this.showNotification('Acceso restringido', 'Debe iniciar sesión para acceder al sistema', 'warning');
        }
    },

    // Inicializar todos los componentes en el orden correcto
    async initComponents() {
        try {
            // Primero inicializar la base de datos
            await DB.init();

            // Luego inicializar la autenticación
            Auth.init();

            // Inicializar el inventario
            Inventory.init();

            // Inicializar la gestión de usuarios
            Users.init();

            // Inicializar el módulo de stock
            Stock.init();

            // Inicializar el módulo de ventas
            Ventas.init();

            // Inicializar el módulo de empleados
            Empleados.init();

            // Finalmente inicializar el módulo de clientes
            Clientes.init();
        } catch (error) {
            console.error('Error al inicializar componentes:', error);
            this.showNotification('Error', 'Error al inicializar la aplicación', 'error');
        }
    },

    // Configurar eventos globales
    setupGlobalEvents() {
        // Evento para cerrar notificaciones al hacer clic en ellas
        document.getElementById('notification-toast').addEventListener('click', () => {
            const toast = bootstrap.Toast.getInstance(document.getElementById('notification-toast'));
            toast.hide();
        });
    },

    // Mostrar una notificación
    showNotification(title, message, type = 'info') {
        const toast = document.getElementById('notification-toast');
        const toastTitle = document.getElementById('toast-title');
        const toastMessage = document.getElementById('toast-message');

        // Establecer el título y mensaje
        toastTitle.textContent = title;
        toastMessage.textContent = message;

        // Establecer el color según el tipo
        toast.classList.remove('bg-success', 'bg-danger', 'bg-warning', 'bg-info');

        switch (type) {
            case 'success':
                toast.classList.add('bg-success', 'text-white');
                break;
            case 'error':
                toast.classList.add('bg-danger', 'text-white');
                break;
            case 'warning':
                toast.classList.add('bg-warning');
                break;
            default:
                toast.classList.add('bg-info', 'text-white');
                break;
        }

        // Mostrar la notificación
        const bsToast = new bootstrap.Toast(toast);
        bsToast.show();
    },

    // Formatear un número como moneda
    formatCurrency(amount) {
        return '$' + parseFloat(amount).toFixed(2);
    },

    // Formatear una fecha
    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('es-ES', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }
};

// Inicializar la aplicación cuando se carga la página
document.addEventListener('DOMContentLoaded', () => {
    App.init();
});
