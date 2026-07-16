import { useState, useEffect, useCallback } from 'react';
import { getPokemonList, getPokemonDetails, getAllPokemonNames, getPokemonByType } from '../../services/Api';
import { getCache, setCache } from '../../utils/cacheManager';

const LIMIT    = 24;
const BASE_URL = 'https://pokeapi.co/api/v2';

/**
 * Pre-carga silenciosa de la siguiente página (fire-and-forget).
 * No actualiza ningún estado — solo llena la caché de IndexedDB.
 *
 * @param {number} nextOffset
 * @param {number} total
 */
async function prefetchPage(nextOffset, total) {
  if (nextOffset >= total) return;

  const listKey = `pokemon_list_${LIMIT}_${nextOffset}`;
  try {
    let listData = await getCache(listKey);
    if (!listData) {
      listData = await getPokemonList(LIMIT, nextOffset);
      await setCache(listKey, listData);
    }
    // Pre-cargar detalles individuales
    const pending = listData.results.map(async ({ name, url }) => {
      const detailKey = `pokemon_detail_${name}`;
      const cached = await getCache(detailKey);
      if (!cached) {
        try {
          const detail = await getPokemonDetails(url);
          await setCache(detailKey, detail);
        } catch (_) { /* silencioso */ }
      }
    });
    await Promise.allSettled(pending);
  } catch (_) { /* prefetch es best-effort, ignorar errores */ }
}

/**
 * Custom hook que gestiona la lista de Pokémon con filosofía cursor-based,
 * paginación, prefetch de la siguiente página, y búsqueda/filtrado global.
 *
 * Filosofía cursor-based:
 *  - El estado central es `pageNumber` (el cursor).
 *  - Las URLs next/previous de la API se almacenan como metadata informativa.
 *  - Para saltar a cualquier página se construye la URL con offset derivado.
 */
function usePokemons({ searchQuery = '', typeFilters = [] } = {}) {
  const [pokemonList, setPokemonList]   = useState([]);
  const [loading, setLoading]           = useState(true);
  const [error, setError]               = useState(null);
  const [pageNumber, setPageNumber]     = useState(1);
  const [totalCount, setTotalCount]     = useState(0);

  // Resetear a página 1 cuando cambian los filtros o la búsqueda
  useEffect(() => {
    setPageNumber(1);
  }, [searchQuery, typeFilters]);

  const fetchPage = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const offset       = (pageNumber - 1) * LIMIT;
      let resultsToFetch = [];
      let finalTotal     = 0;

      const isSearching = searchQuery.trim() !== '' || typeFilters.length > 0;

      if (isSearching) {
        let baseList = [];

        if (typeFilters.length > 0) {
          const typePromises = typeFilters.map(async (t) => {
            const key    = `pokemon_type_${t.id}`;
            const cached = await getCache(key);
            if (cached) return cached;
            const res = await getPokemonByType(t.id);
            await setCache(key, res);
            return res;
          });

          const typeResults = await Promise.all(typePromises);
          baseList = typeResults[0] || [];

          for (let i = 1; i < typeResults.length; i++) {
            const currentTypeSet = new Set(typeResults[i].map(p => p.name));
            baseList = baseList.filter(p => currentTypeSet.has(p.name));
          }
        } else {
          const key    = `pokemon_all`;
          let   cached = await getCache(key);
          if (!cached) {
            cached = await getAllPokemonNames();
            await setCache(key, cached);
          }
          baseList = cached;
        }

        if (searchQuery.trim() !== '') {
          const lowerQ = searchQuery.toLowerCase();
          baseList = baseList.filter(p => p.name.includes(lowerQ));
        }

        finalTotal     = baseList.length;
        resultsToFetch = baseList.slice(offset, offset + LIMIT);

      } else {
        // — Modo exploración: cursor-based con offset derivado de pageNumber —
        const listCacheKey = `pokemon_list_${LIMIT}_${offset}`;
        let   listData     = await getCache(listCacheKey);

        if (!listData) {
          listData = await getPokemonList(LIMIT, offset);
          await setCache(listCacheKey, listData);
        }

        finalTotal     = listData.count ?? 0;
        resultsToFetch = listData.results;

        // Prefetch silencioso de la siguiente página
        const nextOffset = pageNumber * LIMIT;
        prefetchPage(nextOffset, finalTotal);
      }

      setTotalCount(finalTotal);

      // Cargar detalles con caché primero
      const detailPromises = resultsToFetch.map(async ({ name, url }) => {
        const detailCacheKey = `pokemon_detail_${name}`;
        const cached         = await getCache(detailCacheKey);
        if (cached) return cached;
        const detail = await getPokemonDetails(url);
        await setCache(detailCacheKey, detail);
        return detail;
      });

      const details = await Promise.all(detailPromises);
      setPokemonList(details);

    } catch (err) {
      setError(err?.message ?? 'Error desconocido al cargar los Pokémon.');
      setPokemonList([]);
    } finally {
      setLoading(false);
    }
  }, [pageNumber, searchQuery, typeFilters]);

  useEffect(() => {
    fetchPage();
  }, [fetchPage]);

  const currentPage = pageNumber;
  const totalPages  = Math.ceil(totalCount / LIMIT);

  /** Avanza una página */
  const nextPage = () => {
    if (pageNumber < totalPages) setPageNumber(prev => prev + 1);
  };

  /** Retrocede una página */
  const prevPage = () => {
    if (pageNumber > 1) setPageNumber(prev => prev - 1);
  };

  /**
   * Salta directamente a una página arbitraria.
   * @param {number} page
   */
  const goToPage = (page) => {
    const target = Math.max(1, Math.min(page, totalPages));
    if (target !== pageNumber) setPageNumber(target);
  };

  return {
    pokemonList,
    loading,
    error,
    currentPage,
    totalPages,
    nextPage,
    prevPage,
    goToPage,
  };
}

export default usePokemons;
