import styles from '../../styles/components/layout/Breadcrumb.module.css';

/**
 * Breadcrumb — Muestra la ruta de navegación.
 *
 * @param {{
 *   items: Array<{ label: string, onClick?: () => void }>
 * }} props
 */
function Breadcrumb({ items = [] }) {
  if (!items || items.length === 0) return null;

  return (
    <nav className={styles.breadcrumb} aria-label="Ruta de navegación">
      <ol className={styles.list}>
        {items.map((crumb, index) => (
          <li key={index} className={styles.item}>
            {crumb.onClick ? (
              <button
                className={styles.link}
                onClick={crumb.onClick}
                aria-label={`Ir a ${crumb.label}`}
              >
                {crumb.label}
              </button>
            ) : (
              <span className={styles.current} aria-current="page">
                {crumb.label}
              </span>
            )}
            {index < items.length - 1 && (
              <span className={styles.separator} aria-hidden="true"> / </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export default Breadcrumb;
