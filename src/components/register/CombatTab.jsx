import React from 'react';

/**
 * CombatTab — Tab "Combate" de la ficha técnica.
 * Muestra Habilidades y la tabla de movimientos aprendidos por nivel.
 *
 * @param {{ pokemon: Object }} props
 */
function CombatTab({ pokemon }) {
  if (!pokemon) return null;

  return (
    <div className="combat-tab">
      <h3 className="cr-section-title">Habilidades</h3>
      <div className="abilities-grid">
        {pokemon.abilities?.map((a) => (
          <div key={a.ability.name} className={`ability-card ${a.is_hidden ? 'ability-card--hidden' : ''}`}>
            <span className="ability-card__name">{a.ability.name.replace('-', ' ')}</span>
            {a.is_hidden && <span className="ability-card__badge">Oculta</span>}
          </div>
        ))}
      </div>

      <h3 className="cr-section-title">Movimientos (Nivel)</h3>
      <div className="moves-table-container">
        <table className="moves-table">
          <thead>
            <tr>
              <th>Nivel</th>
              <th>Movimiento</th>
            </tr>
          </thead>
          <tbody>
            {pokemon.moves
              ?.filter(m => m.version_group_details[0]?.move_learn_method.name === 'level-up')
              .map(m => ({
                name: m.move.name,
                level: m.version_group_details[0].level_learned_at
              }))
              .sort((a, b) => a.level - b.level)
              .slice(0, 15) // Limitamos a los primeros 15 para no saturar la UI
              .map((m, i) => (
                <tr key={i}>
                  <td>{m.level === 0 ? 'Base' : m.level}</td>
                  <td style={{ textTransform: 'capitalize' }}>{m.name.replace('-', ' ')}</td>
                </tr>
              ))
            }
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default CombatTab;
