const BASE_URL = 'https://pokeapi.co/api/v2';

/**
 * Obtiene una lista paginada de Pokémon (solo nombre y URL).
 * @param {number} limit  
 * @param {number} offset 
 * @returns {Promise<{ count: number, results: Array<{ name: string, url: string }> }>}
 */
export async function getPokemonList(limit = 20, offset = 0) {
  try {
    const response = await fetch(
      `${BASE_URL}/pokemon?limit=${limit}&offset=${offset}`
    );

    if (!response.ok) {
      throw new Error(`Error obteniendo la lista de Pokémon: ${response.status} ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error('[getPokemonList] Error:', error);
    throw error;
  }
}

/**
 * Obtiene los detalles completos de un solo Pokémon dada su URL.
 * @param {string} url 
 * @returns {Promise<Object>} 
 */
export async function getPokemonDetails(url) {
  try {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Error obteniendo detalles del Pokémon: ${response.status} ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error('[getPokemonDetails] Error:', error);
    throw error;
  }
}

/**
 * Obtiene los datos de especie de un Pokémon.
 * @param {string} url 
 * @returns {Promise<Object>}
 */
export async function getPokemonSpecies(url) {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Error obteniendo la especie: ${response.status} ${response.statusText}`);
    }
    return await response.json();
  } catch (error) {
    console.error('[getPokemonSpecies] Error:', error);
    throw error;
  }
}

/**
 * Obtiene la cadena de evolución completa dada su URL.
 * @param {string} url 
 * @returns {Promise<Object>}
 */
export async function getEvolutionChain(url) {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Error obteniendo la cadena de evolución: ${response.status} ${response.statusText}`);
    }
    return await response.json();
  } catch (error) {
    console.error('[getEvolutionChain] Error:', error);
    throw error;
  }
}

/**
 * Obtiene la lista completa de Pokémon (solo nombres y URLs) para búsqueda local.
 * Límite alto para traerlos todos en un solo request.
 */
export async function getAllPokemonNames() {
  try {
    const response = await fetch(`${BASE_URL}/pokemon?limit=10000`);
    if (!response.ok) {
      throw new Error(`Error en API: ${response.status}`);
    }
    const data = await response.json();
    return data.results;
  } catch (error) {
    console.error('Error al obtener todos los nombres de los Pokémon:', error);
    throw error;
  }
}

/**
 * Obtiene todos los Pokémon de un tipo específico.
 * @param {string} typeName
 */
export async function getPokemonByType(typeName) {
  try {
    const response = await fetch(`${BASE_URL}/type/${typeName}`);
    if (!response.ok) {
      throw new Error(`Error en API: ${response.status}`);
    }
    const data = await response.json();

    return data.pokemon.map(p => p.pokemon);
  } catch (error) {
    console.error(`Error al obtener Pokémon del tipo ${typeName}:`, error);
    throw error;
  }
}
/**
 * Lista completa de tipos de Pokémon.
 */
export async function getPokemonTypes() {
  try {
    const response = await fetch(`${BASE_URL}/type?limit=100`);
    if (!response.ok) {
      throw new Error(`Error en API al obtener tipos: ${response.status}`);
    }
    const data = await response.json();
    return data.results;
  } catch (error) {
    console.error('Error al obtener los tipos de Pokémon:', error);
    throw error;
  }
}
