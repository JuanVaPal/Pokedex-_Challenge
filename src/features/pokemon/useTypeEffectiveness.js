import { useState, useEffect } from 'react';
import { getCache, setCache } from '../../utils/cacheManager';

const TYPE_NAMES = [
  'normal', 'fighting', 'flying', 'poison', 'ground', 'rock', 'bug', 'ghost', 'steel',
  'fire', 'water', 'grass', 'electric', 'psychic', 'ice', 'dragon', 'dark', 'fairy'
];

export default function useTypeEffectiveness(types) {
  const [effectiveness, setEffectiveness] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!types || types.length === 0) return;

    let isMounted = true;

    async function fetchEffectiveness() {
      setLoading(true);
      try {
        const cacheKey = `effectiveness-${types.map(t => t.type.name).sort().join('-')}`;
        const cached = getCache(cacheKey);
        if (cached) {
          if (isMounted) {
            setEffectiveness(cached);
            setLoading(false);
          }
          return;
        }

        const typeMultipliers = {};
        TYPE_NAMES.forEach(t => typeMultipliers[t] = 1);

        const fetchPromises = types.map(t => fetch(t.type.url).then(res => res.json()));
        const typesData = await Promise.all(fetchPromises);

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
          weaknesses: [],
          resistances: [],
          immunities: []
        };

        Object.entries(typeMultipliers).forEach(([type, mult]) => {
          if (mult > 1) result.weaknesses.push({ type, multiplier: mult });
          else if (mult === 0) result.immunities.push({ type, multiplier: mult });
          else if (mult < 1) result.resistances.push({ type, multiplier: mult });
        });

        if (isMounted) {
          setEffectiveness(result);
          setCache(cacheKey, result);
        }
      } catch (err) {
        if (isMounted) setError(err.message);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    fetchEffectiveness();

    return () => {
      isMounted = false;
    };
  }, [types]);

  return { effectiveness, loading, error };
}
