import { getCache, setCache } from '../../utils/cacheManager';
import { Tag, Fingerprint, Palette, TreePine, Clock, Egg, Users, Footprints, Activity, Target, Heart } from 'lucide-react';
import TypeBadge from '../global/TypeBadge';
import useTypeEffectiveness from '../../features/pokemon/useTypeEffectiveness';
import RadialChart from '../global/RadialChart';
import '../../styles/components/register/BreedingTab.module.css';

const SectionTitle = ({ children, isFirst }) => (
  <div className={`${isFirst ? '' : 'mt-24'} mb-14 border-b-2 border-gray-100 dark:border-gray-800 pb-4`}>
    <h3 className="text-gray-800 dark:text-gray-200 font-extrabold text-[15px] tracking-widest uppercase">
      {children}
    </h3>
  </div>
);

const FieldSection = ({ title, children, icon: Icon, className = '' }) => (
  <div className={`flex flex-col mb-10 ${className}`}>
    <h4 className="flex items-center gap-1.5 text-[11px] font-extrabold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-4">
      {Icon && <Icon size={14} strokeWidth={3} className="text-gray-400 dark:text-gray-500" />}
      {title}
    </h4>
    <div className="flex-1">
      {children}
    </div>
  </div>
);

function BreedingTabFull({ species, pokemon }) {
  if (!species || !pokemon) return null;

  const shape = species.shape?.name ?? 'Desconocida';
  const color = species.color?.name ?? 'Desconocido';
  const genera = species.genera?.find(g => g.language.name === 'es')?.genus ?? species.genera?.[0]?.genus ?? 'Desconocido';

  const sprite =
    pokemon.sprites?.other?.showdown?.front_default ??
    pokemon.sprites?.front_default ??
    pokemon.sprites?.other?.['official-artwork']?.front_default;

  const { effectiveness, loading: loadingRelations } = useTypeEffectiveness(pokemon.types);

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

      <SectionTitle isFirst>Efectividad de Tipos</SectionTitle>
      
      {loadingRelations && (
        <div className="flex items-center justify-center py-6 mb-8">
          <div className="w-6 h-6 border-2 border-gray-200 border-t-gray-800 rounded-full animate-spin"></div>
        </div>
      )}
      
      {!loadingRelations && effectiveness && (
        <div className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800/40 dark:to-gray-800/80 rounded-3xl border border-gray-200 dark:border-gray-700/50 shadow-sm overflow-hidden mb-12">
          <RadialChart data={effectiveness} sprite={sprite} />
        </div>
      )}

      <SectionTitle>Morfología y Taxonomía</SectionTitle>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <FieldSection title="Categoría" icon={Tag}>
          <p className="text-sm font-extrabold text-gray-800 dark:text-gray-200 capitalize">{genera}</p>
        </FieldSection>

        <FieldSection title="Forma" icon={Fingerprint}>
          <p className="text-sm font-extrabold text-gray-800 dark:text-gray-200 capitalize">{shape}</p>
        </FieldSection>

        <FieldSection title="Color Dominante" icon={Palette}>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full border border-gray-300 shadow-sm" style={{ backgroundColor: color }}></div>
            <p className="text-sm font-extrabold text-gray-800 dark:text-gray-200 capitalize">{color}</p>
          </div>
        </FieldSection>
        
        <FieldSection title="Hábitat" icon={TreePine}>
          <p className="text-sm font-extrabold text-gray-800 dark:text-gray-200 capitalize">{species.habitat?.name ?? '—'}</p>
        </FieldSection>
        
        <FieldSection title="Generación" icon={Clock}>
          <p className="text-sm font-extrabold text-gray-800 dark:text-gray-200 uppercase">{species.generation?.name?.replace('generation-', '') ?? '—'}</p>
        </FieldSection>
      </div>

      <div className="flex gap-4 flex-wrap mt-2">
        {isLegendary && <span className="bg-yellow-100 text-yellow-800 font-extrabold text-xs px-3 py-1 rounded-full border border-yellow-200">⭐ LEGENDARIO</span>}
        {isMythical  && <span className="bg-pink-100 text-pink-800 font-extrabold text-xs px-3 py-1 rounded-full border border-pink-200">✨ MÍTICO</span>}
        {isBaby      && <span className="bg-blue-100 text-blue-800 font-extrabold text-xs px-3 py-1 rounded-full border border-blue-200">🍼 BEBÉ</span>}
      </div>

      <div className="datosCrianzaSection">
        <SectionTitle>Datos de Crianza</SectionTitle>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <FieldSection title="Grupos de Huevo" icon={Egg}>
          <p className="text-sm font-extrabold text-gray-800 dark:text-gray-200 capitalize">{eggGroups || '—'}</p>
        </FieldSection>

        <FieldSection title="Proporción de Género" icon={Users}>
          <p className="text-sm font-extrabold text-gray-800 dark:text-gray-200">{genderText}</p>
        </FieldSection>

        <FieldSection title="Ciclos de Eclosión" icon={Footprints}>
          <p className="text-sm font-extrabold text-gray-800 dark:text-gray-200">{hatchSteps}</p>
        </FieldSection>
        
        <FieldSection title="Curva de Experiencia" icon={Activity}>
          <p className="text-sm font-extrabold text-gray-800 dark:text-gray-200 capitalize">{growthRate}</p>
        </FieldSection>

        <FieldSection title="Tasa de Captura" icon={Target}>
          <p className="text-sm font-extrabold text-gray-800 dark:text-gray-200">{captureRate}</p>
        </FieldSection>

        <FieldSection title="Felicidad Base" icon={Heart}>
          <p className="text-sm font-extrabold text-gray-800 dark:text-gray-200 capitalize">{happiness || '—'}</p>
        </FieldSection>
      </div>

    </div>
  );
}

export default BreedingTabFull;
