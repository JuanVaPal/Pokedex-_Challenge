import { TYPE_COLORS } from './shared/TypeBadge';

/**
 * PokemonCard — tarjeta visual con sprite, tipos, exp, peso y altura.
 * Al hacer clic llama a `onSelect(pokemon)` para navegar a la ficha.
 *
 * @param {{ pokemon: Object, onSelect: (pokemon: Object) => void }} props
 */
function PokemonCard({ pokemon, onSelect }) {
  if (!pokemon || typeof pokemon !== 'object') return null;

  const name = pokemon.name
    ? pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1)
    : '???';

  const dexNumber = pokemon.id ? String(pokemon.id).padStart(3, '0') : '???';

  const sprite =
    pokemon.sprites?.other?.['official-artwork']?.front_default ??
    pokemon.sprites?.front_default ??
    null;

  const showdownSprite = 
    pokemon.sprites?.other?.showdown?.front_default ?? sprite;

  const types  = Array.isArray(pokemon.types)  ? pokemon.types  : [];
  const weight = pokemon.weight != null ? (pokemon.weight / 10).toFixed(1) : '—';
  const height = pokemon.height != null ? (pokemon.height / 10).toFixed(1) : '—';
  const exp    = pokemon.base_experience ?? '—';

  return (
    <article
      className="pokemon-card"
      onClick={() => onSelect?.(pokemon)}
      role="button"
      tabIndex={0}
      aria-label={`Ver ficha de ${name}`}
      onKeyDown={(e) => e.key === 'Enter' && onSelect?.(pokemon)}
    >
      {/* N.º Pokédex */}
      <span className="pokemon-card__number">#{dexNumber}</span>

      {/* Sprites (Normal y Hover 3D) */}
      <div className="pokemon-card__image-container">
        {sprite ? (
          <>
            <img
              className="pokemon-card__sprite pokemon-card__sprite--base"
              src={sprite}
              alt={`Sprite de ${name}`}
              loading="lazy"
              width={120}
              height={120}
            />
            <img
              className="pokemon-card__sprite pokemon-card__sprite--hover"
              src={showdownSprite}
              alt={`Sprite animado de ${name}`}
              loading="lazy"
              width={120}
              height={120}
            />
          </>
        ) : (
          <div className="pokemon-card__no-sprite" aria-hidden="true">?</div>
        )}
      </div>

      {/* Nombre */}
      <h2 className="pokemon-card__name">{name}</h2>

      {/* Tipos */}
      <ul className="pokemon-card__types" aria-label="Tipos">
        {types.map(({ type }) => (
          <li
            key={type.name}
            className="type-badge"
            style={{ '--badge-color': TYPE_COLORS[type.name] ?? '#555' }}
          >
            {type.name}
          </li>
        ))}
      </ul>

      {/* Estadísticas rápidas */}
      <dl className="pokemon-card__stats">
        <div className="stat-item">
          <span className="stat-item__value">{exp}</span>
          <span className="stat-item__label">EXP base</span>
        </div>
        <div className="stat-item">
          <span className="stat-item__value">{weight} kg</span>
          <span className="stat-item__label">Peso</span>
        </div>
        <div className="stat-item">
          <span className="stat-item__value">{height} m</span>
          <span className="stat-item__label">Altura</span>
        </div>
      </dl>
    </article>
  );
}

export default PokemonCard;
