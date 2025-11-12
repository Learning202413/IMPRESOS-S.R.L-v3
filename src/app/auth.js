/**
 * src/app/auth.js
 * * Lógica de la página de Login (index.html).
 * Este script debe cargarse como type="module" en index.html.
 */
import { signIn, getSession } from '../services/authService.js';
import { showLoginError, hideLoginError, setLoginLoading } from '../utils/domUtils.js';

const loginForm = document.getElementById('loginForm');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');

/**
 * Maneja el envío del formulario de login.
 */
async function handleLogin(e) {
    e.preventDefault();
    hideLoginError();
    setLoginLoading(true);

    const email = emailInput.value;
    const password = passwordInput.value;

    const { error } = await signIn(email, password);

    if (error) {
        console.error('Error de Supabase:', error.message);
        showLoginError(error.message);
        setLoginLoading(false);
    } else {
        // Éxito: Redirigir al dashboard
        window.location.href = 'inicio.html';
    }
}

/**
 * Verifica si el usuario ya tiene una sesión activa.
 */
async function checkActiveSession() {
    const { data: { session } } = await getSession();
    
    if (session) {
        // Si ya está logueado, redirigir al dashboard.
        window.location.href = 'inicio.html';
    }
    // Si no hay sesión, no hace nada y deja que se muestre el login.
}

/**
 * Función principal de inicialización.
 */
function initializeApp() {
    // 1. Verificar si ya hay sesión al cargar la página
    checkActiveSession();

    // 2. Asignar el evento al formulario
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
}

// --- Flujo de Inicialización ---
document.addEventListener('DOMContentLoaded', initializeApp);