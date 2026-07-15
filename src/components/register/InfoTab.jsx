import React from 'react';
import InfoTabFull from './InfoTabFull';

function InfoTab({ pokemon, species }) {
  return (
    <div style={{ padding: '0 0.5rem' }}>
      <InfoTabFull pokemon={pokemon} species={species} />
    </div>
  );
}

export default InfoTab;
