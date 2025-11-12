/**
 * src/app/inventory.js
 * * Lógica de la página de Inventarios (inventarios.html).
 * Este script debe cargarse como type="module" en inventarios.html.
 */
import { onAuthStateChange, signOut } from '../services/authService.js';
import { 
    getInventory, 
    createItem, 
    updateItem, 
    deleteItem, 
    checkDuplicate,
    getItemById
} from '../services/inventoryService.js';
import { logChange } from '../services/historyService.js';
import { setupMobileMenu, showModal, hideModal } from '../utils/domUtils.js';
import { exportToPDF, exportToExcel } from '../utils/exporter.js';

// --- Estado Global de la App ---
let inventory = [];
let currentEditingId = null;
let currentDeletingId = null;
let currentUser = null;

// --- Estado de Paginación ---
let currentPage = 1;
const itemsPerPage = 8; 
let currentFilteredInventory = []; 

// --- Selectores de Elementos ---
const modal = document.getElementById('itemModal');
const openModalBtn = document.getElementById('openModalBtn');
const closeModalBtn = document.getElementById('closeModalBtn');
const form = document.getElementById('itemForm');
const inventoryList = document.getElementById('inventoryList'); 
const emptyState = document.getElementById('emptyState');
const loadingState = document.getElementById('loadingState');
const dashboardContent = document.getElementById('dashboardContent');
const modalTitle = document.getElementById('modalTitle');
const deleteModal = document.getElementById('deleteModal');
const cancelDeleteBtn = document.getElementById('cancelDeleteBtn');
const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
const saveBtn = document.getElementById('saveBtn');
const formError = document.getElementById('formError'); 
const formErrorMessage = document.getElementById('formErrorMessage'); 

// Selectores de Tarjetas de Resumen
const totalSkusEl = document.getElementById('totalSkus');
const totalStockEl = document.getElementById('totalStock');
const stockAlertsEl = document.getElementById('stockAlerts');

// Selectores de Búsqueda y Filtro
const searchInput = document.getElementById('searchInput');
const filterToggleBtn = document.getElementById('filterToggleBtn');
const filterMenu = document.getElementById('filterMenu');
const filterCategoria = document.getElementById('filterCategoria');
const filterClase = document.getElementById('filterClase');
const filterEstado = document.getElementById('filterEstado');
const applyFiltersBtn = document.getElementById('applyFiltersBtn');
const resetFiltersBtn = document.getElementById('resetFiltersBtn');

// Selectores (Paginación y Exportación)
const exportPdfBtn = document.getElementById('exportPdfBtn');
const exportExcelBtn = document.getElementById('exportExcelBtn');
const paginationContainer = document.getElementById('paginationContainer');
const paginationInfo = document.getElementById('paginationInfo');
const prevPageBtn = document.getElementById('prevPageBtn');
const nextPageBtn = document.getElementById('nextPageBtn');

// Selectores de Logout
const logoutButton = document.getElementById('logoutButton');
const logoutButtonMobile = document.getElementById('logoutButtonMobile');

// --- Funciones de Carga de Datos ---

async function loadInventory() {
    if (!currentUser) return;

    loadingState.classList.remove('hidden');
    dashboardContent.classList.add('hidden');
    
    const { data, error } = await getInventory();

    if (error) {
        console.error('Error cargando inventario:', error.message);
        loadingState.classList.add('hidden');
        emptyState.classList.remove('hidden');
        emptyState.querySelector('h3').textContent = "Error al cargar datos";
        emptyState.querySelector('p').textContent = "No se pudo conectar con la base de datos. Intenta recargar.";
        return;
    }

    inventory = data;
    
    loadingState.classList.add('hidden');
    dashboardContent.classList.remove('hidden');
    
    populateCategoryFilter();
    renderInventory();
}

// --- Lógica de Renderizado y Filtro ---

