import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import TopBar from '../components/layout/TopBar';
import TopBarSecondLevel from '../components/layout/TopBarSecondLevel';
import SearchBarWithFilters from '../components/global/SearchBarWithFilters';
import Footer from '../components/layout/Footer';
import Pagination from '../components/layout/Pagination';
import usePokemons from '../features/catalog/usePokemons';
import usePokemonTypes from '../features/catalog/usePokemonTypes';
import PokemonCard from '../components/global/PokemonCard';
import Modal from '../components/modals/Modal';
import PokemonSheet from '../components/modals/PokemonSheet';
import styles from '../styles/screens/Catalog.module.css';

/**
 * App — Pantalla principal (Home).
 * Muestra el grid de PokémonCards con soporte para filtros y búsqueda.
 */
function Catalog() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState(location.state?.searchQuery || '');
  const [activeFilters, setActiveFilters] = useState(location.state?.activeFilters || []);

  const { categories } = usePokemonTypes();

  useEffect(() => {
    if (location.state?.searchQuery !== undefined) {
      setSearchQuery(location.state.searchQuery);
    }
    if (location.state?.activeFilters !== undefined) {
      setActiveFilters(location.state.activeFilters);
    }
  }, [location.state?.searchQuery, location.state?.activeFilters]);
  const [modalPokemon, setModalPokemon] = useState(null);

  const {
    pokemonList,
    loading,
    error,
    currentPage,
    totalPages,
    nextPage,
    prevPage,
  } = usePokemons({ searchQuery, typeFilters: activeFilters });

  function handleToggleFilter(filterObj) {
    setActiveFilters(prev => {
      const exists = prev.some(f => f.id === filterObj.id);
      if (exists) return prev.filter(f => f.id !== filterObj.id);
      return [...prev, filterObj];
    });
  }

  function handleSelectModal(pokemon) {
    setModalPokemon(pokemon);
  }

  function handleSelectFull(pokemon) {
    const currentIndex = pokemonList.findIndex((p) => p.id === pokemon.id);
    navigate(`/pokemon/${pokemon.id}`, {
      state: { pokemon, pokemonList, currentIndex },
    });
  }

  const breadcrumb = [
    { label: 'Inicio', onClick: () => {} },
    { label: 'Catálogo de Pokémon' }
  ];

  const searchSlot = (
    <div style={{ position: 'relative', flex: 1, display: 'flex' }}>
      <SearchBarWithFilters
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        activeFilters={activeFilters}
        onToggleFilter={handleToggleFilter}
        onRemoveFilter={(id) => setActiveFilters(prev => prev.filter(f => f.id !== id))}
        filterCategories={categories}
        placeholder="Buscar Pokémon..."
      />
    </div>
  );

  return (
    <div className={styles.app}>
      <TopBar showLogo title="Pokédex" />
      <TopBarSecondLevel 
        breadcrumb={breadcrumb}
        title="Catálogo"
        searchSlot={searchSlot}
      />

      <main className={styles.mainContent}>
        {loading && (
          <div className={styles.stateCenter} role="status" aria-live="polite">
            <div className={styles.loader} aria-hidden="true" />
            <p>Buscando Pokémon…</p>
          </div>
        )}

        {!loading && error && (
          <div className={styles.stateCenter}>
            <div className={styles.errorBox} role="alert">
              <strong>¡Algo salió mal!</strong>
              {error}
            </div>
          </div>
        )}

        {!loading && !error && pokemonList.length === 0 && (
           <div className={`${styles.stateCenter} ${styles.emptyState}`}>
             <img 
               src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10199.png" 
               alt="Pikachu Gigamax" 
               className={styles.emptyStateImage}
             />
             <h3>Sin resultados</h3>
             <p>No se encontraron Pokémon con los filtros actuales.</p>
           </div>
        )}

        {!loading && !error && pokemonList.length > 0 && (
          <ul className={styles.pokemonGrid} aria-label="Lista de Pokémon">
            {pokemonList.map((pokemon) => (
              <li key={pokemon.id}>
                <PokemonCard
                  pokemon={pokemon}
                  onSelectModal={handleSelectModal}
                  onSelectFull={handleSelectFull}
                />
              </li>
            ))}
          </ul>
        )}

        {!loading && !error && pokemonList.length > 0 && (
          <div style={{ position: 'fixed', bottom: '2rem', left: '50%', transform: 'translateX(-50%)', zIndex: 100, pointerEvents: 'auto' }}>
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPrevPage={prevPage}
              onNextPage={nextPage}
              disabled={loading}
            />
          </div>
        )}

      </main>

      <Footer showVersion showApiCredit />

      <Modal isOpen={!!modalPokemon} onClose={() => setModalPokemon(null)}>
        {modalPokemon && (
          <PokemonSheet 
            pokemon={modalPokemon} 
            onClose={() => setModalPokemon(null)} 
          />
        )}
      </Modal>
    </div>
  );
}

export default Catalog;