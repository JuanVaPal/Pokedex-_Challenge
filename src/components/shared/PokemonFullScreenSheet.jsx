import { useState, useCallback, useEffect } from 'react';
import InfoTabFull from '../register/InfoTabFull';
import EvolutionTabFull from '../register/EvolutionTabFull';
import LoreTabFull from '../register/LoreTabFull';
import CombatTabFull from '../register/CombatTabFull';
import BreedingTabFull from '../register/BreedingTab';
import VariationsTabFull from '../register/VariationsTabFull';
import usePokemonRegister from '../../hooks/usePokemonRegister';
import { TYPE_CONFIG } from '../global/TypeBadge';
import tabStyles from './Tabs.module.css';
import { Ruler, Weight, Zap } from 'lucide-react';

import BasicDataBlock from '../global/BasicDataBlock';

const TABS = [
  { id: 'info', label: 'Información' },
  { id: 'combat', label: 'Combate' },
  { id: 'evolution', label: 'Evolución' },
  { id: 'variations', label: 'Variaciones' },
  { id: 'breeding', label: 'Biología' },
  { id: 'lore', label: 'Historia' },
];

/**
 * PokemonFullScreenSheet — Ficha técnica a pantalla completa con layout dividido.
 * Basado en el diseño moderno: Hero izquierdo coloreado, panel derecho con pestañas y tarjetas grises.
 *
 * @param {{ pokemon: Object }} props
 */
