import { useState, useEffect, useCallback } from 'react';
import { getPokemonList, getPokemonDetails, getAllPokemonNames, getPokemonByType } from '../services/Api';
import { getCache, setCache } from '../utils/cacheManager';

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

  // Reiniciar a la primera página si cambian los filtros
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
        // --- MODO BÚSQUEDA Y FILTROS (Global) ---
        let baseList = [];
        
        if (typeFilters.length > 0) {
          // Obtener por cada tipo activo
          const typePromises = typeFilters.map(t => {
            const key = `pokemon_type_${t.id}`;
            let cached = getCache(key);
            if (cached) return Promise.resolve(cached);
            return getPokemonByType(t.id).then(res => {
              setCache(key, res);
              return res;
            });
          });
          
          const typeResults = await Promise.all(typePromises); // Array de arrays
          
          // Unión de resultados (si tiene CUALQUIERA de los tipos seleccionados)
          const uniqueNames = new Set();
          baseList = [];
          typeResults.forEach(arr => {
            arr.forEach(p => {
              if (!uniqueNames.has(p.name)) {
                uniqueNames.add(p.name);
                baseList.push(p);
              }
            });
          });
        } else {
          // Sin filtro de tipo, buscar en TODOS los nombres
          const key = `pokemon_all`;
          let cached = getCache(key);
          if (!cached) {
            cached = await getAllPokemonNames();
            setCache(key, cached);
          }
          baseList = cached;
        }

        // Aplicar texto de búsqueda (contiene substring)
        if (searchQuery.trim() !== '') {
          const lowerQ = searchQuery.toLowerCase();
          baseList = baseList.filter(p => p.name.includes(lowerQ));
        }

        finalTotal = baseList.length;
        // Paginación local sobre el array final filtrado
        resultsToFetch = baseList.slice(offset, offset + LIMIT);

      } else {
        // --- MODO PAGINACIÓN NORMAL (Más rápido para el Home) ---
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

      // --- 2. Detalles individuales (con caché por nombre) ---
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

  // Se ejecuta cada vez que cambia el offset, o los filtros
  useEffect(() => {
    fetchPage();
  }, [fetchPage]);

  // Funciones de Paginación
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
