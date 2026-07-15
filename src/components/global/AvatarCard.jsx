import React from 'react';
import styles from '../../styles/components/global/AvatarCard.module.css';

/**
 * Componente global de AvatarCard
 * Muestra el marco, la imagen del sprite del pokemon con efecto de zoom
 * y el badge del ID en la esquina superior izquierda.
 *
 * @param {{ id: string|number }} props
 */
function AvatarCard({ id }) {
  if (!id) return null;
  const dexNumber = String(id).padStart(3, '0');
  const spriteUrl = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`;

  return (
    <div className="relative inline-block">
      <div className={styles.avatarFrame}>
        <img src={spriteUrl} alt={`Avatar #${dexNumber}`} className={styles.avatarImg} loading="lazy" />
      </div>
      <span className={styles.avatarNumber}>#{dexNumber}</span>
    </div>
  );
}

export default AvatarCard;
