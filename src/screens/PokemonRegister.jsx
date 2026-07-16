import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import TopBar from '../components/layout/TopBar';
import TopBarSecondLevel from '../components/layout/TopBarSecondLevel';
import SearchBarWithFilters from '../components/global/SearchBarWithFilters';
import Footer from '../components/layout/Footer';
import PokemonFullScreenSheet from '../components/modals/PokemonFullScreenSheet';
import usePokemonTypes from '../features/catalog/usePokemonTypes';
import usePokemonRegister from '../features/register/usePokemonRegister';
import { getPokemonDetails } from '../services/Api';
import { getCache, setCache } from '../utils/cacheManager';
import styles from '../styles/screens/PokemonRegister.module.css';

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
  const { categories } = usePokemonTypes();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilters, setActiveFilters] = useState([]);

  const name = pokemon?.name
    ? pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1)
    : '???';
  const dexNumber = pokemon?.id ? String(pokemon.id).padStart(3, '0') : '???';

  const { evolutionSteps } = usePokemonRegister(pokemon);
  
  const step = evolutionSteps?.find(s => s.name.toLowerCase() === pokemon?.name?.toLowerCase());
  const minLvl = step?.evolutionDetails?.[0]?.min_level;
  const levelStr = pokemon ? (minLvl ? `Nivel ${minLvl}` : 'Nivel 1') : null;

  const hasPrev  = pokemon?.id > 1;
  const hasNext  = pokemon?.id < 1025; // MAX PokeAPI species

  async function fetchAndNavigate(id) {
    const url = `https://pokeapi.co/api/v2/pokemon/${id}/`;
    const cacheKey = `pokemon_detail_${id}`;
    let data = await getCache(cacheKey);
    
    if (!data) {
      try {
        data = await getPokemonDetails(url);
        await setCache(cacheKey, data);
      } catch (err) {
        console.error('Error al obtener el Pokémon:', err);
        return;
      }
    }
    
    navigate(`/pokemon/${id}`, {
      state: { pokemon: data, pokemonList, currentIndex },
    });
  }

  function goToPrev() {
    if (hasPrev) fetchAndNavigate(pokemon.id - 1);
  }

  function goToNext() {
    if (hasNext) fetchAndNavigate(pokemon.id + 1);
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
      <TopBar showLogo title="Pokédex" />

      <TopBarSecondLevel
        breadcrumb={[
          { label: 'Inicio', onClick: () => navigate('/') },
          { label: name },
        ]}
        title={name}
        level={levelStr}
        searchSlot={
          <div style={{ position: 'relative', flex: 1, display: 'flex' }} className="hidden md:flex">
            <SearchBarWithFilters
              searchValue={searchQuery}
              onSearchChange={setSearchQuery}
              onSearchSubmit={executeSearch}
              activeFilters={activeFilters}
              onToggleFilter={handleToggleFilter}
              onRemoveFilter={handleRemoveFilter}
              filterCategories={categories}
              placeholder="Buscar Pokémon..."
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

      <main className={styles.sheetContainer}>
        <PokemonFullScreenSheet 
          pokemon={pokemon} 
          onNavigateToPokemon={handleNavigateToPokemon}
        />
      </main>

      <Footer showApiCredit />
    </div>
  );
}

export default PokemonRegister;
