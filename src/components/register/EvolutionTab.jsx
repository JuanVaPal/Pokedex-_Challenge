import { useState, useEffect, useRef } from 'react';

/**
 * EvolutionTab — Tab "Evolución" de la ficha técnica.
 *
 * Muestra el árbol de evolución con sprites y condiciones.
 * El sprite 3D del héroe cambia automáticamente cada 2.5 s mediante
 * una animación crossfade, mostrando cada etapa evolutiva.
 *
 * La prop `onSpriteChange` notifica al padre (PokemonRegister) el sprite
 * activo para actualizar la imagen 3D flotante.
 *
 * @param {{
 *   evolutionSteps: Array<{ name: string, sprite: string|null, evolutionDetails: Object[] }>,
 *   onSpriteChange: (sprite: string|null) => void,
 * }} props
 */

const TRIGGER_LABELS = {
  'level-up':  'Nv.',
  'use-item':  'Objeto:',
  'trade':     'Intercambio',
  'shed':      'Especial',
};

function formatEvolutionDetail(detail) {
  if (!detail) return null;
  const trigger = detail.trigger?.name ?? '';

  if (trigger === 'level-up' && detail.min_level) {
    return `Nv. ${detail.min_level}`;
  }
  if (trigger === 'level-up' && detail.min_happiness) {
    return `Felicidad ≥ ${detail.min_happiness}`;
  }
  if (trigger === 'use-item' && detail.item) {
    return `Objeto: ${detail.item.name.replace(/-/g, ' ')}`;
  }
  if (trigger === 'trade') {
    return detail.held_item
      ? `Intercambio c/ ${detail.held_item.name.replace(/-/g, ' ')}`
      : 'Intercambio';
  }
  return TRIGGER_LABELS[trigger] ?? trigger.replace(/-/g, ' ');
}

function EvolutionTab({ evolutionSteps, onSpriteChange, isActive }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [fading, setFading]           = useState(false);
  const timerRef                       = useRef(null);

  // Timer automático: avanza cada 2.5 s en bucle
  useEffect(() => {
    if (!isActive || !evolutionSteps || evolutionSteps.length <= 1) {
      clearInterval(timerRef.current);
      return;
    }

    timerRef.current = setInterval(() => {
      setFading(true);
      setTimeout(() => {
        setActiveIndex((prev) => (prev + 1) % evolutionSteps.length);
        setFading(false);
      }, 350); // duración del fade-out antes de cambiar
    }, 2500);

    return () => clearInterval(timerRef.current);
  }, [evolutionSteps, isActive]);

  // Notificar al padre cuando cambia el sprite activo
  useEffect(() => {
    if (evolutionSteps?.[activeIndex]) {
      onSpriteChange(evolutionSteps[activeIndex].sprite);
    }
  }, [activeIndex, evolutionSteps, onSpriteChange]);

  // Clic manual en un paso: cancelar timer y mostrar directamente
  function handleStepClick(index) {
    clearInterval(timerRef.current);
    setFading(true);
    setTimeout(() => {
      setActiveIndex(index);
      setFading(false);
    }, 350);
  }

  if (!evolutionSteps || evolutionSteps.length === 0) {
    return (
      <div className="evolution-tab evolution-tab--empty">
        <p>No hay datos de evolución disponibles.</p>
      </div>
    );
  }

  if (evolutionSteps.length === 1) {
    return (
      <div className="evolution-tab evolution-tab--empty">
        <p>Este Pokémon no evoluciona.</p>
      </div>
    );
  }

  return (
    <div className="evolution-tab">
      <p className="evolution-tab__hint">
        La imagen cambia automáticamente · Haz clic en una etapa para fijarla
      </p>

      <div className="evolution-chain">
        {evolutionSteps.map((step, index) => {
          const isActive = index === activeIndex;
          const condition = index > 0 ? formatEvolutionDetail(step.evolutionDetails?.[0]) : null;
          const capitalized = step.name.charAt(0).toUpperCase() + step.name.slice(1);

          return (
            <div key={step.name} className="evolution-chain__group">
              {/* Flecha + condición (excepto el primero) */}
              {index > 0 && (
                <div className="evo-arrow">
                  <span className="evo-arrow__icon">→</span>
                  {condition && (
                    <span className="evo-arrow__condition">{condition}</span>
                  )}
                </div>
              )}

              {/* Tarjeta de evolución */}
              <button
                className={`evo-step ${isActive ? 'evo-step--active' : ''}`}
                onClick={() => handleStepClick(index)}
                aria-pressed={isActive}
                aria-label={`Ver ${capitalized}`}
              >
                {step.sprite ? (
                  <img
                    src={step.sprite}
                    alt={capitalized}
                    className="evo-step__sprite"
                    width={80}
                    height={80}
                  />
                ) : (
                  <div className="evo-step__no-sprite">?</div>
                )}
                <span className="evo-step__name">{capitalized}</span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default EvolutionTab;
