/**
 * src/services/inventoryService.js
 * * Maneja todas las operaciones CRUD para la tabla 'inventario'.
 */
import { supabase } from '../supabaseClient.js';

/**
 * Obtiene todos los artículos del inventario para el usuario actual.
 * @returns {Promise<{data, error}>}
 */
export async function getInventory() {
    const { data, error } = await supabase
        .from('inventario')
        .select('*')
        .order('created_at', { ascending: false });
    
    return { data: data || [], error };
}

/**
 * Obtiene solo los datos necesarios para el resumen del dashboard.
 * @returns {Promise<{data, error}>}
 */
export async function getInventorySummary() {
    const { data, error } = await supabase
        .from('inventario')
        .select('stockActual, stockMinimo');
        
    return { data: data || [], error };
}

/**
 * Obtiene un solo item por su ID.
 * @param {string} id 
 * @returns {Promise<{data, error}>}
 */
export async function getItemById(id) {
    const { data, error } = await supabase
        .from('inventario')
        .select('*')
        .eq('id', id)
        .single();
    return { data, error };
}

/**
 * Crea un nuevo artículo en el inventario.
 * @param {object} itemData - Datos del artículo (debe incluir user_id)
 * @returns {Promise<{data, error}>}
 */
export async function createItem(itemData) {
    const { error } = await supabase
        .from('inventario')
        .insert(itemData);
    return { error };
}

/**
 * Actualiza un artículo existente.
 * @param {string} id 
 * @param {object} itemData - Nuevos datos del artículo
 * @returns {Promise<{error}>}
 */
export async function updateItem(id, itemData) {
    // RLS se asegurará de que solo el propietario pueda actualizar
    const { error } = await supabase
        .from('inventario')
        .update(itemData)
        .eq('id', id);
    return { error };
}

/**
 * Elimina un artículo del inventario.
 * @param {string} id 
 * @returns {Promise<{error}>}
 */
export async function deleteItem(id) {
    // RLS se asegurará de que solo el propietario pueda borrar
    const { error } = await supabase
        .from('inventario')
        .delete()
        .eq('id', id);
    return { error };
}

/**
 * Verifica si ya existe un producto con el mismo nombre.
 * @param {string} nombre 
 * @param {string | null} currentId - ID del item actual (para excluirlo en modo edición)
 * @returns {Promise<{data, error}>}
 */
export async function checkDuplicate(nombre, currentId = null) {
    let query = supabase
        .from('inventario')
        .select('id')
        .eq('nombre', nombre.trim());
    
    if (currentId) {
        query = query.neq('id', currentId);
    }
    
    const { data, error } = await query;
    return { data: data || [], error };
}