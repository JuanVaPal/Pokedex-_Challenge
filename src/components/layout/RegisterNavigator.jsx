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
    <div className="register-navigator" role="navigation" aria-label="Navegación entre registros">
      <button
        className="register-navigator__btn"
        onClick={onPrev}
        disabled={!hasPrev}
        aria-label="Registro anterior"
      >
        ‹
      </button>
      <span className="register-navigator__label">
        {label}
      </span>
      <button
        className="register-navigator__btn"
        onClick={onNext}
        disabled={!hasNext}
        aria-label="Registro siguiente"
      >
        ›
      </button>
    </div>
  );
}

export default RegisterNavigator;
