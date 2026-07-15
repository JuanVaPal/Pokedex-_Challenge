import React from 'react';
import { 
  Flame, Droplet, Leaf, Zap, Brain, Snowflake, 
  Orbit, Moon, Circle, Shield, Feather, Skull, 
  Mountain, Gem, Bug, Ghost, Wrench, Sparkles, HelpCircle 
} from 'lucide-react';

const TYPE_CONFIG = {
  fire:     { color: '#f97316', icon: Flame,    label: 'Fuego' },
  water:    { color: '#3b82f6', icon: Droplet,  label: 'Agua' },
  grass:    { color: '#22c55e', icon: Leaf,     label: 'Planta' },
  electric: { color: '#facc15', icon: Zap,      label: 'Eléctrico' },
  psychic:  { color: '#ec4899', icon: Brain,    label: 'Psíquico' },
  ice:      { color: '#67e8f9', icon: Snowflake,label: 'Hielo' },
  dragon:   { color: '#7c3aed', icon: Orbit,    label: 'Dragón' },
  dark:     { color: '#374151', icon: Moon,     label: 'Siniestro' },
  normal:   { color: '#9ca3af', icon: Circle,   label: 'Normal' },
  fighting: { color: '#b45309', icon: Shield,   label: 'Lucha' },
  flying:   { color: '#818cf8', icon: Feather,  label: 'Volador' },
  poison:   { color: '#a855f7', icon: Skull,    label: 'Veneno' },
  ground:   { color: '#d97706', icon: Mountain, label: 'Tierra' },
  rock:     { color: '#78716c', icon: Gem,      label: 'Roca' },
  bug:      { color: '#84cc16', icon: Bug,      label: 'Bicho' },
  ghost:    { color: '#6366f1', icon: Ghost,    label: 'Fantasma' },
  steel:    { color: '#64748b', icon: Wrench,   label: 'Acero' },
  fairy:    { color: '#f9a8d4', icon: Sparkles, label: 'Hada' },
};

import styles from '../../styles/components/global/TypeBadge.module.css';

/**
 * Etiqueta moderna estilo "pill" con borde y fondo translúcido.
 */
function TypeBadge({ typeName, small, overrideLabel, inverted, iconOnly, solid }) {
  if (!typeName) return null;
 
  const config = TYPE_CONFIG[typeName] || { color: '#999', icon: HelpCircle, label: typeName };
  const Icon = config.icon;
  const displayLabel = overrideLabel || config.label;
 
  if (iconOnly) {
    return (
      <div 
        className="flex items-center justify-center rounded-full shadow-sm"
        style={{ 
          backgroundColor: config.color, 
          color: '#fff',
          width: small ? '28px' : '40px',
          height: small ? '28px' : '40px',
          border: '2px solid rgba(255,255,255,0.2)',
          flexShrink: 0
        }}
        title={displayLabel}
      >
        <Icon size={small ? 16 : 22} strokeWidth={2.5} />
      </div>
    );
  }
 
  return (
    <div 
      className={`${styles.badge} ${small ? styles.badgeSmall : ''}`}
      style={solid ? {
        backgroundColor: config.color,
        color: '#ffffff',
        borderColor: 'rgba(255,255,255,0.2)'
      } : inverted ? {
        borderColor: 'rgba(255,255,255,0.3)',
        color: '#ffffff',
        backgroundColor: 'rgba(255,255,255,0.2)'
      } : { 
        borderColor: config.color, 
        color: config.color,
        backgroundColor: `${config.color}15` 
      }}
    >
      <Icon size={small ? 14 : 16} strokeWidth={2.5} />
      <span className={`${styles.badgeText} ${small ? styles.badgeTextSmall : ''}`}>{displayLabel}</span>
    </div>
  );
}

export { TYPE_CONFIG };
export default TypeBadge;
