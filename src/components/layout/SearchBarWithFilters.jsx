/**
 * SearchBarWithFilters — Barra de búsqueda avanzada con soporte para etiquetas (chips) de filtros.
 *
 * @param {{
 *   searchValue: string,
 *   onSearchChange: (val: string) => void,
 *   activeFilters: Array<{ id: string, label: string, color?: string }>,
 *   onRemoveFilter: (id: string) => void,
 *   onFilterClick: () => void,
 *   placeholder?: string,
 * }} props
 */
function SearchBarWithFilters({
  searchValue,
  onSearchChange,
  activeFilters = [],
  onRemoveFilter,
  onFilterClick,
  placeholder = "Buscar..."
}) {
  return (
    <div className="search-filters-wrapper">
      {/* Botón de Filtros */}
      <button 
        className="search-filters__btn" 
        onClick={onFilterClick}
        aria-label="Abrir filtros"
        title="Filtros"
      >
        {/* Ícono de embudo (SVG simple) */}
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="16" height="16">
          <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon>
        </svg>
      </button>

      {/* Contenedor de Búsqueda y Chips */}
      <div className="search-filters__input-container">
        {/* Chips de filtros activos */}
        {activeFilters.map(filter => (
          <span 
            key={filter.id} 
            className="filter-chip"
            style={filter.color ? { '--chip-color': filter.color } : {}}
          >
            {filter.label}
            <button 
              className="filter-chip__remove" 
              onClick={() => onRemoveFilter(filter.id)}
              aria-label={`Remover filtro ${filter.label}`}
            >
              &times;
            </button>
          </span>
        ))}

        {/* Input de texto real */}
        <input
          type="text"
          className="search-filters__input"
          placeholder={activeFilters.length > 0 ? "" : placeholder}
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
        />

        {/* Lupa (botón buscar) */}
        <div className="search-filters__icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="16" height="16">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
        </div>
      </div>
    </div>
  );
}

export default SearchBarWithFilters;
