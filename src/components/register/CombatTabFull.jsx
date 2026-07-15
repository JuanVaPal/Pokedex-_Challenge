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

function CombatTabFull({ pokemon, isModal = false }) {
  if (!pokemon) return null;

  const sprite =
    pokemon.sprites?.other?.showdown?.front_default ??
    pokemon.sprites?.front_default ??
    pokemon.sprites?.other?.['official-artwork']?.front_default;

  return (
    <div className="animate-fadeIn pb-8">
      
      <SectionTitle isFirst>Habilidades en Combate</SectionTitle>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-20">
        {pokemon.abilities?.map((a) => (
          <div key={a.ability.name} className="flex items-center gap-4 bg-gray-50 dark:bg-gray-800/50 p-4 rounded-xl border border-gray-100 dark:border-gray-700 hover:border-gray-200 dark:hover:border-gray-600 transition-colors shadow-sm">
            {/* Sprite miniatura del Pokemon actual como avatar */}
            <div className="w-14 h-14 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-600 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm p-2">
              <img 
                src={sprite} 
                alt={pokemon.name} 
                className="w-full h-full object-contain filter drop-shadow-sm"
                loading="lazy"
              />
            </div>
            
            {/* Detalles de la habilidad */}
            <div className="flex flex-col flex-1">
              <span className="text-[10px] font-extrabold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-1">
                {a.is_hidden ? 'Habilidad Oculta' : 'Habilidad Principal'}
              </span>
              <span className="text-sm font-extrabold text-gray-800 dark:text-gray-200 uppercase tracking-wide">
                {a.ability.name.replace('-', ' ')}
              </span>
            </div>
          </div>
        ))}
      </div>

      <SectionTitle>Movimientos (Nivel)</SectionTitle>

      <FieldSection title="Ruta de Aprendizaje">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {pokemon.moves
            ?.filter(m => m.version_group_details[0]?.move_learn_method.name === 'level-up')
            .map(m => ({
              name: m.move.name,
              level: m.version_group_details[0].level_learned_at
            }))
            .sort((a, b) => a.level - b.level)
            .slice(0, 15) // Limitamos a los primeros 15
            .map((m, i) => (
              <div key={i} className="flex items-center gap-4 bg-gray-50 dark:bg-gray-800/50 p-4 rounded-xl border border-gray-100 dark:border-gray-700 hover:border-primary-500 dark:hover:border-primary-500 transition-colors shadow-sm">
                
                {/* Bloque Nivel */}
                <div className="flex flex-col items-center justify-center bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-600 rounded-lg w-16 h-16 shadow-sm flex-shrink-0">
                  <span className="text-[10px] text-gray-500 font-extrabold uppercase tracking-wider">Nivel</span>
                  <span className="text-xl font-black text-gray-900 dark:text-white">{m.level === 0 ? 'Base' : m.level}</span>
                </div>
                
                {/* Flecha indicadora */}
                <div className="text-gray-300 dark:text-gray-600 hidden sm:block">
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </div>
                
                {/* Sprite miniatura del Pokemon */}
                <img 
                  src={sprite} 
                  alt={pokemon.name} 
                  className={`w-10 h-10 object-contain filter drop-shadow-md ${isModal ? 'hidden' : 'hidden sm:block'}`}
                  loading="lazy"
                />

                {/* Info del Movimiento */}
                <div className="flex flex-col flex-1 sm:ml-2">
                  <span className="text-[10px] font-extrabold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-1">
                    Ataque
                  </span>
                  <span className="text-sm md:text-base font-extrabold text-gray-800 dark:text-gray-200 capitalize tracking-tight">
                    {m.name.replace('-', ' ')}
                  </span>
                </div>

              </div>
            ))
          }
        </div>
      </FieldSection>
    </div>
  );
}

export default CombatTabFull;
