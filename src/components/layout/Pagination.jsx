import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import styles from '../../styles/components/layout/Pagination.module.css';

/**
 * Componente de paginación
 *
 * @param {{
 *   currentPage: number,
 *   totalPages: number,
 *   onPrevPage: () => void,
 *   onNextPage: () => void,
 *   disabled: boolean
 * }} props
 */
function Pagination({ currentPage, totalPages, onPrevPage, onNextPage, disabled }) {
  return (
    <nav className={styles.container} aria-label="Paginación">
      <button
        type="button"
        className={styles.iconButton}
        onClick={onPrevPage}
        disabled={disabled || currentPage === 1}
        aria-label="Página anterior"
      >
        <ChevronLeft size={20} strokeWidth={2.5} />
      </button>

      <div className={styles.pageIndicator}>
        Página {currentPage} de {totalPages || '…'}
      </div>

      <button
        type="button"
        className={styles.iconButton}
        onClick={onNextPage}
        disabled={disabled || currentPage === totalPages}
        aria-label="Página siguiente"
      >
        <ChevronRight size={20} strokeWidth={2.5} />
      </button>
    </nav>
  );
}

export default Pagination;
