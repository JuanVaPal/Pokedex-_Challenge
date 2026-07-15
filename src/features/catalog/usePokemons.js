import { useState, useEffect, useCallback } from 'react';
import { getPokemonList, getPokemonDetails, getAllPokemonNames, getPokemonByType } from '../../services/Api';
import { getCache, setCache } from '../../utils/cacheManager';

const LIMIT = 24;

/**
 * Custom hook que gestiona la lista de Pokémon, paginación, y búsqueda/filtrado global.
 */
function usePokemons({ searchQuery = '', typeFilters = [] } = {}) {
  const [pokemonList, setPokemonList] = useState([]);
  const [loading, setLoading]         = useState(true);
  const [error, setError]             = useState(null);
  const [offset, setOffset]           = useState(0);
  const [totalCount, setTotalCount]   = useState(0);

  useEffect(() => {
    setOffset(0);
  }, [searchQuery, typeFilters]);

  const fetchPage = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      let resultsToFetch = [];
      let finalTotal = 0;

      const isSearching = searchQuery.trim() !== '' || typeFilters.length > 0;

      if (isSearching) {
        let baseList = [];
        
        if (typeFilters.length > 0) {
          const typePromises = typeFilters.map(t => {
            const key = `pokemon_type_${t.id}`;
            let cached = getCache(key);
            if (cached) return Promise.resolve(cached);
            return getPokemonByType(t.id).then(res => {
              setCache(key, res);
              return res;
            });
          });
          
          const typeResults = await Promise.all(typePromises);
          
          baseList = typeResults[0] || [];
          
          for (let i = 1; i < typeResults.length; i++) {
            const currentTypeSet = new Set(typeResults[i].map(p => p.name));
            baseList = baseList.filter(p => currentTypeSet.has(p.name));
          }
        } else {
          const key = `pokemon_all`;
          let cached = getCache(key);
          if (!cached) {
            cached = await getAllPokemonNames();
            setCache(key, cached);
          }
          baseList = cached;
        }

        if (searchQuery.trim() !== '') {
          const lowerQ = searchQuery.toLowerCase();
          baseList = baseList.filter(p => p.name.includes(lowerQ));
        }

        finalTotal = baseList.length;
        resultsToFetch = baseList.slice(offset, offset + LIMIT);

      } else {
        const listCacheKey = `pokemon_list_${LIMIT}_${offset}`;
        let listData = getCache(listCacheKey);

        if (!listData) {
          listData = await getPokemonList(LIMIT, offset);
          setCache(listCacheKey, listData);
        }

        finalTotal = listData.count ?? 0;
        resultsToFetch = listData.results;
      }

      setTotalCount(finalTotal);

      const detailPromises = resultsToFetch.map(({ name, url }) => {
        const detailCacheKey = `pokemon_detail_${name}`;
        const cached = getCache(detailCacheKey);

        if (cached) return Promise.resolve(cached);

        return getPokemonDetails(url).then((detail) => {
          setCache(detailCacheKey, detail);
          return detail;
        });
      });

      const details = await Promise.all(detailPromises);
      setPokemonList(details);

    } catch (err) {
      setError(err?.message ?? 'Error desconocido al cargar los Pokémon.');
      setPokemonList([]);
    } finally {
      setLoading(false);
    }
  }, [offset, searchQuery, typeFilters]);

  useEffect(() => {
    fetchPage();
  }, [fetchPage]);

  const currentPage = Math.floor(offset / LIMIT) + 1;
  const totalPages  = Math.ceil(totalCount / LIMIT);

  const nextPage = () => {
    if (offset + LIMIT < totalCount) {
      setOffset((prev) => prev + LIMIT);
    }
  };

  const prevPage = () => {
    if (offset - LIMIT >= 0) {
      setOffset((prev) => prev - LIMIT);
    }
  };

  return {
    pokemonList,
    loading,
    error,
    currentPage,
    totalPages,
    nextPage,
    prevPage,
  };
}

export default usePokemons;
