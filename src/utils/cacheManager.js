/** Tiempo de vida de la caché: 24 horas en milisegundos */
const TTL_MS = 24 * 60 * 60 * 1000;

/**
 * Guarda un valor en localStorage con un timestamp para control de TTL.
 *
 * Maneja QuotaExceededError silenciosamente: si el almacenamiento está lleno
 * simplemente no guarda (la app seguirá funcionando con llamadas al API).
 *
 * @param {string} key   - Clave única de la entrada
 * @param {*}      value - Valor serializable a JSON
 */
export function setCache(key, value) {
  if (!key || typeof key !== 'string') return;

  const entry = {
    timestamp: Date.now(),
    data: value,
  };

  try {
    localStorage.setItem(key, JSON.stringify(entry));
  } catch (error) {
    if (error.name === 'QuotaExceededError') {
      console.warn(
        '[cacheManager] QuotaExceededError: localStorage lleno. ' +
          'La entrada no se almacenó en caché.',
        key
      );
    } else {
      console.error('[cacheManager] Error inesperado en setCache:', error);
    }
  }
}

/**
 * Recupera un valor de localStorage si existe y no ha expirado (TTL 24 h).
 *
 * - Si la entrada está corrupta (JSON inválido) la elimina y devuelve null.
 * - Si la entrada expiró la elimina y devuelve null.
 *
 * @param  {string} key - Clave de la entrada a recuperar
 * @returns {*|null}    - Los datos almacenados, o null si no son válidos
 */
export function getCache(key) {
  if (!key || typeof key !== 'string') return null;

  const raw = localStorage.getItem(key);
  if (raw === null) return null;

  let entry;
  try {
    entry = JSON.parse(raw);
  } catch {
    // Dato corrupto: limpiar y forzar re-fetch
    console.warn('[cacheManager] Dato corrupto eliminado para la clave:', key);
    localStorage.removeItem(key);
    return null;
  }

  // Validar estructura mínima esperada
  if (!entry || typeof entry.timestamp !== 'number' || !('data' in entry)) {
    console.warn('[cacheManager] Estructura inválida eliminada para la clave:', key);
    localStorage.removeItem(key);
    return null;
  }

  // Validar TTL
  const age = Date.now() - entry.timestamp;
  if (age > TTL_MS) {
    localStorage.removeItem(key);
    return null;
  }

  return entry.data;
}

/**
 * Elimina manualmente una entrada de la caché.
 * @param {string} key
 */
export function removeCache(key) {
  if (!key || typeof key !== 'string') return;
  try {
    localStorage.removeItem(key);
  } catch (error) {
    console.error('[cacheManager] Error en removeCache:', error);
  }
}
