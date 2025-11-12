/**
 * src/services/reportService.js
 * * Contiene lógica de negocio pura para generar datos de reportes.
 * No interactúa con Supabase, solo procesa datos.
 */

/**
 * Filtra el inventario para encontrar items que necesitan reposición.
 * @param {Array} inventory 
 * @returns {Array} - Lista de items para reposición con { item, cantidadAComprar }
 */
export function getReposicionReport(inventory) {
    const itemsToBuy = inventory
        .filter(item => {
            const min = item.stockMinimo || 0;
            return min > 0 && item.stockActual <= min;
        })
        .map(item => ({
            item,
            cantidadAComprar: (item.stockMinimo || 0) - item.stockActual
        }));
    
    // Ordenar por el más necesitado
    itemsToBuy.sort((a, b) => b.cantidadAComprar - a.cantidadAComprar);
    
    return itemsToBuy;
}

/**
 * Filtra el inventario para encontrar items en estado de "Atención".
 * @param {Array} inventory 
 * @returns {Array} - Lista de items en atención con { item, porcentajeRestante }
 */
export function getAtencionReport(inventory) {
    const warningThreshold = 1.5; // 150%

    const itemsInWarning = inventory
        .filter(item => {
            const min = item.stockMinimo || 0;
            const minThreshold = min + 1;
            const maxThreshold = min * warningThreshold;

            return min > 0 && 
                   item.stockActual >= minThreshold && 
                   item.stockActual <= maxThreshold;
        })
        .map(item => {
            const min = item.stockMinimo || 0;
            const actual = item.stockActual;
            let porcentajeRestanteNum = 0;
            if (min > 0) {
                 porcentajeRestanteNum = ((actual - min) / min) * 100;
            }
            return {
                item,
                porcentajeRestante: porcentajeRestanteNum.toFixed(2)
            };
        });

    // Ordenar por el más cercano al mínimo
    itemsInWarning.sort((a, b) => a.porcentajeRestante - b.porcentajeRestante);
    
    return itemsInWarning;
}