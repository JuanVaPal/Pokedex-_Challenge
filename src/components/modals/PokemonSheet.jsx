import { useState, useEffect, useCallback } from 'react';
import { X } from 'lucide-react';
import InfoTab from '../register/InfoTab';
import EvolutionTab from '../register/EvolutionTab';
import LoreTab from '../register/LoreTab';
import CombatTab from '../register/CombatTab';
import BreedingTab from '../register/BreedingTab';
import VariationsTab from '../register/VariationsTab';
import usePokemonRegister from '../../features/register/usePokemonRegister';
import useClickOutside from '../../hooks/useClickOutside';
import TypeBadge from '../global/TypeBadge';
import AvatarCard from '../global/AvatarCard';
import styles from '../../styles/components/modals/PokemonSheet.module.css';
import tabStyles from '../../styles/components/global/Tabs.module.css';

const MAIN_TABS = [
  { id: 'info',      label: 'Información' },
  { id: 'combat',    label: 'Combate'     },
  { id: 'evolution', label: 'Evolución'   },
];

const MORE_TABS = [
  { id: 'variations', label: 'Variaciones' },
  { id: 'breeding',  label: 'Biología'    },
  { id: 'lore',      label: 'Historia'    },
];

/**
 * PokemonSheet — Ficha técnica pura de un Pokémon (Hero + Tabs).
 *
 * @param {{ pokemon: Object, onClose?: () => void }} props
 */
