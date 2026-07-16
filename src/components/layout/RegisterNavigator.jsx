import { ChevronLeft, ChevronRight } from 'lucide-react';
import styles from '../../styles/components/layout/RegisterNavigator.module.css';

/**
 * RegisterNavigator — Controles para navegar entre registros.
 *
 * @param {{
 *   label: string,
 *   onPrev: () => void,
 *   onNext: () => void,
 *   hasPrev: boolean,
 *   hasNext: boolean,
 * }} props
 */
function RegisterNavigator({ label, onPrev, onNext, hasPrev, hasNext }) {
  return (
    <div className={styles.registerNavigator} role="navigation" aria-label="Navegación entre registros">
      <button
        className={styles.btn}
        onClick={onPrev}
        disabled={!hasPrev}
        aria-label="Registro anterior"
      >
        <ChevronLeft size={18} strokeWidth={3} />
      </button>
      <span className={styles.label}>
        {label}
      </span>
      <button
        className={styles.btn}
        onClick={onNext}
        disabled={!hasNext}
        aria-label="Registro siguiente"
      >
        <ChevronRight size={18} strokeWidth={3} />
      </button>
    </div>
  );
}

export default RegisterNavigator;
