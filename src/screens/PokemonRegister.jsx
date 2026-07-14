import { useNavigate } from 'react-router-dom';
import TopBar from '../components/layout/TopBar';
import TopBarSecondLevel from '../components/layout/TopBarSecondLevel';
import Footer from '../components/layout/Footer';
import PokemonSheet from '../components/shared/PokemonSheet';

/**
 * PokemonRegister — Pantalla de ficha técnica detallada de un Pokémon.
 *
 * Recibe el objeto `pokemon` base (ya cargado desde el grid) via
 * React Router location state para no duplicar fetches.
 *
 * @param {{ pokemon: Object, pokemonList: Object[], currentIndex: number }} props
 */
function PokemonRegister({ pokemon, pokemonList = [], currentIndex = 0 }) {
  const navigate = useNavigate();

  const name = pokemon?.name
    ? pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1)
    : '???';
  const dexNumber = pokemon?.id ? String(pokemon.id).padStart(3, '0') : '???';

  // Navegación entre registros
  const hasPrev  = currentIndex > 0;
  const hasNext  = currentIndex < pokemonList.length - 1;

  function goToPrev() {
    if (hasPrev) navigate(`/pokemon/${pokemonList[currentIndex - 1].id}`, {
      state: { pokemon: pokemonList[currentIndex - 1], pokemonList, currentIndex: currentIndex - 1 },
    });
  }

  function goToNext() {
    if (hasNext) navigate(`/pokemon/${pokemonList[currentIndex + 1].id}`, {
      state: { pokemon: pokemonList[currentIndex + 1], pokemonList, currentIndex: currentIndex + 1 },
    });
  }

  return (
    <div className="register-screen">
      {/* ── TopBar nivel 1 ──────────────────────────────────────────── */}
      <TopBar showLogo title="Pokédex" />

      {/* ── TopBar nivel 2 ──────────────────────────────────────────── */}
      <TopBarSecondLevel
        breadcrumb={[
          { label: 'Inicio', onClick: () => navigate('/') },
          { label: name },
        ]}
        title={name}
        registerNavigator={{
          label: `#${dexNumber}`,
          onPrev: goToPrev,
          onNext: goToNext,
          hasPrev,
          hasNext,
        }}
      />

      {/* ── Contenido Principal (Ficha) ─────────────────────────────── */}
      <div className="main-content">
        <PokemonSheet pokemon={pokemon} />
      </div>

      {/* ── Footer ──────────────────────────────────────────────────── */}
      <Footer showApiCredit />
    </div>
  );
}

export default PokemonRegister;
