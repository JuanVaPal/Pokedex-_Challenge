import React from 'react';
import EvolutionTabFull from './EvolutionTabFull';

function EvolutionTab({ evolutionSteps, onHeroDataChange, isActive, pokemonName }) {
  return (
    <div style={{ padding: '0 0.5rem' }}>
      <EvolutionTabFull 
        evolutionSteps={evolutionSteps}
        onHeroDataChange={onHeroDataChange}
        isActive={isActive}
        pokemonName={pokemonName}
      />
    </div>
  );
}

export default EvolutionTab;