function populateCategoryFilter() {
    // Si filterCategoria no existe, no continuar
    if (!filterCategoria) return;
    
    const categorias = [...new Set(inventory.map(item => item.categoria).filter(Boolean))];
    categorias.sort();
    const currentValue = filterCategoria.value;
    filterCategoria.innerHTML = '<option value="all">Todas</option>'; 
    categorias.forEach(cat => {
        const option = document.createElement('option');
        option.value = cat;
        option.textContent = cat;
        filterCategoria.appendChild(option);
    });
    filterCategoria.value = currentValue;
}

function renderInventory() {
    if (!inventoryList) return; // Salir si la tabla no existe

    inventoryList.innerHTML = ''; 
    loadingState.classList.add('hidden');
    dashboardContent.classList.remove('hidden');

    // 1. Aplicar Filtros
    const searchTerm = searchInput.value.toLowerCase();
    const categoria = filterCategoria.value;
    const clase = filterClase.value;
    const estado = filterEstado.value;

    currentFilteredInventory = inventory.filter(item => {
        const stockMinimo = item.stockMinimo || 0;
        const itemEstado = (stockMinimo > 0 && item.stockActual <= stockMinimo) ? 'low' : 'ok';
        
        const matchSearch = item.nombre.toLowerCase().includes(searchTerm);
        const matchCategoria = categoria === 'all' || item.categoria === categoria;
        const matchClase = clase === 'all' || item.claseABC === clase;
        const matchEstado = estado === 'all' || itemEstado === estado;

        return matchSearch && matchCategoria && matchClase && matchEstado;
    });

    // 2. Lógica de Paginación
    const totalItems = currentFilteredInventory.length;
    let totalPages = Math.ceil(totalItems / itemsPerPage);
    if (totalPages === 0) totalPages = 1;
    if (currentPage > totalPages) currentPage = totalPages;

    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const itemsToRender = currentFilteredInventory.slice(startIndex, endIndex);

    // 3. Renderizar Paginación
    renderPagination(totalItems, totalPages);
    
    // 4. Renderizar Filas de la Tabla
    if (itemsToRender.length === 0) {
        if (paginationContainer) paginationContainer.classList.add('hidden');
        if (emptyState) {
            emptyState.classList.remove('hidden');
            if (inventory.length === 0) {
                emptyState.querySelector('h3').textContent = "No hay productos en el inventario";
                emptyState.querySelector('p').textContent = "Comienza agregando un nuevo producto para verlo aquí.";
            } else {
                emptyState.querySelector('h3').textContent = "No se encontraron productos";
                emptyState.querySelector('p').textContent = "Intenta ajustar tu búsqueda o filtros.";
            }
        }
    } else {
        if (emptyState) emptyState.classList.add('hidden');
        if (paginationContainer) paginationContainer.classList.remove('hidden');
    }

    itemsToRender.forEach(item => {
        const stockMinimo = item.stockMinimo || 0;
        let abcClass = '';
        if (item.claseABC === 'A') abcClass = 'bg-red-100 text-red-800';
        if (item.claseABC === 'B') abcClass = 'bg-yellow-100 text-yellow-800';
        if (item.claseABC === 'C') abcClass = 'bg-blue-100 text-blue-800';

        let statusClass = 'bg-green-100 text-green-800';
        let statusText = 'En Stock';
        if (stockMinimo > 0 && item.stockActual <= stockMinimo) {
            statusClass = 'bg-red-100 text-red-800';
            statusText = 'Stock Bajo';
        }

        const row = document.createElement('tr');
        row.className = 'hover:bg-gray-50';
        row.innerHTML = `
            <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm font-medium text-gray-900">${item.nombre}</div>
                <div class="text-sm text-gray-500">${item.categoria || 'Sin categoría'}</div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-center">
                <span class="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${abcClass}">${item.claseABC}</span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium text-center">${item.stockActual.toLocaleString('es-PE')}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-700 text-center">${stockMinimo.toLocaleString('es-PE')}</td>
            <td class="px-6 py-4 whitespace-nowrap text-center">
                <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${statusClass}">${statusText}</span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                <button data-id="${item.id}" class="text-blue-600 hover:text-blue-900 mr-3 edit-btn">Editar</button>
                <button data-id="${item.id}" class="text-red-600 hover:text-red-900 delete-btn">Eliminar</button>
            </td>
        `;
        inventoryList.appendChild(row);
    });

    // 5. Actualizar Resumen
    updateSummaryCards(inventory);
}

