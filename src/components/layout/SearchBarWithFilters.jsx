import { useState } from 'react';
import useClickOutside from '../../hooks/useClickOutside';
import styles from './SearchBarWithFilters.module.css';

/**
 * SearchBarWithFilters — Barra de búsqueda avanzada con soporte para etiquetas (chips) de filtros
 * y dropdown interactivo autogestionado.
 *
 * @param {{
 *   searchValue: string,
 *   onSearchChange: (val: string) => void,
 *   activeFilters: Array<{ id: string, label: string, color?: string }>,
 *   onToggleFilter: (filter: { id: string, label: string, color?: string }) => void,
 *   onRemoveFilter: (id: string) => void,
 *   filterCategories?: Array<{ title: string, types: Array<{id: string, label: string, color: string}> }>,
 *   placeholder?: string,
 * }} props
 */
function SearchBarWithFilters({
  searchValue,
  onSearchChange,
  activeFilters = [],
  onToggleFilter,
  onRemoveFilter,
  filterCategories = null,
  placeholder = "Buscar...",
  onSearchSubmit
}) {
  const [showFilters, setShowFilters] = useState(false);
  const containerRef = useClickOutside(() => setShowFilters(false));

  const hasFilters = filterCategories && filterCategories.length > 0;

  return (
    <div className={styles.wrapper} ref={containerRef} style={{ position: 'relative' }}>
      {/* Botón de Filtros (solo visible si hay filterCategories) */}
      {hasFilters && (
        <button 
          className={styles.btn} 
          onClick={() => setShowFilters(!showFilters)}
          aria-label="Abrir filtros"
          title="Filtros"
        >
          {/* Ícono de embudo (SVG simple) */}
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="16" height="16">
            <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon>
          </svg>
        </button>
      )}

      {/* Contenedor de Búsqueda y Chips */}
      <div className={styles.inputContainer}>
        {/* Chips de filtros activos */}
        {activeFilters.map(filter => (
          <span 
            key={filter.id} 
            className={styles.filterChip}
            style={filter.color ? { '--chip-color': filter.color } : {}}
          >
            {filter.label}
            <button 
              className={styles.filterChipRemove} 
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
          className={styles.input}
          placeholder={activeFilters.length > 0 ? "" : placeholder}
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && onSearchSubmit) {
              onSearchSubmit(e.target.value);
            }
          }}
        />

        {/* Lupa (botón buscar) */}
        <div 
          className={styles.icon} 
          onClick={() => onSearchSubmit && onSearchSubmit(searchValue)}
          style={{ cursor: onSearchSubmit ? 'pointer' : 'default' }}
          role={onSearchSubmit ? "button" : "presentation"}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="16" height="16">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
        </div>
      </div>

      {/* Dropdown de filtros estructurado en columnas */}
      {hasFilters && showFilters && (
        <div className={styles.typeFilterDropdown}>
          {filterCategories.map(category => (
            <div key={category.title} className={styles.filterCategory}>
              <h4 className={styles.filterCategoryTitle}>{category.title}</h4>
              <ul className={styles.filterCategoryList}>
                {category.types.map(f => {
                  const isActive = activeFilters.some(active => active.id === f.id);
                  return (
                    <li key={f.id}>
                      <button
                        className={`${styles.typeFilterBtn} ${isActive ? styles.typeFilterBtnActive : ''}`}
                        style={isActive ? { '--chip-color': f.color } : {}}
                        onClick={() => onToggleFilter(f)}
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
}

export default SearchBarWithFilters;
