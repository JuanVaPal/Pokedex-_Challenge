const BASE_URL = 'https://pokeapi.co/api/v2';

/**
 * Fetches a paginated list of Pokémon (name + url only).
 * @param {number} limit  - Number of results to fetch (default 20)
 * @param {number} offset - Pagination offset (default 0)
 * @returns {Promise<{ count: number, results: Array<{ name: string, url: string }> }>}
 */
export async function getPokemonList(limit = 20, offset = 0) {
  try {
    const response = await fetch(
      `${BASE_URL}/pokemon?limit=${limit}&offset=${offset}`
    );

    if (!response.ok) {
      throw new Error(`Error fetching Pokémon list: ${response.status} ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error('[getPokemonList]', error);
    throw error;
  }
}

/**
 * Fetches the full details of a single Pokémon given its endpoint URL.
 * @param {string} url - The full URL to the Pokémon detail resource
 * @returns {Promise<Object>} Parsed Pokémon detail object
 */
export async function getPokemonDetails(url) {
  try {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Error fetching Pokémon details: ${response.status} ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error('[getPokemonDetails]', error);
    throw error;
  }
}

/**
 * Fetches species data for a Pokémon (lore, breeding, evolution chain URL).
 * @param {string} url - Full URL to the pokemon-species resource
 * @returns {Promise<Object>}
 */
export async function getPokemonSpecies(url) {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Error fetching species: ${response.status} ${response.statusText}`);
    }
    return await response.json();
  } catch (error) {
    console.error('[getPokemonSpecies]', error);
    throw error;
  }
}

/**
 * Fetches the full evolution chain given its URL.
 * @param {string} url - Full URL to the evolution-chain resource
 * @returns {Promise<Object>}
 */
export async function getEvolutionChain(url) {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Error fetching evolution chain: ${response.status} ${response.statusText}`);
    }
    return await response.json();
  } catch (error) {
    console.error('[getEvolutionChain]', error);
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
    console.error('Error fetching all pokemon names:', error);
    throw error;
  }
}

/**
 * Obtiene todos los Pokémon de un tipo específico.
 * @param {string} typeName - Nombre del tipo (ej. "fire")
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
    console.error(`Error fetching pokemon by type ${typeName}:`, error);
    throw error;
  }
}
/**
 * Obtiene la lista completa de tipos de Pokémon.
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
    console.error('Error fetching pokemon types:', error);
    throw error;
  }
}
