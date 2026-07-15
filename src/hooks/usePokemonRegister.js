import { useState, useEffect } from 'react';
import { getPokemonSpecies, getEvolutionChain, getPokemonDetails } from '../services/Api';
import { getCache, setCache } from '../utils/cacheManager';

/**
 * Parsea el árbol recursivo de evolución de PokéAPI en un array plano de pasos.
 * Cada paso contiene el nombre de la especie, las condiciones de evolución
 * y la URL para obtener el sprite.
 *
 * @param {Object} chain - El objeto `chain` de la respuesta de /evolution-chain
 * @returns {Array<{
 *   name: string,
 *   speciesUrl: string,
 *   evolutionDetails: Object[],
 *   sprite: string | null,
 * }>}
 */
function parseEvolutionChain(chain) {
  const steps = [];

  function traverse(node) {
    if (!node) return;
    steps.push({
      name: node.species.name,
      speciesUrl: node.species.url,
      evolutionDetails: node.evolution_details ?? [],
      sprite: null, // se llenará luego con getPokemonDetails
    });
    node.evolves_to.forEach(traverse);
  }

  traverse(chain);
  return steps;
}

/**
 * Custom hook que carga los datos completos para la pantalla PokemonRegister.
 * Estrategia cache-first en todas las llamadas secundarias.
 *
 * @param {Object} pokemon - Objeto base del Pokémon (ya cargado desde el grid)
 * @returns {{
 *   species: Object | null,
 *   evolutionSteps: Array,
 *   loading: boolean,
 *   error: string | null,
 * }}
 */
function usePokemonRegister(pokemon) {
  const [species, setSpecies]             = useState(null);
  const [evolutionSteps, setEvolutionSteps] = useState([]);
  const [loading, setLoading]             = useState(true);
  const [error, setError]                 = useState(null);

  useEffect(() => {
    if (!pokemon?.id) return;

    let cancelled = false;

    async function fetchRegisterData() {
      setLoading(true);
      setError(null);

      try {
        // ── 1. Species ────────────────────────────────────────────────────
        const speciesCacheKey = `pokemon_species_${pokemon.id}`;
        let speciesData = getCache(speciesCacheKey);

        if (!speciesData) {
          // La URL de species viene del objeto base del pokémon
          const speciesUrl = pokemon.species?.url;
          if (!speciesUrl) throw new Error('URL de especie no disponible.');
          speciesData = await getPokemonSpecies(speciesUrl);
          setCache(speciesCacheKey, speciesData);
        }

        if (cancelled) return;
        setSpecies(speciesData);

        // ── 2. Evolution Chain ────────────────────────────────────────────
        const evolutionUrl = speciesData.evolution_chain?.url;
        if (!evolutionUrl) throw new Error('URL de cadena evolutiva no disponible.');

        const evoChainCacheKey = `evo_chain_${speciesData.evolution_chain.url.split('/').filter(Boolean).pop()}`;
        let evoChainData = getCache(evoChainCacheKey);

        if (!evoChainData) {
          evoChainData = await getEvolutionChain(evolutionUrl);
          setCache(evoChainCacheKey, evoChainData);
        }

        if (cancelled) return;

        // ── 3. Parsear árbol + cargar sprites de cada evolución ───────────
        const steps = parseEvolutionChain(evoChainData.chain);

        const stepsWithSprites = await Promise.all(
          steps.map(async (step) => {
            const detailCacheKey = `pokemon_detail_${step.name}`;
            let detail = getCache(detailCacheKey);

            if (!detail) {
              // Construimos la URL del detalle desde la URL de species
              // species URL: .../pokemon-species/1/ → detail URL: .../pokemon/1/
              const pokemonId = step.speciesUrl.split('/').filter(Boolean).pop();
              const detailUrl = `https://pokeapi.co/api/v2/pokemon/${pokemonId}/`;
              detail = await getPokemonDetails(detailUrl);
              setCache(detailCacheKey, detail);
            }

            const sprite =
              detail?.sprites?.other?.['official-artwork']?.front_default ??
              detail?.sprites?.front_default ??
              null;

            return { ...step, sprite, detail };
          })
        );

        if (cancelled) return;
        setEvolutionSteps(stepsWithSprites);

      } catch (err) {
        if (!cancelled) {
          setError(err?.message ?? 'Error al cargar los detalles del Pokémon.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchRegisterData();

    // Cleanup: evita actualizaciones de estado en componente desmontado
    return () => { cancelled = true; };
  }, [pokemon?.id]);

  return { species, evolutionSteps, loading, error };
}

export default usePokemonRegister;
