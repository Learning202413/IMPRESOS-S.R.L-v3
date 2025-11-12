/**
 * src/services/authService.js
 * * Maneja todas las interacciones con supabase.auth.
 * No contiene lógica de DOM, solo promesas y datos.
 */
import { supabase } from '../supabaseClient.js';

/**
 * Inicia sesión de un usuario.
 * @param {string} email 
 * @param {string} password 
 * @returns {Promise<{data, error}>}
 */
export async function signIn(email, password) {
    return await supabase.auth.signInWithPassword({
        email: email,
        password: password,
    });
}

/**
 * Cierra la sesión activa.
 * @returns {Promise<{error}>}
 */
export async function signOut() {
    return await supabase.auth.signOut();
}

/**
 * Obtiene la sesión actual.
 * @returns {Promise<{data: {session}, error}>}
 */
export async function getSession() {
    return await supabase.auth.getSession();
}

/**
 * Obtiene el usuario actual.
 * @returns {Promise<{data: {user}, error}>}
 */
export async function getUser() {
    return await supabase.auth.getUser();
}

/**
 * Observador de cambios de estado de autenticación.
 * @param {function} callback 
 * @returns {any}
 */
export function onAuthStateChange(callback) {
    return supabase.auth.onAuthStateChange(callback);
}