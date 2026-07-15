import styles from './Footer.module.css';

/**
 * Footer — Componente de pie de página estandarizado.
 *
 * Cada pantalla declara únicamente los elementos que necesita mostrar.
 *
 * @param {{
 *   showVersion?: boolean,
 *   showApiCredit?: boolean,
 *   children?: React.ReactNode,
 * }} props
 *
 * @example
 * // Pantalla principal: versión + crédito API
 * <Footer showVersion showApiCredit />
 *
 * @example
 * // Pantalla de detalle: solo crédito API
 * <Footer showApiCredit />
 */
function Footer({ showVersion = false, showApiCredit = false, children = null }) {
  const APP_VERSION = '1.0.0';

  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>

        {children && (
          <div className={styles.customContent}>{children}</div>
        )}

        <div className={styles.meta}>
          {showVersion && (
            <span className={styles.version}>v{APP_VERSION}</span>
          )}
          {showApiCredit && (
            <span className={styles.credit}>
              Datos:{' '}
              <a
                href="https://pokeapi.co"
                target="_blank"
                rel="noopener noreferrer"
                className={styles.link}
              >
                PokéAPI
              </a>
            </span>
          )}
        </div>

      </div>
    </footer>
  );
}

export default Footer;
