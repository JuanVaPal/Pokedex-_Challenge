import { Code2, Database, User, Tag } from 'lucide-react';
import styles from '../../styles/components/layout/Footer.module.css';
import logoImg from '../../assets/Logo_pokemon.png';

/**
 * Footer — Componente de pie de página estandarizado.
 */
function Footer() {
  const APP_VERSION = '1.0.0';

  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        
        {/* Logo y título a la izquierda (con padding similar al TopBarSecondLevel) */}
        <div className={styles.brand}>
          <img src={logoImg} alt="Pokédex Logo" />
          <span className={styles.brandTitle}>Pokédex</span>
        </div>

        {/* Secciones en el centro */}
        <div className={styles.sections}>
          
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Autor</h3>
            <ul className={styles.sectionList}>
              <li className={styles.sectionItem}>
                <User size={18} strokeWidth={2.5} />
                Juan Valverde Palafox
              </li>
              <li>
                <a href="https://github.com/jvalv/pokedex-challenge" target="_blank" rel="noopener noreferrer" className={styles.sectionLink}>
                  <Code2 size={18} strokeWidth={2.5} />
                  Repositorio
                </a>
              </li>
            </ul>
          </div>

          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Acerca de</h3>
            <ul className={styles.sectionList}>
              <li className={styles.sectionItem}>
                <Tag size={18} strokeWidth={2.5} />
                Versión {APP_VERSION}
              </li>
              <li>
                <a href="https://pokeapi.co" target="_blank" rel="noopener noreferrer" className={styles.sectionLink}>
                  <Database size={18} strokeWidth={2.5} />
                  API
                </a>
              </li>
            </ul>
          </div>
          
        </div>

      </div>
    </footer>
  );
}

export default Footer;