function updateSummaryCards(inventoryData) {
    let articulosTotales = inventoryData.length;
    let stockTotalUnidades = 0;
    let alertasDeStock = 0;

    inventoryData.forEach(item => {
        stockTotalUnidades += item.stockActual;
        const stockMinimo = item.stockMinimo || 0;
        if (stockMinimo > 0 && item.stockActual <= stockMinimo) {
            alertasDeStock++;
        }
    });

    if(totalSkusEl) totalSkusEl.textContent = articulosTotales;
    if(totalStockEl) totalStockEl.textContent = stockTotalUnidades.toLocaleString('es-PE');
    if(stockAlertsEl) stockAlertsEl.textContent = alertasDeStock;
}

function renderPagination(totalItems, totalPages) {
    if (!paginationInfo || !prevPageBtn || !nextPageBtn) return;

    if (totalItems === 0) {
        paginationInfo.textContent = 'Mostrando 0 de 0 productos';
        prevPageBtn.disabled = true;
        nextPageBtn.disabled = true;
        return;
    }
    const startItem = (currentPage - 1) * itemsPerPage + 1;
    const endItem = Math.min(currentPage * itemsPerPage, totalItems);
    paginationInfo.textContent = `Mostrando ${startItem} - ${endItem} de ${totalItems} productos`;
    prevPageBtn.disabled = currentPage === 1;
    nextPageBtn.disabled = currentPage === totalPages;
}

// --- Lógica de Historial ---
async function registrarCambio(producto, tipo, campo, valorAnterior, valorNuevo) {
    if (!currentUser) return;
    const entry = {
        producto: producto,
        tipo: tipo,
        campo: campo,
        valorAnterior: valorAnterior !== undefined ? String(valorAnterior) : 'N/A',
        valorNuevo: valorNuevo !== undefined ? String(valorNuevo) : 'N/A',
        user_id: currentUser.id,
    };
    await logChange(entry);
}

