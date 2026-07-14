import { useState, useCallback } from 'react';
import InfoTab from '../register/InfoTab';
import EvolutionTab from '../register/EvolutionTab';
import LoreTab from '../register/LoreTab';
import CombatTab from '../register/CombatTab';
import usePokemonRegister from '../../hooks/usePokemonRegister';

const TABS = [
  { id: 'info',      label: 'Información' },
  { id: 'combat',    label: 'Combate'     },
  { id: 'evolution', label: 'Evolución'   },
  { id: 'lore',      label: 'Lore'        },
];

/**
 * PokemonSheet — Ficha técnica pura de un Pokémon (Hero + Tabs).
 * Se puede reutilizar tanto en la página completa como en un Modal.
 * Rediseñado estilo Clash Royale.
 *
 * @param {{ pokemon: Object }} props
 */
function PokemonSheet({ pokemon }) {
  const [activeTab, setActiveTab] = useState('info');
  const [heroSprite, setHeroSprite] = useState(
    pokemon?.sprites?.other?.['official-artwork']?.front_default ??
    pokemon?.sprites?.front_default ??
    null
  );
  const [spriteVisible, setSpriteVisible] = useState(true);

  const { species, evolutionSteps, loading, error } = usePokemonRegister(pokemon);

  const name = pokemon?.name
    ? pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1)
    : '???';
  const dexNumber = pokemon?.id ? String(pokemon.id).padStart(3, '0') : '???';

  const infoSprite =
    pokemon?.sprites?.other?.['official-artwork']?.front_default ??
    pokemon?.sprites?.front_default ??
    null;

  function handleTabChange(tabId) {
    if (tabId === 'info' || tabId === 'combat') setHeroSprite(infoSprite);
    setActiveTab(tabId);
  }

  const handleSpriteChange = useCallback((newSprite) => {
    setSpriteVisible(false);
    setTimeout(() => {
      setHeroSprite(newSprite);
      setSpriteVisible(true);
    }, 300);
  }, []);

  return (
    <div className="cr-card-container">
      {/* ── Hero: sprite 3D flotante (Sobresale de la tarjeta) ── */}
      <div className="pokemon-hero cr-hero-layer">
        <div className="pokemon-hero__glow" />
        {heroSprite ? (
          <img
            key={activeTab === 'evolution' ? heroSprite : 'base-sprite'}
            src={activeTab === 'evolution' ? heroSprite : infoSprite}
            alt={`Sprite 3D de ${name}`}
            className={`pokemon-hero__sprite ${spriteVisible ? 'pokemon-hero__sprite--visible' : 'pokemon-hero__sprite--hidden'}`}
          />
        ) : (
          <div className="pokemon-hero__no-sprite">?</div>
        )}
      </div>

      {/* ── Tarjeta Estilo Clash Royale ─────────────────────────── */}
      <main className="cr-register-sheet">
        {/* Cabecera de la carta */}
        <header className="cr-sheet-header">
          {/* Avatar Cuadrado Izquierdo */}
          <div className="cr-avatar-frame">
            <span className="cr-avatar-number">#{dexNumber}</span>
            <img src={pokemon?.sprites?.front_default} alt="Avatar" className="cr-avatar-img" />
          </div>
          
          {/* Nombre, Nivel y Badges */}
          <div className="cr-header-info">
            <h2 className="cr-sheet-name">{name}</h2>
            <span className="cr-sheet-level">Nivel 15</span>
            <div className="cr-sheet-badges">
              <div className="cr-badge cr-badge--quality">
                <span className="cr-badge__label">CALIDAD</span>
                <span className="cr-badge__value">{species?.is_legendary ? 'Legendaria' : (species?.is_mythical ? 'Mítica' : 'Común')}</span>
              </div>
              <div className="cr-badge cr-badge--type">
                <span className="cr-badge__label">TIPO</span>
                <span className="cr-badge__value" style={{ textTransform: 'capitalize' }}>
                  {pokemon?.types?.[0]?.type?.name || 'Tropa'}
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* Tabs de Navegación (Restaurado a la parte superior) */}
        <nav className="tabs" role="tablist" aria-label="Secciones de la ficha">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              id={`tab-${tab.id}`}
              role="tab"
              aria-selected={activeTab === tab.id}
              className={`tab-btn ${activeTab === tab.id ? 'tab-btn--active' : ''}`}
              onClick={() => handleTabChange(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        {/* Contenido del tab */}
        <div className="cr-tab-content">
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
            <div className="cr-tab-scroll-area">
              <div hidden={activeTab !== 'info'}>
                <InfoTab pokemon={pokemon} species={species} />
              </div>
              <div hidden={activeTab !== 'combat'}>
                <CombatTab pokemon={pokemon} />
              </div>
              <div hidden={activeTab !== 'evolution'}>
                <EvolutionTab
                  evolutionSteps={evolutionSteps}
                  onSpriteChange={handleSpriteChange}
                  isActive={activeTab === 'evolution'}
                />
              </div>
              <div hidden={activeTab !== 'lore'}>
                <LoreTab species={species} />
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default PokemonSheet;
