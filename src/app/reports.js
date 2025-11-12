/**
 * src/app/reports.js
 * * Lógica de la página de Reportes (reportes.html).
 * Este script debe cargarse como type="module" en reportes.html.
 */
import { onAuthStateChange, signOut } from '../services/authService.js';
import { getInventory } from '../services/inventoryService.js';
import { getReposicionReport, getAtencionReport } from '../services/reportService.js';
import { setupMobileMenu } from '../utils/domUtils.js';

// --- Selectores del DOM ---
const repoTableBody = document.getElementById('reporteReposicionList');
const repoEmptyEl = document.getElementById('reporteReposicionEmpty');
const atenTableBody = document.getElementById('reporteAtencionList');
const atenEmptyEl = document.getElementById('reporteAtencionEmpty');
const logoutButton = document.getElementById('logoutButton');
const logoutButtonMobile = document.getElementById('logoutButtonMobile');

/**
 * Carga los datos del inventario y genera los reportes.
 */
async function loadAndGenerateReports() {
    console.log("Fetching inventory data for reports...");
    const { data: inventory, error } = await getInventory();

    if (error) {
        console.error('Error al cargar datos del inventario:', error.message);
        repoEmptyEl.classList.remove('hidden');
        atenEmptyEl.classList.remove('hidden');
        return;
    }

    // Generar y renderizar reporte de reposición
    const reposicionData = getReposicionReport(inventory);
    renderReposicionReport(reposicionData);
    
    // Generar y renderizar reporte de atención
    const atencionData = getAtencionReport(inventory);
    renderAtencionReport(atencionData);
}

/**
 * Renderiza el reporte de reposición en el DOM.
 * @param {Array} itemsToBuy 
 */
function renderReposicionReport(itemsToBuy) {
    if (!repoTableBody || !repoEmptyEl) return;

    repoTableBody.innerHTML = ''; 

    if (itemsToBuy.length === 0) {
        repoEmptyEl.classList.remove('hidden');
        repoTableBody.parentElement.classList.add('hidden');
    } else {
        repoEmptyEl.classList.add('hidden');
        repoTableBody.parentElement.classList.remove('hidden');
        
        itemsToBuy.forEach(data => {
            const item = data.item;
            const tr = document.createElement('tr');
            tr.className = 'hover:bg-gray-50';
            tr.innerHTML = `
                <td class="px-4 py-3 text-sm font-medium text-gray-900">${item.nombre}</td>
                <td class="px-4 py-3 text-sm text-red-600 font-bold">${item.stockActual.toLocaleString('es-PE')}</td>
                <td class="px-4 py-3 text-sm text-gray-700">${(item.stockMinimo || 0).toLocaleString('es-PE')}</td>
                <td class="px-4 py-3 text-sm text-blue-600 font-bold">${data.cantidadAComprar.toLocaleString('es-PE')}</td>
            `;
            repoTableBody.appendChild(tr);
        });
    }
}

/**
 * Renderiza el reporte de atención en el DOM.
 * @param {Array} itemsInWarning 
 */
function renderAtencionReport(itemsInWarning) {
    if (!atenTableBody || !atenEmptyEl) return;

    atenTableBody.innerHTML = '';

    if (itemsInWarning.length === 0) {
        atenEmptyEl.classList.remove('hidden');
        atenTableBody.parentElement.classList.add('hidden');
    } else {
        atenEmptyEl.classList.add('hidden');
        atenTableBody.parentElement.classList.remove('hidden');
        
        itemsInWarning.forEach(data => {
            const item = data.item;
            const tr = document.createElement('tr');
            tr.className = 'hover:bg-gray-50';
            
            tr.innerHTML = `
                <td class="px-4 py-3 text-sm font-medium text-gray-900">${item.nombre}</td>
                <td class="px-4 py-3 text-sm text-gray-700">${item.stockActual.toLocaleString('es-PE')}</td>
                <td class="px-4 py-3 text-sm text-gray-700">${(item.stockMinimo || 0).toLocaleString('es-PE')}</td>
                <td class="px-4 py-3 text-sm text-yellow-700 font-bold">${data.porcentajeRestante}%</td>
                <td class="px-4 py-3 text-sm text-yellow-700">🟡 Atención</td>
            `;
            atenTableBody.appendChild(tr);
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
            loadAndGenerateReports();
        }
    });
});