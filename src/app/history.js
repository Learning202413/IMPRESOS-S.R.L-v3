/**
 * src/app/history.js
 * * Lógica de la página de Historial (historial.html).
 * Este script debe cargarse como type="module" en historial.html.
 */
import { onAuthStateChange, signOut } from '../services/authService.js';
import { getHistory } from '../services/historyService.js';
import { setupMobileMenu } from '../utils/domUtils.js';

// --- Selectores del DOM ---
const historyTableBody = document.getElementById('historyTableBody');
const historyEmptyState = document.getElementById('historyEmptyState');
const logoutButton = document.getElementById('logoutButton');
const logoutButtonMobile = document.getElementById('logoutButtonMobile');

/**
 * Formatea una fecha ISO a formato local.
 * @param {string} isoString 
 * @returns {string}
 */
function formatISODate(isoString) {
    if (!isoString) return 'N/A';
    try {
        const date = new Date(isoString);
        return date.toLocaleString('es-PE', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false
        }).replace(',', '');
    } catch (e) {
        return isoString;
    }
}

/**
 * Carga el historial desde el servicio y lo renderiza.
 */
async function loadChangeHistory() {
    console.log("Fetching change history...");

    const { data: historyData, error } = await getHistory();

    if (error) {
        console.error('Error al cargar historial:', error.message);
        return;
    }

    if (!historyTableBody || !historyEmptyState) return;

    if (historyData.length === 0) {
        historyEmptyState.classList.remove('hidden');
        const tableContainer = historyTableBody.closest('.overflow-x-auto');
        if (tableContainer) tableContainer.classList.add('hidden');
    } else {
        historyEmptyState.classList.add('hidden');
        const tableContainer = historyTableBody.closest('.overflow-x-auto');
        if (tableContainer) tableContainer.classList.remove('hidden');
        
        historyTableBody.innerHTML = ''; 
        
        historyData.forEach(entry => {
            const row = document.createElement('tr');
            row.className = 'hover:bg-gray-50';

            let tipoClass = 'text-gray-700';
            let tipoText = entry.tipo || 'N/A';
            if (tipoText === 'Nuevo') tipoClass = 'text-green-600 font-medium';
            else if (tipoText === 'Edición') tipoClass = 'text-blue-600 font-medium';
            else if (tipoText === 'Eliminación') tipoClass = 'text-red-600 font-medium';

            const userEmail = entry.user_email || 'N/A';
            const producto = entry.producto || 'N/A';
            const campo = entry.campo || 'N/A';
            const valorAnt = entry.valorAnterior !== null ? entry.valorAnterior : 'N/A';
            const valorNue = entry.valorNuevo !== null ? entry.valorNuevo : 'N/A';
            const fecha = formatISODate(entry.created_at); 

            row.innerHTML = `
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-blue-600">${userEmail}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">${producto}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm ${tipoClass}">${tipoText}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-700">${campo}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${valorAnt}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${valorNue}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${fecha}</td>
            `;
            historyTableBody.appendChild(row);
        });
    }
}

async function handleLogout() {
    await signOut();
    // onAuthStateChange se encarga de redirigir
}

// --- Flujo de Inicialización ---
document.addEventListener('DOMContentLoaded', () => {
    onAuthStateChange((event, session) => {
        if ((event === 'INITIAL_SESSION' && !session) || event === 'SIGNED_OUT') {
            window.location.href = 'index.html';
        } else if (session) {
            // Configurar menú y botones
            setupMobileMenu();
            if (logoutButton) logoutButton.addEventListener('click', handleLogout);
            if (logoutButtonMobile) logoutButtonMobile.addEventListener('click', handleLogout);
            
            // Cargar datos
            loadChangeHistory();
        }
    });
});