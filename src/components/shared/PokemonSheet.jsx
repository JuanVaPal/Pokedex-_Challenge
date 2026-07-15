import { useState, useEffect, useCallback } from 'react';
import { X } from 'lucide-react';
import InfoTab from '../register/InfoTab';
import EvolutionTab from '../register/EvolutionTab';
import LoreTab from '../register/LoreTab';
import CombatTab from '../register/CombatTab';
import BreedingTab from '../register/BreedingTab';
import VariationsTab from '../register/VariationsTab';
import usePokemonRegister from '../../hooks/usePokemonRegister';
import useClickOutside from '../../hooks/useClickOutside';
import TypeBadge from '../global/TypeBadge';
import AvatarCard from '../global/AvatarCard';
import styles from './PokemonSheet.module.css';
import tabStyles from './Tabs.module.css';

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
      {/* ── Hero: sprite 3D flotante (Sobresale de la tarjeta) ── */}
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

      {/* ── Tarjeta Estilo Clash Royale ─────────────────────────── */}
      <main className={styles.registerSheet}>
        {/* Botón de cerrar integrado en la esquina superior derecha */}
        {onClose && (
          <button className={styles.closeBtn} onClick={onClose} aria-label="Cerrar">
            <X size={20} strokeWidth={3} />
          </button>
        )}

        {/* Cabecera de la carta */}
        <header className={styles.sheetHeader}>
          {/* Avatar Cuadrado Izquierdo con ID por fuera */}
          <AvatarCard id={displayPokemon?.id} />
          
          {/* Nombre, Nivel y Badges */}
          <div className={styles.headerInfo}>
            <h2 className={styles.sheetName}>{displayName}</h2>
            <span className={styles.sheetLevel}>Nivel 15</span>
            <div className="flex gap-2 flex-wrap mt-1">
              {displayPokemon?.types?.map(({ type }) => (
                <TypeBadge key={type.name} typeName={type.name} small />
              ))}
            </div>
          </div>
        </header>

        {/* Tabs de Navegación con Menú Desplegable "Más" */}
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

          {/* Menú Desplegable "Más" para los tabs restantes */}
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

        {/* Contenido del tab */}
        <div className={styles.tabContent}>
          {loading && (
            <div className="state-center" role="status">
              <div className="loader" aria-hidden="true" />
              <p>Cargando ficha…</p>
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
              <div hidden={activeTab !== 'combat'}>
                <CombatTab pokemon={pokemon} />
              </div>
              <div hidden={activeTab !== 'evolution'}>
                <EvolutionTab
                  evolutionSteps={evolutionSteps}
                  onHeroDataChange={handleHeroDataChange}
                  isActive={activeTab === 'evolution'}
                  pokemonName={displayPokemon?.name}
                />
              </div>
              <div hidden={activeTab !== 'variations'}>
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
                <BreedingTab species={species} />
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default PokemonSheet;
