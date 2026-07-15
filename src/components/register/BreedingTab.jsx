import { useState, useEffect } from 'react';
import { getCache, setCache } from '../../utils/cacheManager';
import TypeBadge from '../global/TypeBadge';

const SectionTitle = ({ children, isFirst }) => (
  <div className={`${isFirst ? '' : 'mt-24'} mb-14 border-b-2 border-gray-100 dark:border-gray-800 pb-4`}>
    <h3 className="text-gray-800 dark:text-gray-200 font-extrabold text-[15px] tracking-widest uppercase">
      {children}
    </h3>
  </div>
);

const FieldSection = ({ title, children, className = '' }) => (
  <div className={`flex flex-col mb-10 ${className}`}>
    <h4 className="text-[11px] font-extrabold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-4">
      {title}
    </h4>
    <div className="flex-1">
      {children}
    </div>
  </div>
);

function BreedingTabFull({ species, pokemon }) {
  if (!species) return null;

  const shape = species.shape?.name ?? 'Desconocida';
  const color = species.color?.name ?? 'Desconocido';
  const genera = species.genera?.find(g => g.language.name === 'es')?.genus ?? species.genera?.[0]?.genus ?? 'Desconocido';

  const [relations, setRelations] = useState(null);
  const [loadingRelations, setLoadingRelations] = useState(true);

  useEffect(() => {
    if (!pokemon?.types) return;
    
    let cancelled = false;
    setLoadingRelations(true);

    async function calculateEffectiveness() {
      const typePromises = pokemon.types.map(async ({ type }) => {
        const cacheKey = `type_detail_${type.name}`;
        const cached = getCache(cacheKey);
        if (cached) return cached;

        const res = await fetch(`https://pokeapi.co/api/v2/type/${type.name}`);
        const data = await res.json();
        setCache(cacheKey, data);
        return data;
      });

      try {
        const typeDetails = await Promise.all(typePromises);
        if (cancelled) return;

        const ALL_TYPES = [
          'normal', 'fire', 'water', 'electric', 'grass', 'ice', 'fighting', 'poison',
          'ground', 'flying', 'psychic', 'bug', 'rock', 'ghost', 'dragon', 'dark', 'steel', 'fairy'
        ];

        const mults = {};
        ALL_TYPES.forEach(t => mults[t] = 1.0);

        typeDetails.forEach(detail => {
          const rels = detail.damage_relations;
          rels.double_damage_from.forEach(t => mults[t.name] *= 2.0);
          rels.half_damage_from.forEach(t => mults[t.name] *= 0.5);
          rels.no_damage_from.forEach(t => mults[t.name] *= 0.0);
        });

        // Agrupar
        const grouped = {
          weak4x: [],
          weak2x: [],
          resist05x: [],
          resist025x: [],
          immune0x: []
        };

        Object.keys(mults).forEach(type => {
          const val = mults[type];
          if (val === 4.0) grouped.weak4x.push(type);
          else if (val === 2.0) grouped.weak2x.push(type);
          else if (val === 0.5) grouped.resist05x.push(type);
          else if (val === 0.25) grouped.resist025x.push(type);
          else if (val === 0.0) grouped.immune0x.push(type);
        });

        setRelations(grouped);
      } catch (err) {
        console.error("Error calculating type effectiveness", err);
      } finally {
        if (!cancelled) setLoadingRelations(false);
      }
    }

    calculateEffectiveness();

    return () => {
      cancelled = true;
    };
  }, [pokemon?.id]);

  // Datos de crianza
  const genderRatio = species.gender_rate;
  let genderText = '—';
  if (genderRatio === -1) genderText = 'Sin género';
  else if (genderRatio === 0) genderText = '100% ♂';
  else if (genderRatio === 8) genderText = '100% ♀';
  else {
    const female = (genderRatio / 8) * 100;
    genderText   = `♂ ${100 - female}% / ♀ ${female}%`;
  }

  const eggGroups = (species.egg_groups ?? [])
    .map((g) => g.name.replace(/-/g, ' '))
    .join(', ');

  const growthRate  = species.growth_rate?.name?.replace(/-/g, ' ') ?? '—';
  const captureRate = species.capture_rate ?? '—';
  const happiness   = species.base_happiness ?? '—';
  const hatchSteps  = species.hatch_counter != null
    ? `${species.hatch_counter * 255} pasos`
    : '—';

  const isLegendary = species.is_legendary;
  const isMythical  = species.is_mythical;
  const isBaby      = species.is_baby;

  return (
    <div className="animate-fadeIn pb-8">
      
      <SectionTitle isFirst>Morfología y Taxonomía</SectionTitle>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <FieldSection title="Categoría">
          <p className="text-sm font-extrabold text-gray-800 dark:text-gray-200 capitalize">{genera}</p>
        </FieldSection>

        <FieldSection title="Forma">
          <p className="text-sm font-extrabold text-gray-800 dark:text-gray-200 capitalize">{shape}</p>
        </FieldSection>

        <FieldSection title="Color Dominante">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full border border-gray-300 shadow-sm" style={{ backgroundColor: color }}></div>
            <p className="text-sm font-extrabold text-gray-800 dark:text-gray-200 capitalize">{color}</p>
          </div>
        </FieldSection>
        
        <FieldSection title="Hábitat">
          <p className="text-sm font-extrabold text-gray-800 dark:text-gray-200 capitalize">{species.habitat?.name ?? '—'}</p>
        </FieldSection>
        
        <FieldSection title="Generación">
          <p className="text-sm font-extrabold text-gray-800 dark:text-gray-200 uppercase">{species.generation?.name?.replace('generation-', '') ?? '—'}</p>
        </FieldSection>
      </div>

      <div className="flex gap-4 flex-wrap mt-2">
        {isLegendary && <span className="bg-yellow-100 text-yellow-800 font-extrabold text-xs px-3 py-1 rounded-full border border-yellow-200">⭐ LEGENDARIO</span>}
        {isMythical  && <span className="bg-pink-100 text-pink-800 font-extrabold text-xs px-3 py-1 rounded-full border border-pink-200">✨ MÍTICO</span>}
        {isBaby      && <span className="bg-blue-100 text-blue-800 font-extrabold text-xs px-3 py-1 rounded-full border border-blue-200">🍼 BEBÉ</span>}
      </div>

      <SectionTitle>Datos de Crianza</SectionTitle>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <FieldSection title="Grupos de Huevo">
          <p className="text-sm font-extrabold text-gray-800 dark:text-gray-200 capitalize">{eggGroups || '—'}</p>
        </FieldSection>

        <FieldSection title="Proporción de Género">
          <p className="text-sm font-extrabold text-gray-800 dark:text-gray-200">{genderText}</p>
        </FieldSection>

        <FieldSection title="Ciclos de Eclosión">
          <p className="text-sm font-extrabold text-gray-800 dark:text-gray-200">{hatchSteps}</p>
        </FieldSection>
        
        <FieldSection title="Curva de Experiencia">
          <p className="text-sm font-extrabold text-gray-800 dark:text-gray-200 capitalize">{growthRate}</p>
        </FieldSection>

        <FieldSection title="Tasa de Captura">
          <p className="text-sm font-extrabold text-gray-800 dark:text-gray-200">{captureRate}</p>
        </FieldSection>

        <FieldSection title="Felicidad Base">
          <p className="text-sm font-extrabold text-gray-800 dark:text-gray-200 capitalize">{happiness || '—'}</p>
        </FieldSection>
      </div>

      {/* ── EFECTIVIDAD DE TIPOS ── */}
      <SectionTitle>Efectividad de Tipos</SectionTitle>
      
      {loadingRelations && (
        <div className="flex items-center justify-center py-6">
          <div className="w-6 h-6 border-2 border-gray-200 border-t-gray-800 rounded-full animate-spin"></div>
        </div>
      )}
      
      {!loadingRelations && relations && (
        <div className="space-y-6 bg-gray-50 dark:bg-gray-800/50 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
          <p className="text-xs text-gray-500 dark:text-gray-400 font-semibold mb-4">
            A continuación se detallan las debilidades y resistencias de este Pokémon al recibir ataques de cada tipo elemental:
          </p>
          
          <div className="flex flex-col gap-4">
            {relations.weak4x.length > 0 && (
              <div className="flex flex-col gap-2">
                <span className="text-[10px] font-black text-red-600 dark:text-red-400 uppercase tracking-widest">Súper Débil a (4x)</span>
                <div className="flex flex-wrap gap-2">
                  {relations.weak4x.map(t => <TypeBadge key={t} typeName={t} />)}
                </div>
              </div>
            )}
            
            {relations.weak2x.length > 0 && (
              <div className="flex flex-col gap-2">
                <span className="text-[10px] font-black text-orange-500 dark:text-orange-400 uppercase tracking-widest">Débil a (2x)</span>
                <div className="flex flex-wrap gap-2">
                  {relations.weak2x.map(t => <TypeBadge key={t} typeName={t} />)}
                </div>
              </div>
            )}
            
            {relations.resist05x.length > 0 && (
              <div className="flex flex-col gap-2">
                <span className="text-[10px] font-black text-green-500 dark:text-green-400 uppercase tracking-widest">Resistente a (0.5x)</span>
                <div className="flex flex-wrap gap-2">
                  {relations.resist05x.map(t => <TypeBadge key={t} typeName={t} />)}
                </div>
              </div>
            )}
            
            {relations.resist025x.length > 0 && (
              <div className="flex flex-col gap-2">
                <span className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">Súper Resistente a (0.25x)</span>
                <div className="flex flex-wrap gap-2">
                  {relations.resist025x.map(t => <TypeBadge key={t} typeName={t} />)}
                </div>
              </div>
            )}
            
            {relations.immune0x.length > 0 && (
              <div className="flex flex-col gap-2">
                <span className="text-[10px] font-black text-gray-500 dark:text-gray-400 uppercase tracking-widest">Inmune a (0x)</span>
                <div className="flex flex-wrap gap-2">
                  {relations.immune0x.map(t => <TypeBadge key={t} typeName={t} />)}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}

export default BreedingTabFull;