// --- Event Listeners (Formulario y Modales) ---
async function handleFormSubmit(e) {
    e.preventDefault();
    if (!currentUser) {
        alert("Error: Usuario no autenticado.");
        return;
    }

    formError.classList.add('hidden'); 
    saveBtn.disabled = true;
    saveBtn.textContent = "Guardando...";

    const itemData = {
        nombre: document.getElementById('nombre').value.trim(),
        categoria: document.getElementById('categoria').value.trim(),
        claseABC: document.getElementById('claseABC').value,
        stockActual: parseFloat(document.getElementById('stockActual').value) || 0,
        stockMinimo: parseFloat(document.getElementById('stockMinimo').value) || 0,
        user_id: currentUser.id
    };

    if (!itemData.nombre) {
        formErrorMessage.textContent = "El nombre del producto no puede estar vacío.";
        formError.classList.remove('hidden');
        saveBtn.disabled = false;
        saveBtn.textContent = "Guardar";
        return;
    }

    // Validación de Duplicados
    const { data: duplicates, error: duplicateError } = await checkDuplicate(itemData.nombre, currentEditingId);
    
    if (duplicateError) {
        formErrorMessage.textContent = "Error al validar duplicados: " + duplicateError.message;
        formError.classList.remove('hidden');
        saveBtn.disabled = false;
        saveBtn.textContent = "Guardar";
        return;
    }
    if (duplicates.length > 0) {
        formErrorMessage.textContent = `Ya existe un producto con el nombre "${itemData.nombre}". No se permiten duplicados.`;
        formError.classList.remove('hidden');
        saveBtn.disabled = false;
        saveBtn.textContent = "Guardar";
        return;
    }

    // Ejecutar Operación
    let dbError = null;

    if (currentEditingId) {
        // --- Actualizar (UPDATE) ---
        const { data: oldItem } = await getItemById(currentEditingId);
        const { user_id, ...updateData } = itemData; 
        
        const { error } = await updateItem(currentEditingId, updateData);
        dbError = error;

        if (!error && oldItem) {
            // Registrar historial
            if (oldItem.nombre !== updateData.nombre) { await registrarCambio(updateData.nombre, 'Edición', 'Nombre', oldItem.nombre, updateData.nombre); }
            if (oldItem.categoria !== updateData.categoria) { await registrarCambio(updateData.nombre, 'Edición', 'Categoría', oldItem.categoria, updateData.categoria); }
            if (oldItem.claseABC !== updateData.claseABC) { await registrarCambio(updateData.nombre, 'Edición', 'Clase ABC', oldItem.claseABC, updateData.claseABC); }
            if (oldItem.stockActual !== updateData.stockActual) { await registrarCambio(updateData.nombre, 'Edición', 'Stock Actual', oldItem.stockActual, updateData.stockActual); }
            if (oldItem.stockMinimo !== updateData.stockMinimo) { await registrarCambio(updateData.nombre, 'Edición', 'Stock Mínimo', oldItem.stockMinimo, updateData.stockMinimo); }
        }
    } else {
        // --- Crear (INSERT) ---
        const { error } = await createItem(itemData);
        dbError = error;
        if (!error) {
            await registrarCambio(itemData.nombre, 'Nuevo', 'N/A', '', '');
        }
    }
    
    saveBtn.disabled = false;
    saveBtn.textContent = "Guardar";

    if (dbError) {
        formErrorMessage.textContent = "Error al guardar: " + dbError.message;
        formError.classList.remove('hidden');
    } else {
        await loadInventory(); // Recargar la lista desde la BDD
        hideModal(modal);
    }
}

function handleTableClick(e) {
    const target = e.target;
    const id = target.dataset.id;
    if (!id) return;

    if (target.classList.contains('edit-btn')) {
        const item = inventory.find(item => item.id === id);
        if (item) {
            currentEditingId = id;
            document.getElementById('itemId').value = item.id; 
            document.getElementById('nombre').value = item.nombre;
            document.getElementById('categoria').value = item.categoria;
            document.getElementById('claseABC').value = item.claseABC;
            document.getElementById('stockActual').value = item.stockActual;
            document.getElementById('stockMinimo').value = item.stockMinimo || 0;
            
            modalTitle.textContent = 'Editar Producto';
            showModal(modal);
        }
    }

    if (target.classList.contains('delete-btn')) {
        currentDeletingId = id;
        showModal(deleteModal); // Reutiliza showModal para el modal de borrado
    }
}

async function handleDeleteConfirm() {
    if (currentDeletingId) {
        const itemToDelete = inventory.find(item => item.id === currentDeletingId);
        const nombreProducto = itemToDelete ? itemToDelete.nombre : 'Producto Desconocido';

        const { error } = await deleteItem(currentDeletingId);

        if (error) {
            alert("Error al eliminar el producto: " + error.message);
        } else {
            if (itemToDelete) {
                await registrarCambio(nombreProducto, 'Eliminación', 'N/A', '', '');
            }
            await loadInventory();
            hideModal(deleteModal);
        }
    }
}

async function handleLogout() {
    await signOut();
    // onAuthStateChange se encarga de redirigir
}

