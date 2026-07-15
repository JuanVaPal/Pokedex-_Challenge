import { Droplet, Heart, Swords, Shield, Wand2, ShieldAlert, Zap } from 'lucide-react';
import TypeBadge, { TYPE_CONFIG } from '../global/TypeBadge';
import StatsRadarChart from '../shared/StatsRadarChart';
import styles from './InfoTabFull.module.css';

const SectionTitle = ({ children, isFirst }) => (
  <div className={`${isFirst ? '' : styles.sectionTitleSpacing} mb-14 border-b-2 border-gray-100 dark:border-gray-800 pb-4`}>
    <h3 className="text-gray-800 dark:text-gray-200 font-extrabold text-[15px] tracking-widest uppercase mb-3">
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

// Barra de progreso animada para Stats (Estilo Genshin)
const StatBar = ({ label, value, max = 255, color, icon: Icon }) => (
  <div className="flex flex-col w-full">
    <div className={`flex items-center justify-between w-full ${styles.statBarHeader}`}>
      <div className="flex items-center gap-2.5">
        {Icon && <Icon size={14} className="text-gray-400 dark:text-gray-500" strokeWidth={2.5} />}
        <span className="text-[11px] font-extrabold text-gray-700 dark:text-gray-300 uppercase tracking-widest">{label}</span>
      </div>
      <span className="text-sm font-black text-gray-900 dark:text-white">{value}</span>
    </div>
    <div className="w-full h-1.5 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden shadow-inner">
      <div
        className="h-full rounded-full transition-all duration-1000 ease-out"
        style={{ width: `${Math.min((value / max) * 100, 100)}%`, backgroundColor: color }}
      />
    </div>
  </div>
);

function InfoTabFull({ pokemon, species }) {
  if (!pokemon) return null;

  const types = pokemon.types || [];
  const abilities = pokemon.abilities || [];
  const habitat = species?.habitat?.name || 'Desconocido';

  // Extraer stats
  const getStat = (name) => pokemon.stats?.find(s => s.stat.name === name)?.base_stat || 0;
  const statsData = {
    hp: getStat('hp'),
    attack: getStat('attack'),
    defense: getStat('defense'),
    spAttack: getStat('special-attack'),
    spDefense: getStat('special-defense'),
    speed: getStat('speed'),
  };

  const mainTypeName = types[0]?.type?.name;
  const mainColor = TYPE_CONFIG[mainTypeName]?.color || '#3b82f6';

  return (
    <div className="animate-fadeIn pb-12 flex flex-col gap-4">

      {/* ── CARACTERÍSTICAS ── */}
      <section>
        <SectionTitle isFirst>Características</SectionTitle>

        <div className={`flex flex-col md:flex-row gap-8 ${styles.typesEnvironmentSpacing}`}>
          {/* Tipos */}
          <FieldSection title="Tipos" className="flex-1">
            <div className="flex gap-3 flex-wrap">
              {types.map(({ type }) => (
                <TypeBadge key={type.name} typeName={type.name} />
              ))}
            </div>
          </FieldSection>

          {/* Especialidades */}
          <FieldSection title="Especialidades" className="flex-1">
            <div className="flex gap-3 flex-wrap items-start">
              {abilities.map(({ ability, is_hidden }) => (
                <TypeBadge 
                  key={ability.name} 
                  typeName={mainTypeName} 
                  overrideLabel={`${ability.name.replace('-', ' ')}${is_hidden ? ' (Oculta)' : ''}`} 
                />
              ))}
            </div>
          </FieldSection>
        </div>

        {/* Entorno Ideal */}
        <FieldSection title="Entorno Ideal" className="w-full">
          <div className="p-6 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-2xl font-black text-gray-800 dark:text-gray-200 uppercase tracking-widest">
                {habitat}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 uppercase font-semibold">Hábitat Natural</p>
            </div>
          </div>
        </FieldSection>
      </section>

      {/* ── ESTADÍSTICAS ── */}
      <section>
        <SectionTitle>Estadísticas</SectionTitle>

        <div className="flex flex-col xl:flex-row items-center gap-12 mt-8 pb-4">
          {/* Barras de Stats */}
          <div className="flex-1 w-full flex flex-col justify-center max-w-sm space-y-6">
            <StatBar icon={Heart} label="Puntos de vida" value={statsData.hp} color="#ef4444" />
            <StatBar icon={Swords} label="Ataque" value={statsData.attack} color="#f97316" />
            <StatBar icon={Shield} label="Defensa" value={statsData.defense} color="#eab308" />
            <StatBar icon={Wand2} label="Ataq. Especial" value={statsData.spAttack} color="#3b82f6" />
            <StatBar icon={ShieldAlert} label="Def. Especial" value={statsData.spDefense} color="#22c55e" />
            <StatBar icon={Zap} label="Velocidad" value={statsData.speed} color="#ec4899" />
          </div>

          {/* Radar Chart */}
          <div className="flex-1 w-full flex justify-center mt-8 xl:mt-0">
            <StatsRadarChart stats={pokemon.stats} color={mainColor} />
          </div>
        </div>
      </section>

    </div>
  );
}

export default InfoTabFull;
