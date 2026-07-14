/**
 * TypeBadge — Badge de tipo de Pokémon reutilizable.
 * Extrae la lógica duplicada de PokemonCard para ser usada también en PokemonRegister.
 *
 * @param {{ typeName: string, size?: 'sm' | 'md' }} props
 */
const TYPE_COLORS = {
  fire: '#f97316', water: '#3b82f6', grass: '#22c55e', electric: '#facc15',
  psychic: '#ec4899', ice: '#67e8f9', dragon: '#7c3aed', dark: '#374151',
  normal: '#9ca3af', fighting: '#b45309', flying: '#818cf8', poison: '#a855f7',
  ground: '#d97706', rock: '#78716c', bug: '#84cc16', ghost: '#6366f1',
  steel: '#64748b', fairy: '#f9a8d4',
};

function TypeBadge({ typeName, size = 'sm' }) {
  if (!typeName) return null;
  return (
    <span
      className={`type-badge type-badge--${size}`}
      style={{ '--badge-color': TYPE_COLORS[typeName] ?? '#555' }}
    >
      {typeName}
    </span>
  );
}

export { TYPE_COLORS };
export default TypeBadge;