// --- Asignación de Event Listeners ---
function setupEventListeners() {
    // ---- MODIFICACIÓN ----
    // Agregamos comprobaciones 'if (elemento)' para evitar errores
    // si algún elemento no se encuentra en la página.

    if (openModalBtn) {
        openModalBtn.addEventListener('click', () => {
            currentEditingId = null;
            form.reset();
            document.getElementById('claseABC').value = 'C';
            document.getElementById('stockMinimo').value = ''; 
            modalTitle.textContent = 'Agregar Nuevo Producto';
            showModal(modal);
        });
    }
    if (closeModalBtn) closeModalBtn.addEventListener('click', () => hideModal(modal));
    if (modal) modal.querySelector('#modalBackdrop').addEventListener('click', () => hideModal(modal));
    if (cancelDeleteBtn) cancelDeleteBtn.addEventListener('click', () => hideModal(deleteModal));
    if (deleteModal) deleteModal.querySelector('.modal-backdrop').addEventListener('click', () => hideModal(deleteModal));

    if (form) form.addEventListener('submit', handleFormSubmit);
    if (inventoryList) inventoryList.addEventListener('click', handleTableClick);
    if (confirmDeleteBtn) confirmDeleteBtn.addEventListener('click', handleDeleteConfirm);

    // Búsqueda y Filtros
    if (searchInput) {
        searchInput.addEventListener('input', () => {
            currentPage = 1; 
            renderInventory();
        });
    }
    
    // ---- ESTA ES LA CORRECCIÓN CLAVE PARA FILTROS ----
    if (filterToggleBtn) {
        filterToggleBtn.addEventListener('click', () => {
            if (filterMenu) {
                filterMenu.classList.toggle('hidden');
            }
        });
    }
    if (applyFiltersBtn) {
        applyFiltersBtn.addEventListener('click', () => {
            currentPage = 1; 
            renderInventory();
            if (filterMenu) filterMenu.classList.add('hidden');
        });
    }
    if (resetFiltersBtn) {
        resetFiltersBtn.addEventListener('click', () => {
            if (filterCategoria) filterCategoria.value = 'all';
            if (filterClase) filterClase.value = 'all';
            if (filterEstado) filterEstado.value = 'all';
            currentPage = 1; 
            renderInventory();
        });
    }

    // Paginación
    if (prevPageBtn) {
        prevPageBtn.addEventListener('click', () => {
            if (currentPage > 1) {
                currentPage--;
                renderInventory();
            }
        });
    }
    if (nextPageBtn) {
        nextPageBtn.addEventListener('click', () => {
            const totalPages = Math.ceil(currentFilteredInventory.length / itemsPerPage);
            if (currentPage < totalPages) {
                currentPage++;
                renderInventory();
            }
        });
    }

    // Exportación
    if (exportPdfBtn) exportPdfBtn.addEventListener('click', () => exportToPDF(currentFilteredInventory));
    if (exportExcelBtn) exportExcelBtn.addEventListener('click', () => exportToExcel(currentFilteredInventory));
    
    // Logout y Menú
    setupMobileMenu();
    if (logoutButton) logoutButton.addEventListener('click', handleLogout);
    if (logoutButtonMobile) logoutButtonMobile.addEventListener('click', handleLogout);
}

// --- Flujo de Inicialización (CORREGIDO) ---
document.addEventListener('DOMContentLoaded', () => {
    
    // 1. Configurar todos los listeners de la UI de inmediato.
    //    Esto soluciona el problema de los filtros que no funcionan
    //    y el de la doble descarga (al no volver a llamarse).
    setupEventListeners();

    // 2. Poner el "guardia" de autenticación.
    onAuthStateChange((event, session) => {
        if ((event === 'INITIAL_SESSION' && !session) || event === 'SIGNED_OUT') {
            // Si no hay sesión, redirigir al login.
            window.location.href = 'index.html';
        } else if (session) {
            // Si hay sesión:
            // a. Guardar el usuario globalmente.
            currentUser = session.user;
            // b. Cargar los datos del inventario (que dependen del usuario).
            loadInventory();
        }
    });
});