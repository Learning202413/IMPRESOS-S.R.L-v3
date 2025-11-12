/**
 * src/utils/exporter.js
 * * Lógica para exportar datos a PDF y Excel.
 * Asume que las librerías (jsPDF, autoTable, XLSX) están cargadas globalmente.
 */

function getFormattedDateTime() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    return `${year}-${month}-${day}_${hours}-${minutes}-${seconds}`;
}

/**
 * Exporta los datos filtrados a PDF.
 * @param {Array} filteredData - El array de inventario (currentFilteredInventory)
 */
export function exportToPDF(filteredData) {
    // Asume que window.jspdf y window.jspdf.autoTable están disponibles
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    doc.text("Reporte de Inventario - Impresos S.R.L.", 20, 10);

    const tableHead = [["Producto", "Categoría", "Clase ABC", "Stock Actual", "Stock Mínimo", "Estado"]];
    
    const tableBody = filteredData.map(item => {
        const stockMinimo = item.stockMinimo || 0;
        const estado = (stockMinimo > 0 && item.stockActual <= stockMinimo) ? 'Stock Bajo' : 'En Stock';
        return [
            item.nombre,
            item.categoria || 'Sin categoría',
            item.claseABC,
            item.stockActual,
            stockMinimo,
            estado
        ];
    });

    doc.autoTable({
        head: tableHead,
        body: tableBody,
        startY: 20,
    });

    const fileName = `Inventario_${getFormattedDateTime()}.pdf`;
    doc.save(fileName);
}

/**
 * Exporta los datos filtrados a Excel.
 * @param {Array} filteredData - El array de inventario (currentFilteredInventory)
 */
export function exportToExcel(filteredData) {
    // Asume que window.XLSX está disponible
    const dataToExport = filteredData.map(item => {
        const stockMinimo = item.stockMinimo || 0;
        const estado = (stockMinimo > 0 && item.stockActual <= stockMinimo) ? 'Stock Bajo' : 'En Stock';
        return {
            'Producto (SKU)': item.nombre,
            'Categoría': item.categoria || 'Sin categoría',
            'Clase ABC': item.claseABC,
            'Stock Actual': item.stockActual,
            'Stock Mínimo': stockMinimo,
            'Estado': estado
        };
    });

    const ws = XLSX.utils.json_to_sheet(dataToExport);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Inventario");

    const fileName = `Inventario_${getFormattedDateTime()}.xlsx`;
    XLSX.writeFile(wb, fileName);
}