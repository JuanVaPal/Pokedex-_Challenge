import { useState, useEffect } from 'react';
import { getPokemonTypes } from '../../services/Api';
import { getCache, setCache } from '../../utils/cacheManager';
import { TYPE_CONFIG } from '../../components/global/TypeBadge';

const CACHE_KEY = 'pokemon-types-grouped';

const ELEMENTAL_TYPES = ['fire', 'water', 'grass', 'electric', 'ice', 'dragon'];
const PHYSICAL_TYPES  = ['normal', 'fighting', 'flying', 'ground', 'rock', 'bug', 'poison', 'steel'];

/**
 * Hook para obtener, agrupar y almacenar en caché los tipos de Pokémon.
 * Utiliza IndexedDB a través de cacheManager (async).
 */
export default function usePokemonTypes() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading]       = useState(true);

  useEffect(() => {
    async function loadTypes() {
      try {
        const cached = await getCache(CACHE_KEY);
        if (cached) {
          setCategories(cached);
          setLoading(false);
          return;
        }

        const rawTypes = await getPokemonTypes();
        const filtered = rawTypes.filter(t => t.name !== 'shadow' && t.name !== 'unknown');

        const elementales = [];
        const fisicos     = [];
        const misticos    = [];

        filtered.forEach(type => {
          const typeName = type.name;
          const config   = TYPE_CONFIG[typeName] || { color: '#999', label: typeName };

          const typeObj = {
            id:    typeName,
            label: config.label,
            color: config.color,
          };

          if      (ELEMENTAL_TYPES.includes(typeName)) elementales.push(typeObj);
          else if (PHYSICAL_TYPES.includes(typeName))  fisicos.push(typeObj);
          else                                          misticos.push(typeObj);
        });

        const groupedCategories = [
          { title: 'Elementales',          types: elementales },
          { title: 'Físicos / Naturales',  types: fisicos     },
          { title: 'Místicos / Especiales', types: misticos   },
        ].filter(cat => cat.types.length > 0);

        await setCache(CACHE_KEY, groupedCategories);
        setCategories(groupedCategories);

      } catch (err) {
        console.error('Error al obtener o agrupar los tipos de Pokémon:', err);
      } finally {
        setLoading(false);
      }
    }

    loadTypes();
  }, []);

  return { categories, loading };
}