function PokemonFullScreenSheet({ pokemon, onNavigateToPokemon }) {
  const [activeTab, setActiveTab] = useState('info');
  const [heroData, setHeroData] = useState(null);

  useEffect(() => {
    // Cuando el pokemon principal cambia (por ej. usando registerNavigator)
    // reseteamos la data temporal del hero.
    setHeroData(null);
  }, [pokemon?.id]);

  const displayPokemon = ((activeTab === 'evolution' || activeTab === 'variations') && heroData) ? heroData : pokemon;

  const [heroSprite, setHeroSprite] = useState(
    displayPokemon?.sprites?.other?.['official-artwork']?.front_default ??
    displayPokemon?.sprites?.front_default ??
    null
  );
  const [spriteVisible, setSpriteVisible] = useState(true);

  const { species, evolutionSteps, loading, error } = usePokemonRegister(pokemon);

  const name = displayPokemon?.name
    ? displayPokemon.name.charAt(0).toUpperCase() + displayPokemon.name.slice(1)
    : '???';
  const dexNumber = displayPokemon?.id ? String(displayPokemon.id).padStart(3, '0') : '???';

  const infoSprite =
    pokemon?.sprites?.other?.['official-artwork']?.front_default ??
    pokemon?.sprites?.front_default ??
    null;

  const mainTypeName = displayPokemon?.types?.[0]?.type?.name ?? pokemon?.types?.[0]?.type?.name;
  const mainTypeColor = TYPE_CONFIG[mainTypeName]?.color || '#3b82f6'; // Fallback a azul

  const height = displayPokemon?.height != null ? (displayPokemon.height / 10).toFixed(1) : null;
  const weight = displayPokemon?.weight != null ? (displayPokemon.weight / 10).toFixed(1) : null;
  const exp = displayPokemon?.base_experience ?? null;

  const basicDataItems = [
    { label: 'Altura', value: height ? `${height} m` : '—', icon: Ruler },
    { label: 'Peso', value: weight ? `${weight} kg` : '—', icon: Weight },
    { label: 'Exp.', value: exp ?? '—', icon: Zap }
  ];

  function handleTabChange(tabId) {
    if (tabId !== 'evolution' && tabId !== 'variations') {
      setHeroData(null);
      setHeroSprite(infoSprite);
    }
    setActiveTab(tabId);
  }

  const handleHeroDataChange = useCallback((newPokemonData) => {
    setSpriteVisible(false);
    setTimeout(() => {
      setHeroData(newPokemonData);
      setHeroSprite(
        newPokemonData?.sprites?.other?.['official-artwork']?.front_default ??
        newPokemonData?.sprites?.front_default ??
        null
      );
      setSpriteVisible(true);
    }, 300);
  }, []);

  return (
    <div className="flex flex-col md:flex-row w-full min-h-[700px] bg-white dark:bg-gray-900 rounded-3xl overflow-hidden shadow-2xl">
      {/* ── Panel Izquierdo: Hero (Dinámico según el Tipo) ── */}
      <div
        className="w-full md:w-[35%] flex flex-col items-center justify-center p-10 relative overflow-hidden transition-colors duration-500"
        style={{ backgroundColor: mainTypeColor }}
      >
        {/* Número de fondo gigante */}
        <span className={`absolute top-10 left-4 text-white/20 font-black tracking-tighter select-none z-0 ${dexNumber.length >= 5 ? 'text-6xl md:text-[80px]' : 'text-8xl md:text-[140px]'}`}>
          #{dexNumber}
        </span>

        <div className="relative z-10 flex flex-col items-center w-full">
          {/* Sprites Animado */}
          <div className="h-64 w-64 flex items-center justify-center mb-8">
            {heroSprite ? (
              <img
                key={(activeTab === 'evolution' || activeTab === 'variations') ? heroSprite : 'base-sprite'}
                src={(activeTab === 'evolution' || activeTab === 'variations') ? heroSprite : infoSprite}
                alt={`Sprite 3D de ${name}`}
                className={`w-full h-full object-contain drop-shadow-2xl transition-opacity duration-300 ${spriteVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}
              />
            ) : (
              <div className="text-white/50 text-6xl font-bold">?</div>
            )}
          </div>

          <h1 className="text-4xl md:text-5xl font-extrabold text-white uppercase tracking-widest text-center mb-6 drop-shadow-md">
            {name}
          </h1>

          {/* Datos Base (Altura, Peso, Exp) */}
          <BasicDataBlock items={basicDataItems} className="mt-10 mb-6" />
        </div>
      </div>

      {/* ── Panel Derecho: Contenido y Pestañas ── */}
      <div className="w-full md:w-[65%] flex flex-col bg-white dark:bg-gray-900 px-4 py-8 md:py-16 md:px-8 overflow-y-auto">

        {/* Pestañas (Reutilizando diseño del Modal) */}
        <nav className={tabStyles.tabs} role="tablist" aria-label="Secciones de la ficha" style={{ marginBottom: '2rem' }}>
          {TABS.map((tab) => (
            <button
              key={tab.id}
              role="tab"
              aria-selected={activeTab === tab.id}
              className={`${tabStyles.tabBtn} ${activeTab === tab.id ? tabStyles.tabBtnActive : ''}`}
              onClick={() => handleTabChange(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        {/* Área de Contenido con margen izquierdo grande */}
        <div className="flex-1 relative w-full max-w-5xl mx-auto" style={{ paddingLeft: 'clamp(2rem, 8vw, 6rem)', paddingRight: 'clamp(1rem, 4vw, 3rem)' }}>
          {loading && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-8 h-8 border-4 border-gray-200 border-t-gray-800 rounded-full animate-spin"></div>
            </div>
          )}
          {!loading && error && (
            <div className="p-4 bg-red-50 text-red-600 rounded-xl">
              Error al cargar los datos: {error}
            </div>
          )}

          {!loading && !error && (
            <div className="animate-fadeIn">
              <div hidden={activeTab !== 'info'}>
                <InfoTabFull pokemon={pokemon} species={species} />
              </div>
              <div hidden={activeTab !== 'combat'}>
                <CombatTabFull pokemon={pokemon} />
              </div>
              <div hidden={activeTab !== 'evolution'}>
                <EvolutionTabFull
                  evolutionSteps={evolutionSteps}
                  onHeroDataChange={handleHeroDataChange}
                  isActive={activeTab === 'evolution'}
                  onNavigateToPokemon={onNavigateToPokemon}
                  pokemonName={pokemon.name}
                />
              </div>
              <div hidden={activeTab !== 'variations'}>
                <VariationsTabFull
                  species={species}
                  onHeroDataChange={handleHeroDataChange}
                  isActive={activeTab === 'variations'}
                  onNavigateToPokemon={onNavigateToPokemon}
                  pokemonName={pokemon.name}
                />
              </div>
              <div hidden={activeTab !== 'lore'}>
                <LoreTabFull species={species} pokemon={pokemon} />
              </div>
              <div hidden={activeTab !== 'breeding'}>
                <BreedingTabFull species={species} pokemon={displayPokemon} />
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

export default PokemonFullScreenSheet;
