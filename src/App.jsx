import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import TopBar from './components/layout/TopBar';
import TopBarSecondLevel from './components/layout/TopBarSecondLevel';
import SearchBarWithFilters from './components/layout/SearchBarWithFilters';
import Footer from './components/layout/Footer';
import usePokemons from './hooks/usePokemons';
import useClickOutside from './hooks/useClickOutside';
import PokemonCard from './components/PokemonCard';
import Modal from './components/modals/Modal';
import PokemonSheet from './components/shared/PokemonSheet';

const FILTER_CATEGORIES = [
  {
    title: 'Elementales',
    types: [
      { id: 'fire', label: 'Fuego', color: '#e63946' },
      { id: 'water', label: 'Agua', color: '#457b9d' },
      { id: 'grass', label: 'Planta', color: '#2a9d8f' },
      { id: 'electric', label: 'Eléctrico', color: '#e9c46a' },
      { id: 'ice', label: 'Hielo', color: '#90e0ef' },
      { id: 'dragon', label: 'Dragón', color: '#4c516d' }
    ]
  },
  {
    title: 'Físicos / Naturales',
    types: [
      { id: 'normal', label: 'Normal', color: '#a8a77a' },
      { id: 'fighting', label: 'Lucha', color: '#c22e28' },
      { id: 'flying', label: 'Volador', color: '#a98ff3' },
      { id: 'ground', label: 'Tierra', color: '#e2bf65' },
      { id: 'rock', label: 'Roca', color: '#b6a136' },
      { id: 'bug', label: 'Bicho', color: '#a6b91a' },
      { id: 'poison', label: 'Veneno', color: '#a33ea1' },
      { id: 'steel', label: 'Acero', color: '#b7b7ce' }
    ]
  },
  {
    title: 'Místicos / Especiales',
    types: [
      { id: 'psychic', label: 'Psíquico', color: '#f95587' },
      { id: 'ghost', label: 'Fantasma', color: '#735797' },
      { id: 'dark', label: 'Siniestro', color: '#705746' },
      { id: 'fairy', label: 'Hada', color: '#d685ad' }
    ]
  }
];

/**
 * App — Pantalla principal (Home).
 * Muestra el grid de PokémonCards con soporte para filtros y búsqueda.
 */
function App() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilters, setActiveFilters] = useState([]);
  const [showFilters, setShowFilters] = useState(false);
  const [modalPokemon, setModalPokemon] = useState(null);

  // Hook para cerrar el dropdown si se hace clic fuera
  const searchContainerRef = useClickOutside(() => setShowFilters(false));

  const {
    pokemonList,
    loading,
    error,
    currentPage,
    totalPages,
    nextPage,
    prevPage,
  } = usePokemons({ searchQuery, typeFilters: activeFilters });

  function handleSelectPokemon(pokemon) {
    // Requisito: Modal solo para Bulbasaur
    if (pokemon.id === 1) {
      setModalPokemon(pokemon);
      return;
    }

    const currentIndex = pokemonList.findIndex((p) => p.id === pokemon.id);
    navigate(`/pokemon/${pokemon.id}`, {
      state: { pokemon, pokemonList, currentIndex },
    });
  }

  function handleToggleFilter(filter) {
    setActiveFilters(prev => {
      const exists = prev.find(f => f.id === filter.id);
      if (exists) return prev.filter(f => f.id !== filter.id);
      return [...prev, filter];
    });
  }

  const breadcrumb = [
    { label: 'Inicio', onClick: () => {} },
    { label: 'Catálogo de Pokémon' }
  ];

  const searchSlot = (
    <div style={{ position: 'relative', flex: 1, display: 'flex' }} ref={searchContainerRef}>
      <SearchBarWithFilters
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        activeFilters={activeFilters}
        onRemoveFilter={(id) => setActiveFilters(prev => prev.filter(f => f.id !== id))}
        onFilterClick={() => setShowFilters(!showFilters)}
        placeholder="Buscar Pokémon..."
      />
      
      {/* Dropdown de filtros estructurado en columnas */}
      {showFilters && (
        <div className="type-filter-dropdown">
          {FILTER_CATEGORIES.map(category => (
            <div key={category.title} className="filter-category">
              <h4 className="filter-category__title">{category.title}</h4>
              <ul className="filter-category__list">
                {category.types.map(f => {
                  const isActive = activeFilters.some(active => active.id === f.id);
                  return (
                    <li key={f.id}>
                      <button
                        className={`type-filter-btn ${isActive ? 'type-filter-btn--active' : ''}`}
                        style={isActive ? { '--chip-color': f.color } : {}}
                        onClick={() => handleToggleFilter(f)}
                      >
                        {f.label}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="app">
      {/* ── TopBars (Fuera del main-content para 100% width) ────────── */}
      <TopBar showLogo title="Pokédex" />
      <TopBarSecondLevel 
        breadcrumb={breadcrumb}
        title="Catálogo"
        searchSlot={searchSlot}
      />

      <main className="main-content">
        {/* ── Estado de carga ─────────────────────────────────────────── */}
        {loading && (
          <div className="state-center" role="status" aria-live="polite">
            <div className="loader" aria-hidden="true" />
            <p>Buscando Pokémon…</p>
          </div>
        )}

        {/* ── Error ───────────────────────────────────────────────────── */}
        {!loading && error && (
          <div className="state-center">
            <div className="error-box" role="alert">
              <strong>¡Algo salió mal!</strong>
              {error}
            </div>
          </div>
        )}

        {/* ── Empty State ─────────────────────────────────────────────── */}
        {!loading && !error && pokemonList.length === 0 && (
           <div className="state-center empty-state">
             <img 
               src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10199.png" 
               alt="Pikachu Gigamax" 
               className="empty-state__image"
             />
             <h3>Sin resultados</h3>
             <p>No se encontraron Pokémon con los filtros actuales.</p>
           </div>
        )}

        {/* ── Grid de tarjetas ────────────────────────────────────────── */}
        {!loading && !error && pokemonList.length > 0 && (
          <ul className="pokemon-grid" aria-label="Lista de Pokémon">
            {pokemonList.map((pokemon) => (
              <li key={pokemon.id}>
                <PokemonCard
                  pokemon={pokemon}
                  onSelect={handleSelectPokemon}
                />
              </li>
            ))}
          </ul>
        )}

        {/* ── Paginación (sticky bottom) ──────────────────────────────── */}
        {!loading && !error && pokemonList.length > 0 && (
          <nav className="pagination" aria-label="Paginación">
            <button
              id="btn-prev-page"
              className="btn-page"
              onClick={prevPage}
              disabled={loading || currentPage === 1}
              aria-label="Página anterior"
            >
              ← Anterior
            </button>

            <span className="pagination__info">
              Pág. <span>{currentPage}</span> / {totalPages || '…'}
            </span>

            <button
              id="btn-next-page"
              className="btn-page"
              onClick={nextPage}
              disabled={loading || currentPage === totalPages}
              aria-label="Página siguiente"
            >
              Siguiente →
            </button>
          </nav>
        )}
      </main>

      {/* ── Footer ──────────────────────────────────────────────────── */}
      <Footer showVersion showApiCredit />

      {/* ── Modal de Ficha Técnica ──────────────────────────────────── */}
      <Modal isOpen={!!modalPokemon} onClose={() => setModalPokemon(null)}>
        {modalPokemon && <PokemonSheet pokemon={modalPokemon} />}
      </Modal>
    </div>
  );
}

export default App;