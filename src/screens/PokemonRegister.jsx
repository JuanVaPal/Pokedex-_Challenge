import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import TopBar from '../components/layout/TopBar';
import TopBarSecondLevel from '../components/layout/TopBarSecondLevel';
import SearchBarWithFilters from '../components/layout/SearchBarWithFilters';
import Footer from '../components/layout/Footer';
import PokemonFullScreenSheet from '../components/shared/PokemonFullScreenSheet';
import { FILTER_CATEGORIES } from '../utils/filterConfig';
import styles from './PokemonRegister.module.css';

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
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilters, setActiveFilters] = useState([]);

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

  function handleNavigateToPokemon(newPokemon) {
    const newIndex = pokemonList.findIndex(p => p.id === newPokemon.id);
    navigate(`/pokemon/${newPokemon.id}`, {
      state: { 
        pokemon: newPokemon, 
        pokemonList, 
        currentIndex: newIndex >= 0 ? newIndex : currentIndex 
      },
    });
  }

  function handleToggleFilter(filterObj) {
    let newFilters;
    setActiveFilters(prev => {
      const exists = prev.some(f => f.id === filterObj.id);
      if (exists) {
        newFilters = prev.filter(f => f.id !== filterObj.id);
      } else {
        newFilters = [...prev, filterObj];
      }
      return newFilters;
    });
    // Navegar inmediatamente a Home con los filtros actualizados
    // Usamos setTimeout para asegurar que el estado asíncrono se refleje, o simplemente lo pasamos directamente
    setTimeout(() => {
      navigate('/', { state: { searchQuery, activeFilters: newFilters } });
    }, 0);
  }

  function handleRemoveFilter(id) {
    let newFilters;
    setActiveFilters(prev => {
      newFilters = prev.filter(f => f.id !== id);
      return newFilters;
    });
    setTimeout(() => {
      navigate('/', { state: { searchQuery, activeFilters: newFilters } });
    }, 0);
  }

  function executeSearch(query = searchQuery) {
    navigate('/', { state: { searchQuery: query, activeFilters } });
  }

  return (
    <div className={styles.registerScreen}>
      {/* ── TopBar nivel 1 ──────────────────────────────────────────── */}
      <TopBar showLogo title="Pokédex" />

      {/* ── TopBar nivel 2 ──────────────────────────────────────────── */}
      <TopBarSecondLevel
        breadcrumb={[
          { label: 'Inicio', onClick: () => navigate('/') },
          { label: name },
        ]}
        title={name}
        searchSlot={
          <div className="w-full max-w-md mx-auto hidden md:block">
            <SearchBarWithFilters
              searchValue={searchQuery}
              onSearchChange={setSearchQuery}
              onSearchSubmit={executeSearch}
              activeFilters={activeFilters}
              onToggleFilter={handleToggleFilter}
              onRemoveFilter={handleRemoveFilter}
              filterCategories={FILTER_CATEGORIES}
              placeholder="Buscar Pokémon... (Enter)"
            />
          </div>
        }
        registerNavigator={{
          label: `#${dexNumber}`,
          onPrev: goToPrev,
          onNext: goToNext,
          hasPrev,
          hasNext,
        }}
      />

      {/* ── Contenido Principal (Ficha) ─────────────────────────────── */}
      <main className={styles.sheetContainer}>
        <PokemonFullScreenSheet 
          pokemon={pokemon} 
          onNavigateToPokemon={handleNavigateToPokemon}
        />
      </main>

      {/* ── Footer ──────────────────────────────────────────────────── */}
      <Footer showApiCredit />
    </div>
  );
}

export default PokemonRegister;
