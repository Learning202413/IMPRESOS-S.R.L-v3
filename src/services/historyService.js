/**
 * src/services/historyService.js
 * * Maneja la lectura y escritura de la tabla 'historial'.
 */
import { supabase } from '../supabaseClient.js';

/**
 * Obtiene el historial de cambios del usuario actual.
 * @returns {Promise<{data, error}>}
 */
export async function getHistory() {
    const { data, error } = await supabase
        .from('historial')
        .select('*')
        .order('created_at', { ascending: false });
        
    return { data: data || [], error };
}

/**
 * Registra una nueva entrada en el historial.
 * @param {object} entryData - Datos del cambio (debe incluir user_id)
 * @returns {Promise<{error}>}
 */
export async function logChange(entryData) {
    const { error } = await supabase
        .from('historial')
        .insert(entryData);
    
    if (error) {
        console.error("No se pudo guardar el historial de cambios:", error.message);
    }
    return { error };
}