import { Heart, Sword, Shield, Zap, ZapOff, ShieldAlert } from 'lucide-react';

/**
 * InfoTab — Tab de estadísticas base inspirado en cartas de Clash Royale.
 */
function InfoTab({ pokemon, species }) {
  if (!pokemon) return null;

  // Extraer stats
  const getStat = (name) => pokemon.stats?.find(s => s.stat.name === name)?.base_stat || 0;
  
  const hp = getStat('hp');
  const attack = getStat('attack');
  const defense = getStat('defense');
  const spAttack = getStat('special-attack');
  const spDefense = getStat('special-defense');
  const speed = getStat('speed');

  const weight = pokemon.weight != null ? (pokemon.weight / 10).toFixed(1) : '—';
  const height = pokemon.height != null ? (pokemon.height / 10).toFixed(1) : '—';
  const exp = pokemon.base_experience ?? '—';

  return (
    <div className="info-tab">
      <div className="cr-stats-grid">
        {/* Fila 1 */}
        <div className="cr-stat-card">
          <div className="cr-stat-card__icon" style={{ color: '#ff4757' }}>
            <Heart size={20} />
          </div>
          <div className="cr-stat-card__info">
            <span className="cr-stat-card__label">Puntos de vida</span>
            <span className="cr-stat-card__value">
              {hp} <span className="cr-stat-card__buff">+{Math.floor(hp * 0.1)}</span>
            </span>
          </div>
        </div>

        <div className="cr-stat-card">
          <div className="cr-stat-card__icon" style={{ color: '#ffa502' }}>
            <Sword size={20} />
          </div>
          <div className="cr-stat-card__info">
            <span className="cr-stat-card__label">Ataque</span>
            <span className="cr-stat-card__value">
              {attack} <span className="cr-stat-card__buff">+{Math.floor(attack * 0.15)}</span>
            </span>
          </div>
        </div>

        {/* Fila 2 */}
        <div className="cr-stat-card">
          <div className="cr-stat-card__icon" style={{ color: '#1e90ff' }}>
            <Shield size={20} />
          </div>
          <div className="cr-stat-card__info">
            <span className="cr-stat-card__label">Defensa</span>
            <span className="cr-stat-card__value">
              {defense}
            </span>
          </div>
        </div>

        <div className="cr-stat-card">
          <div className="cr-stat-card__icon" style={{ color: '#ff6348' }}>
            <Zap size={20} />
          </div>
          <div className="cr-stat-card__info">
            <span className="cr-stat-card__label">Ataque Especial</span>
            <span className="cr-stat-card__value">
              {spAttack}
            </span>
          </div>
        </div>

        {/* Fila 3 */}
        <div className="cr-stat-card">
          <div className="cr-stat-card__icon" style={{ color: '#747d8c' }}>
            <ShieldAlert size={20} />
          </div>
          <div className="cr-stat-card__info">
            <span className="cr-stat-card__label">Defensa Especial</span>
            <span className="cr-stat-card__value">
              {spDefense}
            </span>
          </div>
        </div>

        <div className="cr-stat-card">
          <div className="cr-stat-card__icon" style={{ color: '#2ed573' }}>
            <ZapOff size={20} />
          </div>
          <div className="cr-stat-card__info">
            <span className="cr-stat-card__label">Velocidad</span>
            <span className="cr-stat-card__value">
              {speed > 100 ? 'Alta' : speed > 60 ? 'Media' : 'Baja'}
            </span>
          </div>
        </div>
      </div>

      <div className="cr-stats-physical">
        <div className="cr-stat-box cr-stat-box--physical">
          <div className="cr-stat-header">
            <span className="cr-stat-label">Exp Base</span>
          </div>
          <div className="cr-stat-value">{exp}</div>
        </div>

        <div className="cr-stat-box cr-stat-box--physical">
          <div className="cr-stat-header">
            <span className="cr-stat-label">Peso</span>
          </div>
          <div className="cr-stat-value">{weight} kg</div>
        </div>

        <div className="cr-stat-box cr-stat-box--physical">
          <div className="cr-stat-header">
            <span className="cr-stat-label">Altura</span>
          </div>
          <div className="cr-stat-value">{height} m</div>
        </div>
      </div>
    </div>
  );
}

export default InfoTab;
