import React from 'react';
import { Heart, Sword, Shield, Zap, ZapOff, ShieldAlert, Weight, Ruler, Sparkles } from 'lucide-react';
import StatsRadarChart from '../global/StatsRadarChart';
import styles from '../../styles/components/register/InfoTab.module.css';

/**
 * InfoTab — Tab de estadísticas base inspirado en cartas de Clash Royale,
 * usado en el Modal.
 */
function InfoTab({ pokemon }) {
  if (!pokemon) return null;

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
    <div className={styles.infoTab} style={{ padding: '0 0.5rem' }}>
      
      {}
      <div className={styles.statsPhysical}>
        <div className={styles.statBox}>
          <div className={styles.statHeader}>
            <Sparkles size={11} className={styles.statHeaderIcon} />
            <span className={styles.statLabel}>Exp Base</span>
          </div>
          <div className={styles.statValue}>{exp}</div>
        </div>

        <div className={styles.statBox}>
          <div className={styles.statHeader}>
            <Weight size={11} className={styles.statHeaderIcon} />
            <span className={styles.statLabel}>Peso</span>
          </div>
          <div className={styles.statValue}>{weight} kg</div>
        </div>

        <div className={styles.statBox}>
          <div className={styles.statHeader}>
            <Ruler size={11} className={styles.statHeaderIcon} />
            <span className={styles.statLabel}>Altura</span>
          </div>
          <div className={styles.statValue}>{height} m</div>
        </div>
      </div>

      {}
      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statCardIcon} style={{ color: '#ff4757' }}>
            <Heart size={20} />
          </div>
          <div className={styles.statCardInfo}>
            <span className={styles.statCardLabel}>Puntos de vida</span>
            <span className={styles.statCardValue}>{hp}</span>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statCardIcon} style={{ color: '#ffa502' }}>
            <Sword size={20} />
          </div>
          <div className={styles.statCardInfo}>
            <span className={styles.statCardLabel}>Ataque</span>
            <span className={styles.statCardValue}>{attack}</span>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statCardIcon} style={{ color: '#1e90ff' }}>
            <Shield size={20} />
          </div>
          <div className={styles.statCardInfo}>
            <span className={styles.statCardLabel}>Defensa</span>
            <span className={styles.statCardValue}>{defense}</span>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statCardIcon} style={{ color: '#ff6348' }}>
            <Zap size={20} />
          </div>
          <div className={styles.statCardInfo}>
            <span className={styles.statCardLabel}>Ataq. Especial</span>
            <span className={styles.statCardValue}>{spAttack}</span>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statCardIcon} style={{ color: '#747d8c' }}>
            <ShieldAlert size={20} />
          </div>
          <div className={styles.statCardInfo}>
            <span className={styles.statCardLabel}>Def. Especial</span>
            <span className={styles.statCardValue}>{spDefense}</span>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statCardIcon} style={{ color: '#2ed573' }}>
            <ZapOff size={20} />
          </div>
          <div className={styles.statCardInfo}>
            <span className={styles.statCardLabel}>Velocidad</span>
            <span className={styles.statCardValue}>{speed}</span>
          </div>
        </div>
      </div>

      {}
      <div style={{ marginTop: '0', width: '100%', display: 'flex', justifyContent: 'center' }}>
        <StatsRadarChart stats={pokemon.stats} />
      </div>

    </div>
  );
}

export default InfoTab;
