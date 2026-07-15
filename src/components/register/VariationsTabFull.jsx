import { useState, useEffect, useRef, useMemo } from 'react';
import { getCache, setCache } from '../../utils/cacheManager';
import { Heart, Swords, Shield, Wand2, ShieldAlert, Zap } from 'lucide-react';
import StatsRadarChart from '../shared/StatsRadarChart';
import { TYPE_CONFIG } from '../global/TypeBadge';
import infoStyles from './InfoTabFull.module.css';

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

const StatBar = ({ label, value, diff, max = 255, color, icon: Icon }) => (
  <div className="flex flex-col w-full">
    <div className={`flex items-center justify-between w-full ${infoStyles.statBarHeader}`}>
      <div className="flex items-center gap-2.5">
        {Icon && <Icon size={14} className="text-gray-400 dark:text-gray-500" strokeWidth={2.5} />}
        <span className="text-[11px] font-extrabold text-gray-700 dark:text-gray-300 uppercase tracking-widest">{label}</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-sm font-black text-gray-900 dark:text-white">{value}</span>
        {diff !== 0 && diff != null && (
          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${diff > 0 ? 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400' : 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400'}`}>
            {diff > 0 ? `+${diff}` : diff}
          </span>
        )}
      </div>
    </div>
    <div className="w-full h-1.5 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden shadow-inner">
      <div
        className="h-full rounded-full transition-all duration-1000 ease-out"
        style={{ width: `${Math.min((value / max) * 100, 100)}%`, backgroundColor: color }}
      />
    </div>
  </div>
);

function VariationsTabFull({ species, onHeroDataChange, isActive, onNavigateToPokemon, pokemonName }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [fading, setFading]           = useState(false);
  const [varietyDetails, setVarietyDetails] = useState({});
  const timerRef                      = useRef(null);
  const hasNavigatedRef               = useRef(false);

  const varieties = species?.varieties || [];

  // Obtener IDs y construir sprites básicos (Memoizado para evitar render loops infinitos)
  const items = useMemo(() => {
    return varieties.map(v => {
      const id = v.pokemon.url.split('/').filter(Boolean).pop();
      const sprite = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;
      return {
        name: v.pokemon.name,
        id,
        sprite
      };
    });
  }, [varieties]);

  // Efecto para precargar los detalles del Pokémon activo en la selección (para mostrar stats)
  useEffect(() => {
    // Si no está activo o no hay variaciones (sólo la default), no hacemos nada
    if (!isActive || items.length <= 1) return;

    const currentItem = items[activeIndex];
    if (!currentItem) return;

    const cacheKey = `pokemon_detail_${currentItem.name}`;
    const cached = getCache(cacheKey);

    if (cached) {
      setVarietyDetails(prev => ({ ...prev, [currentItem.name]: cached }));
      if (onHeroDataChange) {
        onHeroDataChange(cached);
      }
    } else {
      fetch(`https://pokeapi.co/api/v2/pokemon/${currentItem.id}/`)
        .then(res => res.json())
        .then(data => {
          setCache(cacheKey, data);
          setVarietyDetails(prev => ({ ...prev, [currentItem.name]: data }));
          if (onHeroDataChange) {
            onHeroDataChange(data);
          }
        })
        .catch(err => console.error("Error cargando variedad:", err));
    }
  }, [activeIndex, isActive, items, onHeroDataChange]);

  // Loop automático similar al de evolución
  useEffect(() => {
    // Si no está activo o no hay variaciones (sólo la default), no metemos animación ni intervalo
    if (!isActive || items.length <= 1) return;

    const currentIdx = items.findIndex(s => s.name.toLowerCase() === pokemonName.toLowerCase());
    const startIdx = currentIdx !== -1 ? currentIdx : 0;
    setActiveIndex(startIdx);

    let startTimeout;

    // Leer bandera del cache global (sobrevive a desmontajes por cambio de ruta)
    const justNavigated = getCache('just_navigated_variations');

    if (justNavigated) {
      setCache('just_navigated_variations', false); // Consumir bandera
      startTimeout = setTimeout(() => {
        timerRef.current = setInterval(() => {
          setFading(true);
          setTimeout(() => {
            setActiveIndex((prev) => (prev + 1) % items.length);
            setFading(false);
          }, 350);
        }, 2500);
      }, 10000); // Espera 10 segundos tras navegación
    } else {
      timerRef.current = setInterval(() => {
        setFading(true);
        setTimeout(() => {
          setActiveIndex((prev) => (prev + 1) % items.length);
          setFading(false);
        }, 350);
      }, 2500);
    }

    return () => {
      clearTimeout(startTimeout);
      clearInterval(timerRef.current);
    };
  }, [isActive, items, pokemonName]);

  function handleItemClick(index) {
    clearInterval(timerRef.current);
    
    // Registrar bandera de navegación en caché global
    setCache('just_navigated_variations', true);

    const item = items[index];
    const cacheKey = `pokemon_detail_${item.name}`;
    const cached = getCache(cacheKey);

    if (cached && onNavigateToPokemon) {
      onNavigateToPokemon(cached);
    } else {
      // Si no está en caché, cargamos y navegamos
      fetch(`https://pokeapi.co/api/v2/pokemon/${item.id}/`)
        .then(res => res.json())
        .then(data => {
          setCache(cacheKey, data);
          if (onNavigateToPokemon) {
            onNavigateToPokemon(data);
          }
        });
    }
  }

  if (items.length <= 1) {
    return (
      <div className="animate-fadeIn pb-8">
        <SectionTitle isFirst>Variaciones de la Especie</SectionTitle>
        <FieldSection title="Formas Especiales">
          <p className="text-sm font-semibold text-gray-500 dark:text-gray-400 text-center py-8">
            Este Pokémon no cuenta con variaciones o formas alternas conocidas.
          </p>
        </FieldSection>
      </div>
    );
  }

  const activeDetail = varietyDetails[items[activeIndex]?.name] || null;
  const baseDetail = varietyDetails[items[0]?.name] || null;

  const getStats = (detail) => {
    if (!detail) return null;
    return {
      hp: detail.stats.find(s => s.stat.name === 'hp')?.base_stat || 0,
      attack: detail.stats.find(s => s.stat.name === 'attack')?.base_stat || 0,
      defense: detail.stats.find(s => s.stat.name === 'defense')?.base_stat || 0,
      spAttack: detail.stats.find(s => s.stat.name === 'special-attack')?.base_stat || 0,
      spDefense: detail.stats.find(s => s.stat.name === 'special-defense')?.base_stat || 0,
      speed: detail.stats.find(s => s.stat.name === 'speed')?.base_stat || 0,
    };
  };

  const currentStats = getStats(activeDetail);
  const baseStats = getStats(baseDetail);

  return (
    <div className="animate-fadeIn pb-8">
      <SectionTitle isFirst>Variaciones de la Especie</SectionTitle>
      
      <FieldSection title="Formas Alternas">
        <p className="text-xs text-gray-400 dark:text-gray-500 mb-12 text-center font-medium">
          La imagen principal cambia automáticamente · Haz clic en una forma para seleccionarla
        </p>

        <div className="flex flex-wrap items-center justify-center gap-6 py-4 mb-8">
          {items.map((item, index) => {
            const isCurrent = index === activeIndex;
            const capitalized = item.name.replace(/-/g, ' ').split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

            return (
              <button
                key={item.name}
                onClick={() => handleItemClick(index)}
                className={`relative flex flex-col items-center justify-center w-28 h-32 rounded-2xl border transition-all duration-300 cursor-pointer ${
                  isCurrent 
                    ? 'bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-500 shadow-md transform scale-105' 
                    : 'bg-white/50 dark:bg-gray-800 border-gray-100 dark:border-gray-700 hover:bg-white hover:border-gray-300 dark:hover:bg-gray-600'
                }`}
              >
                <img
                  src={item.sprite}
                  alt={capitalized}
                  className={`w-20 h-20 object-contain transition-opacity duration-300 ${fading && isCurrent ? 'opacity-0' : 'opacity-100'}`}
                  loading="lazy"
                  onError={(e) => {
                    // Fallback a sprite común si falla official artwork
                    e.target.src = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${item.id}.png`;
                  }}
                />
                <span className={`text-[10px] font-extrabold mt-2 tracking-wide text-center px-1 truncate w-full ${isCurrent ? 'text-gray-800 dark:text-white' : 'text-gray-400 dark:text-gray-500'}`}>
                  {capitalized}
                </span>
              </button>
            );
          })}
        </div>

        {/* Panel de Estadísticas Dinámico */}
        {currentStats && activeDetail && (
          <div className="mt-20 pt-8 border-t border-gray-100 dark:border-gray-800">
            <h4 className="text-[11px] font-extrabold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-10 text-center">
              Estadísticas Base ({items[activeIndex].name.replace(/-/g, ' ').toUpperCase()})
            </h4>
            
            <div className="flex flex-col xl:flex-row items-center gap-12 mt-8">
              <div className="flex-1 w-full flex flex-col justify-center max-w-sm space-y-6">
                <StatBar icon={Heart} label="Puntos de vida" value={currentStats.hp} diff={baseStats && activeIndex > 0 ? currentStats.hp - baseStats.hp : null} color="#ef4444" />
                <StatBar icon={Swords} label="Ataque" value={currentStats.attack} diff={baseStats && activeIndex > 0 ? currentStats.attack - baseStats.attack : null} color="#f97316" />
                <StatBar icon={Shield} label="Defensa" value={currentStats.defense} diff={baseStats && activeIndex > 0 ? currentStats.defense - baseStats.defense : null} color="#eab308" />
                <StatBar icon={Wand2} label="Ataq. Especial" value={currentStats.spAttack} diff={baseStats && activeIndex > 0 ? currentStats.spAttack - baseStats.spAttack : null} color="#3b82f6" />
                <StatBar icon={ShieldAlert} label="Def. Especial" value={currentStats.spDefense} diff={baseStats && activeIndex > 0 ? currentStats.spDefense - baseStats.spDefense : null} color="#22c55e" />
                <StatBar icon={Zap} label="Velocidad" value={currentStats.speed} diff={baseStats && activeIndex > 0 ? currentStats.speed - baseStats.speed : null} color="#ec4899" />
              </div>

              <div className="flex-1 w-full flex justify-center mt-8 xl:mt-0">
                <StatsRadarChart 
                  stats={activeDetail.stats} 
                  color={TYPE_CONFIG[activeDetail.types?.[0]?.type?.name]?.color || '#3b82f6'} 
                />
              </div>
            </div>
          </div>
        )}
      </FieldSection>
    </div>
  );
}

export default VariationsTabFull;
