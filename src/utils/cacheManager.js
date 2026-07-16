/**
 * cacheManager — Capa de caché basada en IndexedDB con TTL de 24 horas.
 *
 * Ventajas sobre localStorage:
 *  - Sin límite práctico de almacenamiento (decenas de MB disponibles).
 *  - API asíncrona: no bloquea el hilo principal durante escritura/lectura.
 *  - Sin QuotaExceededError en uso normal.
 *
 * Todas las funciones son asíncronas y devuelven Promises.
 */

const DB_NAME    = 'pokedex-cache';
const STORE_NAME = 'cache';
const DB_VERSION = 1;
const TTL_MS     = 24 * 60 * 60 * 1000; // 24 horas

/** @type {Promise<IDBDatabase> | null} */
let _dbPromise = null;

/**
 * Abre (o reutiliza) la conexión a la base de datos IndexedDB.
 * @returns {Promise<IDBDatabase>}
 */
function openDB() {
  if (_dbPromise) return _dbPromise;

  _dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('[cacheManager] IndexedDB no está disponible en este entorno.'));
      return;
    }

    const req = indexedDB.open(DB_NAME, DB_VERSION);

    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'key' });
      }
    };

    req.onsuccess = (e) => resolve(e.target.result);

    req.onerror = (e) => {
      _dbPromise = null; // Permite reintentar en la próxima llamada
      reject(e.target.error);
    };
  });

  return _dbPromise;
}

/**
 * Guarda un valor en IndexedDB con timestamp para control de TTL.
 *
 * @param {string} key   - Clave única de la entrada
 * @param {*}      value - Valor serializable (objeto, array, primitivo)
 * @returns {Promise<void>}
 */
export async function setCache(key, value) {
  if (!key || typeof key !== 'string') return;

  try {
    const db = await openDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put({ key, timestamp: Date.now(), data: value });
      tx.oncomplete = resolve;
      tx.onerror   = () => reject(tx.error);
      tx.onabort   = () => reject(tx.error);
    });
  } catch (err) {
    console.warn('[cacheManager] Error en setCache:', key, err);
  }
}

/**
 * Recupera un valor de IndexedDB si existe y no ha expirado (TTL 24 h).
 *
 * - Si la entrada expiró la elimina de forma asíncrona y devuelve null.
 * - Si hay un error de lectura devuelve null silenciosamente.
 *
 * @param  {string} key - Clave de la entrada a recuperar
 * @returns {Promise<*|null>}
 */
export async function getCache(key) {
  if (!key || typeof key !== 'string') return null;

  try {
    const db = await openDB();
    const entry = await new Promise((resolve, reject) => {
      const tx  = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(key);
      req.onsuccess = () => resolve(req.result ?? null);
      req.onerror   = () => reject(req.error);
    });

    if (!entry) return null;

    if (Date.now() - entry.timestamp > TTL_MS) {
      removeCache(key); // limpieza asíncrona, sin await
      return null;
    }

    return entry.data;
  } catch (err) {
    console.warn('[cacheManager] Error en getCache:', key, err);
    return null;
  }
}

/**
 * Elimina manualmente una entrada de la caché.
 * @param {string} key
 * @returns {Promise<void>}
 */
export async function removeCache(key) {
  if (!key || typeof key !== 'string') return;

  try {
    const db = await openDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(key);
      tx.oncomplete = resolve;
      tx.onerror   = () => reject(tx.error);
    });
  } catch (err) {
    console.warn('[cacheManager] Error en removeCache:', key, err);
  }
}