function PokemonSheet({ pokemon, onClose }) {
  const [activeTab, setActiveTab] = useState('info');
  const [heroSprite, setHeroSprite] = useState(
    pokemon?.sprites?.other?.['official-artwork']?.front_default ??
    pokemon?.sprites?.front_default ??
    null
  );
  const [spriteVisible, setSpriteVisible] = useState(true);
  const [showMore, setShowMore] = useState(false);

  const dropdownRef = useClickOutside(() => setShowMore(false));

  const { species, evolutionSteps, loading, error } = usePokemonRegister(pokemon);

  const [displayPokemon, setDisplayPokemon] = useState(pokemon);

  useEffect(() => {
    setDisplayPokemon(pokemon);
  }, [pokemon]);

  const infoSprite =
    pokemon?.sprites?.other?.['official-artwork']?.front_default ??
    pokemon?.sprites?.front_default ??
    null;

  useEffect(() => {
    if (activeTab !== 'evolution' && activeTab !== 'variations') {
      setDisplayPokemon(pokemon);
      setHeroSprite(infoSprite);
    }
  }, [activeTab, pokemon, infoSprite]);

  const displayName = displayPokemon?.name
    ? displayPokemon.name.charAt(0).toUpperCase() + displayPokemon.name.slice(1)
    : '???';

  function handleTabChange(tabId) {
    setActiveTab(tabId);
  }

  const handleHeroDataChange = useCallback((detail) => {
    if (detail) {
      setDisplayPokemon(detail);
      const newSprite = detail.sprites?.other?.['official-artwork']?.front_default 
        || detail.sprites?.front_default;
      
      setSpriteVisible(false);
      setTimeout(() => {
        setHeroSprite(newSprite);
        setSpriteVisible(true);
      }, 300);
    }
  }, []);

  const isMoreActive = MORE_TABS.some(t => t.id === activeTab);
  const activeMoreTab = MORE_TABS.find(t => t.id === activeTab);
  const moreLabel = isMoreActive ? `Más (${activeMoreTab.label}) ▾` : 'Más ▾';

  return (
    <div className={styles.cardContainer}>
      <div className={styles.heroLayer}>
        <div className={styles.pokemonHeroGlow} />
        {heroSprite ? (
          <div className={`${styles.pokemonHeroContainer} ${spriteVisible ? styles.pokemonHeroSpriteVisible : styles.pokemonHeroSpriteHidden}`}>
            <img
              key={heroSprite}
              src={heroSprite}
              alt={`Sprite 3D de ${displayName}`}
              className={styles.pokemonHeroSprite}
            />
          </div>
        ) : (
          <div className={styles.pokemonHeroNoSprite}>?</div>
        )}
      </div>

      <main className={styles.registerSheet}>
        {onClose && (
          <button className={styles.closeBtn} onClick={onClose} aria-label="Cerrar">
            <X size={20} strokeWidth={3} />
          </button>
        )}

        <header className={styles.sheetHeader}>
          <AvatarCard id={displayPokemon?.id} />
          
          <div className={styles.headerInfo}>
            <h2 className={styles.sheetName}>{displayName}</h2>
            <span className={styles.sheetLevel}>
              {(() => {
                const step = evolutionSteps?.find(s => s.name.toLowerCase() === displayPokemon?.name?.toLowerCase());
                const minLvl = step?.evolutionDetails?.[0]?.min_level;
                return minLvl ? `Nivel ${minLvl}` : 'Nivel 1';
              })()}
            </span>
            <div className="flex gap-2 flex-wrap mt-1">
              {displayPokemon?.types?.map(({ type }) => (
                <TypeBadge key={type.name} typeName={type.name} small />
              ))}
            </div>
          </div>
        </header>

        <nav className={tabStyles.tabs} role="tablist" aria-label="Secciones de la ficha">
          {MAIN_TABS.map((tab) => (
            <button
              key={tab.id}
              id={`tab-${tab.id}`}
              role="tab"
              aria-selected={activeTab === tab.id}
              className={`${tabStyles.tabBtn} ${activeTab === tab.id ? tabStyles.tabBtnActive : ''}`}
              onClick={() => handleTabChange(tab.id)}
            >
              {tab.label}
            </button>
          ))}

          <div className={tabStyles.moreDropdownContainer} ref={dropdownRef}>
            <button
              type="button"
              className={`${tabStyles.moreDropdownBtn} ${isMoreActive ? tabStyles.moreDropdownBtnActive : ''}`}
              onClick={() => setShowMore(!showMore)}
            >
              {moreLabel}
            </button>
            {showMore && (
              <div className={tabStyles.dropdownMenu}>
                {MORE_TABS.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    className={`${tabStyles.dropdownItem} ${activeTab === tab.id ? tabStyles.dropdownItemActive : ''}`}
                    onClick={() => {
                      handleTabChange(tab.id);
                      setShowMore(false);
                    }}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </nav>

        <div className={styles.tabContent}>
          {loading && (
            <div className="state-center flex flex-col items-center justify-center py-12 gap-4" role="status">
              <p className="font-extrabold text-lg text-gray-700 dark:text-gray-300 tracking-wider">Esperando....</p>
              <img 
                src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/51.gif" 
                alt="Dugtrio excavando"
                className="w-16 h-16 object-contain filter drop-shadow-md"
              />
            </div>
          )}
          {!loading && error && (
            <div className="error-box" role="alert">
              <strong>Error al cargar</strong>
              {error}
            </div>
          )}

          {!loading && !error && (
            <div className={styles.tabScrollArea}>
              <div hidden={activeTab !== 'info'}>
                <InfoTab pokemon={pokemon} species={species} />
              </div>
              <div hidden={activeTab !== 'combat'} className="px-2">
                <CombatTab pokemon={pokemon} isModal={true} />
              </div>
              <div hidden={activeTab !== 'evolution'} className="px-2">
                <EvolutionTab
                  evolutionSteps={evolutionSteps}
                  onHeroDataChange={handleHeroDataChange}
                  isActive={activeTab === 'evolution'}
                  pokemonName={displayPokemon?.name}
                />
              </div>
              <div hidden={activeTab !== 'variations'} className="px-2">
                <VariationsTab
                  species={species}
                  onHeroDataChange={handleHeroDataChange}
                  isActive={activeTab === 'variations'}
                  pokemonName={displayPokemon?.name}
                />
              </div>
              <div hidden={activeTab !== 'lore'}>
                <LoreTab species={species} />
              </div>
              <div hidden={activeTab !== 'breeding'}>
                <BreedingTab species={species} pokemon={displayPokemon} />
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default PokemonSheet;
