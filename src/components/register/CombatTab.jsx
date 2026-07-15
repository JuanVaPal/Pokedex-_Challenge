import React from 'react';
import CombatTabFull from './CombatTabFull';

function CombatTab({ pokemon }) {
  return (
    <div style={{ padding: '0 0.5rem' }}>
      <CombatTabFull pokemon={pokemon} isModal={true} />
    </div>
  );
}

export default CombatTab;
