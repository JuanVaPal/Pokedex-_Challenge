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
    if (error.name === 'QuotaExceededError' || (error.message && error.message.includes('quota'))) {
      console.warn('[cacheManager] QuotaExceededError: localStorage lleno. Intentando limpiar entradas antiguas...');
      clearOldestCacheEntries();
      
      try {
        localStorage.setItem(key, JSON.stringify(entry));
      } catch (e) {
        console.warn('[cacheManager] Aún no hay espacio en localStorage después de limpiar:', key);
      }
    } else {
      console.error('[cacheManager] Error inesperado en setCache:', error);
    }
  }
}

function clearOldestCacheEntries() {
  try {
    const entries = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      // No borrar el tema
      if (k === 'pokedex-theme') continue;
      
      const raw = localStorage.getItem(k);
      try {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed.timestamp === 'number') {
          entries.push({ key: k, timestamp: parsed.timestamp });
        }
      } catch (e) {
        // Ignorar JSON inválido pero podría eliminarse
        entries.push({ key: k, timestamp: 0 }); // timestamp 0 para que se borre primero
      }
    }
    
    // Ordenar por más antiguo (timestamp menor)
    entries.sort((a, b) => a.timestamp - b.timestamp);
    
    // Eliminar la mitad más antigua
    const half = Math.max(1, Math.floor(entries.length / 2));
    for (let i = 0; i < half; i++) {
      localStorage.removeItem(entries[i].key);
    }
  } catch (err) {
    console.error('[cacheManager] Error al limpiar caché antigua:', err);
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
    
    console.warn('[cacheManager] Dato corrupto eliminado para la clave:', key);
    localStorage.removeItem(key);
    return null;
  }

  if (!entry || typeof entry.timestamp !== 'number' || !('data' in entry)) {
    console.warn('[cacheManager] Estructura inválida eliminada para la clave:', key);
    localStorage.removeItem(key);
    return null;
  }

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
