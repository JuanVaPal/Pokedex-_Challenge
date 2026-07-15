import TypeBadge, { TYPE_CONFIG } from './global/TypeBadge';
import { Weight, Ruler, Sparkles } from 'lucide-react';
import styles from './PokemonCard.module.css';
import pokeballImg from '../assets/Logo_pokemon.png';

/**
 * PokemonCard — tarjeta visual refactorizada con el diseño "E-commerce" de Flowbite.
 *
 * @param {{ pokemon: Object, onSelectModal: (pokemon: Object) => void, onSelectFull: (pokemon: Object) => void }} props
 */
function PokemonCard({ pokemon, onSelectModal, onSelectFull }) {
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

  const types = Array.isArray(pokemon.types) ? pokemon.types : [];
  const weight = pokemon.weight != null ? (pokemon.weight / 10).toFixed(1) : '—';
  const height = pokemon.height != null ? (pokemon.height / 10).toFixed(1) : '—';
  const exp = pokemon.base_experience ?? '—';

  const mainTypeName = types[0]?.type?.name || 'normal';
  const typeColor = TYPE_CONFIG[mainTypeName]?.color || '#9ca3af';

  return (
    <div 
      className={`rounded-2xl border border-white/10 p-6 shadow-md h-full flex flex-col relative overflow-hidden transition-all duration-300 ${styles.card}`}
      style={{ 
        backgroundColor: typeColor,
        background: `linear-gradient(135deg, ${typeColor} 0%, ${typeColor}cc 100%)`
      }}
    >
      {/* Pokeball watermark logo */}
      <div className={styles.pokeballWatermark}>
        <img 
          src={pokeballImg} 
          alt="Pokeball watermark" 
          className={styles.pokeballImage} 
        />
      </div>

      {/* Contenedor de Imagen */}
      <div className={`h-40 w-full relative flex items-center justify-center overflow-visible z-10 ${styles.imageContainer}`}>
        {/* ID posicionado arriba a la izquierda, por debajo del z-index de la imagen */}
        <span 
          className="absolute left-0 z-0 text-4xl font-black tracking-tighter select-none opacity-90"
          style={{ color: '#ffd700', top: '-1rem' }}
        >
          #{dexNumber}
        </span>
        
        {sprite ? (
          <>
            <img
              className={`${styles.sprite} ${styles.spriteBase} absolute w-28 h-28 object-contain z-10`}
              src={sprite}
              alt={`Sprite de ${name}`}
              loading="lazy"
            />
            <img
              className={`${styles.sprite} ${styles.spriteHover} absolute w-28 h-28 object-contain z-20`}
              src={showdownSprite}
              alt={`Sprite animado de ${name}`}
              loading="lazy"
            />
          </>
        ) : (
          <div className="text-white/40 text-3xl font-bold z-10" aria-hidden="true">
            ?
          </div>
        )}
      </div>

      {/* Título + Badges Centrados */}
      <div className="pt-2 flex flex-col items-center text-center gap-2 mb-4 z-10">
        <h3 className="text-2xl font-black leading-tight text-white tracking-tight">
          {name}
        </h3>
        <div className="flex gap-2 flex-wrap justify-center">
          {types.map(({ type }) => (
            <TypeBadge key={type.name} typeName={type.name} small inverted />
          ))}
        </div>
      </div>

      {/* Zona de Información Básica en Grid */}
      <div className={`${styles.infoGrid} z-10`}>
        <div className={styles.infoCol}>
          <div className="flex items-center gap-1 mb-1 justify-center text-slate-800">
            <Weight size={13} />
            <span className={styles.infoLabel}>Peso</span>
          </div>
          <span className={styles.infoValue}>{weight} kg</span>
        </div>

        <div className={styles.infoCol}>
          <div className="flex items-center gap-1 mb-1 justify-center text-slate-800">
            <Ruler size={13} />
            <span className={styles.infoLabel}>Altura</span>
          </div>
          <span className={styles.infoValue}>{height} m</span>
        </div>

        <div className={`${styles.infoCol} ${styles.infoColFull}`}>
          <div className="flex items-center gap-1 mb-1 justify-center text-slate-800">
            <Sparkles size={13} />
            <span className={styles.infoLabel}>Exp. Base</span>
          </div>
          <span className={styles.infoValue}>{exp}</span>
        </div>
      </div>

      {/* Sección de Botones con fila y margen */}
      <div className={`${styles.buttonRow} z-10 mt-auto`}>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onSelectModal?.(pokemon);
          }}
          type="button"
          className={styles.btnSecondary}
        >
          Detalles Grales
        </button>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onSelectFull?.(pokemon);
          }}
          type="button"
          className={styles.btnPrimary}
        >
          Ficha Técnica
        </button>
      </div>
    </div>
  );
}

export default PokemonCard;
