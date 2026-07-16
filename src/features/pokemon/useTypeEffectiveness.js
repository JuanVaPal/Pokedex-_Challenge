import { useState, useEffect } from 'react';
import { getCache, setCache } from '../../utils/cacheManager';

const TYPE_NAMES = [
  'normal', 'fighting', 'flying', 'poison', 'ground', 'rock', 'bug', 'ghost', 'steel',
  'fire', 'water', 'grass', 'electric', 'psychic', 'ice', 'dragon', 'dark', 'fairy'
];

/**
 * Obtiene los datos de un tipo concreto usando caché primero (IndexedDB).
 * Corrige el bypass anterior donde se hacía fetch() directo sin consultar caché.
 *
 * @param {string} typeName - Nombre del tipo (ej. "fire")
 * @param {string} typeUrl  - URL completa del endpoint del tipo
 * @returns {Promise<Object>}
 */
async function fetchTypeWithCache(typeName, typeUrl) {
  const typeKey = `type_data_${typeName}`;
  const cached  = await getCache(typeKey);
  if (cached) return cached;

  const res  = await fetch(typeUrl);
  const data = await res.json();
  await setCache(typeKey, data);
  return data;
}

export default function useTypeEffectiveness(types) {
  const [effectiveness, setEffectiveness] = useState(null);
  const [loading, setLoading]             = useState(false);
  const [error, setError]                 = useState(null);

  useEffect(() => {
    if (!types || types.length === 0) return;

    let isMounted = true;

    async function fetchEffectiveness() {
      setLoading(true);
      try {
        // Caché del resultado calculado final
        const cacheKey = `effectiveness-${types.map(t => t.type.name).sort().join('-')}`;
        const cached   = await getCache(cacheKey);
        if (cached) {
          if (isMounted) {
            setEffectiveness(cached);
            setLoading(false);
          }
          return;
        }

        // Inicializar multiplicadores
        const typeMultipliers = {};
        TYPE_NAMES.forEach(t => typeMultipliers[t] = 1);

        // Cache-first para datos de tipo individual (fix del bypass anterior)
        const typesData = await Promise.all(
          types.map(t => fetchTypeWithCache(t.type.name, t.type.url))
        );

        // Calcular efectividad combinada
        typesData.forEach(typeData => {
          const relations = typeData.damage_relations;

          relations.double_damage_from.forEach(t => {
            if (typeMultipliers[t.name] !== undefined) typeMultipliers[t.name] *= 2;
          });
          relations.half_damage_from.forEach(t => {
            if (typeMultipliers[t.name] !== undefined) typeMultipliers[t.name] *= 0.5;
          });
          relations.no_damage_from.forEach(t => {
            if (typeMultipliers[t.name] !== undefined) typeMultipliers[t.name] *= 0;
          });
        });

        const result = {
          weaknesses:  [],
          resistances: [],
          immunities:  [],
        };

        Object.entries(typeMultipliers).forEach(([type, mult]) => {
          if      (mult > 1) result.weaknesses.push({ type, multiplier: mult });
          else if (mult === 0) result.immunities.push({ type, multiplier: mult });
          else if (mult < 1) result.resistances.push({ type, multiplier: mult });
        });

        if (isMounted) {
          setEffectiveness(result);
          await setCache(cacheKey, result);
        }
      } catch (err) {
        if (isMounted) setError(err.message);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    fetchEffectiveness();

    return () => { isMounted = false; };
  }, [types]);

  return { effectiveness, loading, error };
}
