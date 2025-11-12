/**
 * src/app/dashboard.js
 * * Lógica de la página de Inicio (inicio.html).
 * Este script debe cargarse como type="module" en inicio.html.
 */
import { getUser, signOut, onAuthStateChange } from '../services/authService.js';
import { getInventorySummary } from '../services/inventoryService.js';
import { setupMobileMenu } from '../utils/domUtils.js';

// --- Selectores del DOM ---
const totalSkusEl = document.getElementById('totalSkus');
const totalStockEl = document.getElementById('totalStock');
const stockAlertsEl = document.getElementById('stockAlerts');
const userIdDisplayEl = document.getElementById('userIdDisplay');
const logoutButton = document.getElementById('logoutButton');
const logoutButtonMobile = document.getElementById('logoutButtonMobile');

let currentUserId = null;

/**
 * Maneja el evento de cerrar sesión.
 */
async function handleLogout() {
    const { error } = await signOut();
    if (error) {
        console.error('Error al cerrar la sesión:', error.message);
    }
    // El onAuthStateChange se encargará de la redirección
}

/**
 * Actualiza las tarjetas de resumen.
 * @param {Array} inventoryData 
 */
function updateSummaryCards(inventoryData) {
    if (!totalSkusEl || !totalStockEl || !stockAlertsEl) {
        return;
    }

    let articulosTotales = inventoryData.length;
    let stockTotalUnidades = 0;
    let alertasDeStock = 0;

    inventoryData.forEach(item => {
        const stockActual = parseFloat(item.stockActual || 0);
        const stockMinimo = parseFloat(item.stockMinimo || 0);
        
        stockTotalUnidades += stockActual;
        
        if (stockMinimo > 0 && stockActual <= stockMinimo) {
            alertasDeStock++;
        }
    });

    totalSkusEl.textContent = articulosTotales.toLocaleString('es-PE');
    totalStockEl.textContent = stockTotalUnidades.toLocaleString('es-PE', { maximumFractionDigits: 0 });
    stockAlertsEl.textContent = alertasDeStock.toLocaleString('es-PE');
}

/**
 * Carga los datos del resumen desde el servicio.
 */
async function loadInventorySummary() {
    try {
        const { data, error } = await getInventorySummary();

        if (error) {
            throw new Error(`Error al cargar el inventario: ${error.message}`);
        }

        updateSummaryCards(data || []);
    } catch (error) {
        console.error(error);
        if (totalSkusEl) totalSkusEl.textContent = 'Error';
        if (totalStockEl) totalStockEl.textContent = 'Error';
        if (stockAlertsEl) stockAlertsEl.textContent = 'Error';
    }
}

/**
 * Inicializa la lógica de la página DESPUÉS de confirmar la autenticación.
 */
function initializePage(user) {
    currentUserId = user.id;
    if (userIdDisplayEl) {
        userIdDisplayEl.textContent = currentUserId;
    }
    console.log("Usuario autenticado. UID:", currentUserId);
    
    // Iniciar la carga de datos del resumen
    loadInventorySummary();
    
    // Configurar menú y botones de logout
    setupMobileMenu();
    if (logoutButton) logoutButton.addEventListener('click', handleLogout);
    if (logoutButtonMobile) logoutButtonMobile.addEventListener('click', handleLogout);
}

// --- Flujo de Inicialización ---
document.addEventListener('DOMContentLoaded', () => {
    // Proteger la ruta
    onAuthStateChange((event, session) => {
        if ((event === 'INITIAL_SESSION' && !session) || event === 'SIGNED_OUT') {
            // No hay sesión, redirigir al login
            window.location.href = 'index.html';
        } else if (session) {
            // Hay sesión, inicializar la página
            initializePage(session.user);
        }
    });
});