import React from 'react';
import VariationsTabFull from './VariationsTabFull';

/**
 * VariationsTab — Tab "Variaciones" de la ficha técnica.
 * Renderiza el componente completo de variaciones en el modal.
 *
 * @param {{
 *   species: Object,
 *   onHeroDataChange: (data: Object) => void,
 * }} props
 */
function VariationsTab({ species, onHeroDataChange, isActive, pokemonName }) {
  return (
    <div style={{ padding: '0 0.5rem' }}>
      <VariationsTabFull 
        species={species}
        onHeroDataChange={onHeroDataChange}
        isActive={isActive}
        pokemonName={pokemonName}
      />
    </div>
  );
}

export default VariationsTab;
