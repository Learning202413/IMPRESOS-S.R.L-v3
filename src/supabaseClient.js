/**
 * src/supabaseClient.js
 * * Este archivo es la ÚNICA fuente de verdad para la inicialización del cliente de Supabase.
 * Todos los demás archivos (servicios, app) importarán el cliente 'supabase' desde aquí.
 */
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm';

// Estas son las credenciales que usaste en tus archivos originales.
const SUPABASE_URL = 'https://ynabhnzkbywanwlejafg.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InluYWJobnprYnl3YW53bGVqYWZnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI2MTA3MjUsImV4cCI6MjA3ODE4NjcyNX0.H-EFIAbB4zhaS6GQuUtl9UjCERp3lvsCopNFxDBDjfw';

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    console.error('Error: SUPABASE_URL y SUPABASE_ANON_KEY no están configuradas en supabaseClient.js');
}

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);