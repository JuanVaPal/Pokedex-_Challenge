import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, CornerDownRight } from 'lucide-react';
import styles from '../../styles/components/layout/Pagination.module.css';

/**
 * Calcula el rango de páginas a mostrar con elipsis.
 * @param {number} current
 * @param {number} total
 * @returns {Array<number|string>}
 */
function getPageRange(current, total) {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  if (current <= 4) {
    return [1, 2, 3, 4, 5, '...', total];
  }
  if (current >= total - 3) {
    return [1, '...', total - 4, total - 3, total - 2, total - 1, total];
  }
  return [1, '...', current - 1, current, current + 1, '...', total];
}

/**
 * Pagination — Pill flotante (Zona 1).
 *
 * Botones ◀ / "Página X de Y" / ▶ con glassmorphism.
 * El padre gestiona el posicionamiento sticky.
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

/**
 * PaginationBar — Barra de páginas estática (Zona 2).
 *
 * Botones numerados con elipsis + campo "Ir a página #".
 * Sin fondo propio — integrada transparentemente con el background del tema.
 * Se renderiza al final del grid, por encima del Footer con margen de separación.
 */
export function PaginationBar({ currentPage, totalPages, onPrevPage, onNextPage, onGoToPage, disabled }) {
  const [jumpValue, setJumpValue] = useState('');
  const [showJump, setShowJump]   = useState(false);

  if (totalPages <= 1) return null;

  const pages = getPageRange(currentPage, totalPages);

  function handleJumpSubmit(e) {
    e.preventDefault();
    const page = parseInt(jumpValue, 10);
    if (!isNaN(page) && page >= 1 && page <= totalPages) {
      onGoToPage(page);
      setJumpValue('');
      setShowJump(false);
    }
  }

  return (
    <div className={styles.pageBar} aria-label="Navegación de páginas">

      {/* Botones numerados */}
      <div className={styles.pageNumbers} role="group" aria-label="Páginas">
        <button
          type="button"
          className={styles.pageNavBtn}
          onClick={onPrevPage}
          disabled={disabled || currentPage === 1}
          aria-label="Página anterior"
        >
          <ChevronLeft size={16} strokeWidth={2.5} />
        </button>

        {pages.map((page, idx) =>
          page === '...' ? (
            <span key={`ellipsis-${idx}`} className={styles.ellipsis}>…</span>
          ) : (
            <button
              key={page}
              type="button"
              className={`${styles.pageBtn} ${page === currentPage ? styles.pageBtnActive : ''}`}
              onClick={() => onGoToPage(page)}
              disabled={disabled}
              aria-label={`Ir a página ${page}`}
              aria-current={page === currentPage ? 'page' : undefined}
            >
              {page}
            </button>
          )
        )}

        <button
          type="button"
          className={styles.pageNavBtn}
          onClick={onNextPage}
          disabled={disabled || currentPage === totalPages}
          aria-label="Página siguiente"
        >
          <ChevronRight size={16} strokeWidth={2.5} />
        </button>
      </div>

      {/* Separador */}
      <div className={styles.pageBarSeparator} aria-hidden="true" />

      {/* Ir a página */}
      {!showJump ? (
        <button
          type="button"
          className={styles.jumpToggleBtn}
          onClick={() => setShowJump(true)}
          aria-label="Ir a una página específica"
        >
          <CornerDownRight size={14} strokeWidth={2.5} />
          Ir a #
        </button>
      ) : (
        <form onSubmit={handleJumpSubmit} className={styles.jumpForm}>
          <input
            type="number"
            min={1}
            max={totalPages}
            value={jumpValue}
            onChange={e => setJumpValue(e.target.value)}
            placeholder={`1–${totalPages}`}
            className={styles.jumpInput}
            autoFocus
            onBlur={() => { if (!jumpValue) setShowJump(false); }}
            aria-label={`Número de página (1 a ${totalPages})`}
          />
          <button
            type="submit"
            className={styles.jumpSubmitBtn}
            disabled={disabled}
          >
            Ir
          </button>
          <button
            type="button"
            className={styles.jumpCancelBtn}
            onClick={() => { setJumpValue(''); setShowJump(false); }}
            aria-label="Cancelar"
          >
            ✕
          </button>
        </form>
      )}
    </div>
  );
}

export default Pagination;
