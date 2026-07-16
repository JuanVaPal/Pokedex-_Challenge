import { Code2, Database, User, Tag, Phone, Mail } from 'lucide-react';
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
        
        {/* Izquierda: Logo y título, centrados dentro de su espacio */}
        <div className={styles.leftSection}>
          <div className={styles.brand}>
            <img src={logoImg} alt="Pokédex Logo" />
            <span className={styles.brandTitle}>Pokédex</span>
          </div>
        </div>

        {/* Centro: Dividido equitativamente entre Autor y Acerca de */}
        <div className={styles.centerSection}>
          
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Autor</h3>
            <ul className={styles.sectionList}>
              <li className={styles.sectionItem}>
                <User size={18} strokeWidth={2.5} />
                Juan Valverde Palafox
              </li>
              <li className={styles.sectionItem}>
                <Phone size={18} strokeWidth={2.5} />
                6442490503
              </li>
              <li className={styles.sectionItem}>
                <Mail size={18} strokeWidth={2.5} />
                jvalverdepalafox@gmail.com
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
                  PokéAPI
                </a>
              </li>
              <li>
                <a href="https://github.com/JuanVaPal/Pokedex-_Challenge" target="_blank" rel="noopener noreferrer" className={styles.sectionLink}>
                  <Code2 size={18} strokeWidth={2.5} />
                  Repositorio en GitHub
                </a>
              </li>
            </ul>
          </div>
          
        </div>

        {/* Derecha: Vacía para equilibrar visualmente */}
        <div className={styles.rightSection}></div>

      </div>
    </footer>
  );
}

export default Footer;
