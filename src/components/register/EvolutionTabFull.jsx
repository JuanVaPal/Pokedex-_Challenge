import { useState, useEffect, useRef } from 'react';
import { Heart, Swords, Shield, Wand2, ShieldAlert, Zap } from 'lucide-react';
import StatsRadarChart from '../global/StatsRadarChart';
import { TYPE_CONFIG } from '../global/TypeBadge';
import infoStyles from '../../styles/components/register/InfoTabFull.module.css';

/** Flag de módulo: persiste entre remontajes, se resetea al recargar la página. */
let justNavigatedEvolution = false;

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

const TRIGGER_LABELS = {
  'level-up':  'Nv.',
  'use-item':  'Piedra',
  'trade':     'Intercambio'
};

function formatEvolutionDetail(detail) {
  if (!detail) return '';
  const trigger = detail.trigger?.name;
  if (trigger === 'level-up' && detail.min_level) return `Nv. ${detail.min_level}`;
  if (trigger === 'use-item' && detail.item?.name) return detail.item.name.replace('-', ' ');
  return TRIGGER_LABELS[trigger] ?? trigger?.replace(/-/g, ' ') ?? '';
}

function EvolutionTabFull({ evolutionSteps, onHeroDataChange, isActive, onNavigateToPokemon, pokemonName }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [fading, setFading]           = useState(false);
  const timerRef                      = useRef(null);
  const hasNavigatedRef               = useRef(false);

  const initialSyncRef                = useRef(false);

  useEffect(() => {
    if (!isActive || !evolutionSteps || evolutionSteps.length <= 1) {
      initialSyncRef.current = false;
      return;
    }

    if (!initialSyncRef.current) {
      const currentIdx = evolutionSteps.findIndex(s => s.name.toLowerCase() === pokemonName?.toLowerCase());
      const startIdx = currentIdx !== -1 ? currentIdx : 0;
      setActiveIndex(startIdx);
      initialSyncRef.current = true;
    }

    let startTimeout;

    // Usar flag de módulo (síncrono) en lugar de caché para persistir entre remontajes
    if (justNavigatedEvolution) {
      justNavigatedEvolution = false;
      startTimeout = setTimeout(() => {
        timerRef.current = setInterval(() => {
          setFading(true);
          setTimeout(() => {
            setActiveIndex((prev) => (prev + 1) % evolutionSteps.length);
            setFading(false);
          }, 350);
        }, 2500);
      }, 10000);
    } else {
      timerRef.current = setInterval(() => {
        setFading(true);
        setTimeout(() => {
          setActiveIndex((prev) => (prev + 1) % evolutionSteps.length);
          setFading(false);
        }, 350);
      }, 2500);
    }

    return () => {
      clearTimeout(startTimeout);
      clearInterval(timerRef.current);
    };
  }, [isActive, evolutionSteps]);

  useEffect(() => {
    if (!isActive) return;
    
    if (evolutionSteps?.[activeIndex] && onHeroDataChange) {
      const step = evolutionSteps[activeIndex];
      const detail = step.detail || getCache(`pokemon_detail_${step.name}`);
      if (detail) {
        onHeroDataChange(detail);
      }
    }
  }, [activeIndex, evolutionSteps, onHeroDataChange, isActive]);

  function handleStepClick(index) {
    clearInterval(timerRef.current);
    justNavigatedEvolution = true;

    const step   = evolutionSteps[index];
    // step.detail siempre viene poblado desde usePokemonRegister
    const cached = step.detail;

    if (cached && onNavigateToPokemon) {
      onNavigateToPokemon(cached);
    } else {
      setFading(true);
      setTimeout(() => {
        setActiveIndex(index);
        setFading(false);
      }, 350);
    }
  }

  const getStatsForStep = (step) => {
    if (!step) return null;
    // step.detail siempre viene poblado por usePokemonRegister; no se necesita getCache
    const detail = step.detail;
    if (!detail) return null;
    return {
      raw:      detail.stats,
      types:    detail.types,
      hp:       detail.stats.find(s => s.stat.name === 'hp')?.base_stat || 0,
      attack:   detail.stats.find(s => s.stat.name === 'attack')?.base_stat || 0,
      defense:  detail.stats.find(s => s.stat.name === 'defense')?.base_stat || 0,
      spAttack: detail.stats.find(s => s.stat.name === 'special-attack')?.base_stat || 0,
      spDefense:detail.stats.find(s => s.stat.name === 'special-defense')?.base_stat || 0,
      speed:    detail.stats.find(s => s.stat.name === 'speed')?.base_stat || 0,
    };
  };

  if (!evolutionSteps || evolutionSteps.length <= 1) {
    return (
      <div className="animate-fadeIn pb-8">
        <SectionTitle isFirst>Línea Evolutiva</SectionTitle>
        <FieldSection title="Evoluciones">
          <p className="text-sm font-semibold text-gray-500 dark:text-gray-400 text-center py-8">Este Pokémon no tiene evoluciones conocidas.</p>
        </FieldSection>
      </div>
    );
  }

  const currentStats = getStatsForStep(evolutionSteps[activeIndex]);
  const prevStats = activeIndex > 0 ? getStatsForStep(evolutionSteps[activeIndex - 1]) : null;

  return (
    <div className="animate-fadeIn pb-8">
      <SectionTitle isFirst>Línea Evolutiva</SectionTitle>
      
      <FieldSection title="Fases Evolutivas">
        <p className="text-xs text-gray-400 dark:text-gray-500 mb-12 text-center font-medium">
          La imagen principal cambia automáticamente · Haz clic en una etapa para seleccionarla
        </p>

        <div className="flex flex-col md:flex-row items-center justify-center gap-6 md:gap-4 py-4 mb-8">
          {evolutionSteps.map((step, index) => {
            const isCurrent = index === activeIndex;
            const condition = index > 0 ? formatEvolutionDetail(step.evolutionDetails?.[0]) : null;
            const capitalized = step.name.charAt(0).toUpperCase() + step.name.slice(1);

            return (
              <div key={step.name} className="flex flex-col md:flex-row items-center gap-6 md:gap-4">
                
                {}
                {index > 0 && (
                  <div className="flex flex-col items-center justify-center px-2">
                    <span className="text-gray-300 dark:text-gray-600 font-bold text-xl mb-1 hidden md:block">→</span>
                    <span className="text-gray-300 dark:text-gray-600 font-bold text-xl mb-1 rotate-90 md:hidden">→</span>
                    {condition && (
                      <span className="text-[10px] font-extrabold text-gray-400 uppercase tracking-widest text-center">
                        {condition}
                      </span>
                    )}
                  </div>
                )}

                {}
                <button
                  onClick={() => handleStepClick(index)}
                  className={`relative flex flex-col items-center justify-center w-28 h-32 rounded-2xl border transition-all duration-300 cursor-pointer ${
                    isCurrent 
                      ? 'bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-500 shadow-md transform scale-105' 
                      : 'bg-white/50 dark:bg-gray-800 border-gray-100 dark:border-gray-700 hover:bg-white hover:border-gray-300 dark:hover:bg-gray-600'
                  }`}
                >
                  {step.sprite ? (
                    <img
                      src={step.sprite}
                      alt={capitalized}
                      className={`w-20 h-20 object-contain transition-opacity duration-300 ${fading && isCurrent ? 'opacity-0' : 'opacity-100'}`}
                    />
                  ) : (
                    <div className="w-20 h-20 flex items-center justify-center text-gray-300 text-3xl font-bold">?</div>
                  )}
                  <span className={`text-xs font-extrabold mt-2 tracking-wide ${isCurrent ? 'text-gray-800 dark:text-white' : 'text-gray-400 dark:text-gray-500'}`}>
                    {capitalized}
                  </span>
                </button>
              </div>
            );
          })}
        </div>

        {}
        {currentStats && (
          <div className="mt-20 pt-8 border-t border-gray-100 dark:border-gray-800">
            <h4 className="text-[11px] font-extrabold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-10 text-center">
              Estadísticas Base ({evolutionSteps[activeIndex].name.charAt(0).toUpperCase() + evolutionSteps[activeIndex].name.slice(1)})
            </h4>
            
            <div className="flex flex-col xl:flex-row items-center gap-12 mt-8">
              {}
              <div className="flex-1 w-full flex flex-col justify-center max-w-sm space-y-6">
                <StatBar icon={Heart} label="Puntos de vida" value={currentStats.hp} diff={prevStats ? currentStats.hp - prevStats.hp : null} color="#ef4444" />
                <StatBar icon={Swords} label="Ataque" value={currentStats.attack} diff={prevStats ? currentStats.attack - prevStats.attack : null} color="#f97316" />
                <StatBar icon={Shield} label="Defensa" value={currentStats.defense} diff={prevStats ? currentStats.defense - prevStats.defense : null} color="#eab308" />
                <StatBar icon={Wand2} label="Ataq. Especial" value={currentStats.spAttack} diff={prevStats ? currentStats.spAttack - prevStats.spAttack : null} color="#3b82f6" />
                <StatBar icon={ShieldAlert} label="Def. Especial" value={currentStats.spDefense} diff={currentStats.spDefense - (prevStats?.spDefense ?? currentStats.spDefense)} color="#22c55e" />
                <StatBar icon={Zap} label="Velocidad" value={currentStats.speed} diff={prevStats ? currentStats.speed - prevStats.speed : null} color="#ec4899" />
              </div>

              {}
              <div className="flex-1 w-full flex justify-center mt-8 xl:mt-0">
                <StatsRadarChart 
                  stats={currentStats.raw} 
                  color={TYPE_CONFIG[currentStats.types?.[0]?.type?.name]?.color || '#3b82f6'} 
                />
              </div>
            </div>
          </div>
        )}

      </FieldSection>
    </div>
  );
}

export default EvolutionTabFull;
