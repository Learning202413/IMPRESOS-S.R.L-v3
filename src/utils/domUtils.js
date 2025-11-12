/**
 * src/utils/domUtils.js
 * * Funciones genéricas para manipular el DOM.
 */

// --- Lógica de Login (de script.js) ---
const loginError = document.getElementById('loginError');
const loginErrorMessage = document.getElementById('loginErrorMessage');
const loginButton = document.getElementById('loginButton');
const loginSpinner = document.getElementById('loginSpinner');
const loginButtonText = document.getElementById('loginButtonText');

export function showLoginError(message) {
    let friendlyMessage = message;
    if (message === 'Invalid login credentials') {
        friendlyMessage = 'Email o contraseña incorrectos.';
    } else if (message.includes('Failed to fetch')) {
        friendlyMessage = 'Error de red. No se pudo conectar a Supabase.';
    }

    if (loginErrorMessage) loginErrorMessage.textContent = friendlyMessage;
    if (loginError) loginError.classList.remove('hidden');
}

export function hideLoginError() {
    if (loginError) loginError.classList.add('hidden');
}

export function setLoginLoading(isLoading) {
    if (!loginButton) return;
    
    if (isLoading) {
        loginButton.disabled = true;
        if (loginSpinner) loginSpinner.classList.remove('hidden');
        if (loginButtonText) loginButtonText.textContent = 'Verificando...';
    } else {
        loginButton.disabled = false;
        if (loginSpinner) loginSpinner.classList.add('hidden');
        if (loginButtonText) loginButtonText.textContent = 'Ingresar';
    }
}

// --- Lógica de Modal (de inventarios.js) ---

export function showModal(modalElement) {
    if (!modalElement) return;
    modalElement.classList.remove('hidden');
    void modalElement.offsetWidth; 
    modalElement.querySelector('.modal-backdrop').classList.add('opacity-100');
    modalElement.querySelector('.modal-panel').classList.add('opacity-100', 'translate-y-0', 'sm:scale-100');
}

export function hideModal(modalElement) {
    if (!modalElement) return;
    modalElement.querySelector('.modal-backdrop').classList.remove('opacity-100');
    modalElement.querySelector('.modal-panel').classList.remove('opacity-100', 'translate-y-0', 'sm:scale-100');
    setTimeout(() => {
        modalElement.classList.add('hidden');
    }, 300);
}

// --- Lógica de Menú Móvil (Común) ---
export function setupMobileMenu() {
    const mobileMenuButton = document.getElementById('mobileMenuButton');
    const mobileMenu = document.getElementById('mobile-menu');
    
    if (mobileMenuButton && mobileMenu) {
        const menuIcon = mobileMenuButton.querySelector('svg.block');
        const closeIcon = mobileMenuButton.querySelector('svg.hidden');

        mobileMenuButton.addEventListener('click', () => {
            const isExpanded = mobileMenuButton.getAttribute('aria-expanded') === 'true';
            mobileMenuButton.setAttribute('aria-expanded', !isExpanded);
            mobileMenu.classList.toggle('hidden');
            if (menuIcon) menuIcon.classList.toggle('hidden');
            if (closeIcon) closeIcon.classList.toggle('hidden');
        });
    }
}