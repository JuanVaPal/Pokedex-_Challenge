import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import TopBar from '../components/layout/TopBar';
import TopBarSecondLevel from '../components/layout/TopBarSecondLevel';
import SearchBarWithFilters from '../components/global/SearchBarWithFilters';
import Footer from '../components/layout/Footer';
import Pagination, { PaginationBar } from '../components/layout/Pagination';
import usePokemons from '../features/catalog/usePokemons';
import usePokemonTypes from '../features/catalog/usePokemonTypes';
import PokemonCard from '../components/global/PokemonCard';
import Modal from '../components/modals/Modal';
import PokemonSheet from '../components/modals/PokemonSheet';
import styles from '../styles/screens/Catalog.module.css';

/**
 * Catalog — Pantalla principal (Home).
 *
 * Layout de paginación en dos zonas:
 *
 *  Zona 1 — Pill flotante sticky:
 *    Wrapper de height: 0, top: calc(100vh - 80px).
 *    La pill aparece anclada 80px desde el fondo de la ventana mientras el
 *    usuario scrollea el grid. Al salir del padre (mainContent), se libera
 *    el sticky y la pill desaparece — justo cuando la barra de páginas entra
 *    en el viewport. Sus límites inferior coincide exactamente con la barra.
 *
 *  Zona 2 — Barra de páginas (PaginationBar):
 *    Elemento estático al final de mainContent. Sin fondo, integrado con el
 *    tema. Siempre por encima del Footer con margen de separación.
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
    goToPage,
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
    { label: 'Catálogo de Pokémon' },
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

  const showGrid = !loading && !error && pokemonList.length > 0;

  return (
    <div className={styles.app}>
      <TopBar showLogo title="Pokédex" />
      <TopBarSecondLevel
        breadcrumb={breadcrumb}
        title="Catálogo"
        searchSlot={searchSlot}
      />

      <main className={styles.mainContent}>

        {/* Estado: cargando */}
        {loading && (
          <div className={styles.stateCenter} role="status" aria-live="polite">
            <div className={styles.loader} aria-hidden="true" />
            <p>Buscando Pokémon…</p>
          </div>
        )}

        {/* Estado: error */}
        {!loading && error && (
          <div className={styles.stateCenter}>
            <div className={styles.errorBox} role="alert">
              <strong>¡Algo salió mal!</strong>
              {error}
            </div>
          </div>
        )}

        {/* Estado: sin resultados */}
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

        {/* Grid de Pokémon y Pill Flotante agrupados para limitar el sticky */}
        {showGrid && (
          <div style={{ paddingBottom: '0.5rem' }}>
            {/* ── Zona 1: Pill flotante sticky ──────────────────────────────────
                height: 0 + overflow: visible → no ocupa espacio en el layout.
                position: sticky; top: calc(100vh - 80px) → queda siempre 80px
                desde el fondo de la ventana mientras se scrollea el grid.
                Cuando el contenedor del grid termina, el sticky se libera.
            ──────────────────────────────────────────────────────────────────── */}
            <div className={styles.stickyPillWrapper}>
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPrevPage={prevPage}
                onNextPage={nextPage}
                disabled={loading}
              />
            </div>

            {/* Grid de Pokémon */}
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
          </div>
        )}

        {/* ── Zona 2: Barra de páginas estática ─────────────────────────────
            Sin fondo, integrada con el tema (dark/light via CSS vars).
            Siempre por encima del Footer gracias al padding-bottom en
            .mainContent. El límite inferior de la pill sticky coincide
            visualmente con el inicio de esta barra.
        ──────────────────────────────────────────────────────────────────── */}
        {showGrid && (
          <PaginationBar
            currentPage={currentPage}
            totalPages={totalPages}
            onPrevPage={prevPage}
            onNextPage={nextPage}
            onGoToPage={goToPage}
            disabled={loading}
          />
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