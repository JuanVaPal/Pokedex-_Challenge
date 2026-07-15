import { useRef, useState } from 'react';
import { User, Moon, Sun } from 'lucide-react';
import useClickOutside from '../../hooks/useClickOutside';
import { useTheme } from '../../context/ThemeContext';
import logoImg from '../../assets/Logo_pokemon.png';

import styles from './TopBar.module.css';

/**
 * TopBar — Nivel 1 del sistema de navegación estandarizado.
 *
 * Cada pantalla declara únicamente los elementos que necesita mostrar.
 * Ahora incluye permanentemente un botón de perfil con un selector de tema.
 */
function TopBar({ showLogo = false, title = false, actions = null }) {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();

  // Cerrar el menú si se hace click afuera
  const profileRef = useClickOutside(() => setIsProfileOpen(false));

  return (
    <div className={styles.topbar}>
      <div className={styles.topbarLeft}>
        {showLogo && (
          <img 
            src={logoImg} 
            alt="Logo Pokemon" 
            className={styles.topbarLogoImage} 
          />
        )}
        {title && (
          <h1 className={styles.topbarTitle}>{title}</h1>
        )}
      </div>

      <div className="topbar__right" style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
        {actions && (
          <div className={styles.topbarActions}>
            {actions}
          </div>
        )}
        
        {/* Profile / Theme Menu */}
        <div className="profile-menu" ref={profileRef} style={{ position: 'relative' }}>
          <button 
            className="profile-btn" 
            onClick={() => setIsProfileOpen(!isProfileOpen)}
            aria-label="Menú de perfil"
            style={{ 
              background: 'var(--color-surface-2)', 
              border: '1px solid var(--color-border)', 
              borderRadius: '50%', 
              width: '40px', 
              height: '40px', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              cursor: 'pointer',
              color: 'var(--color-text)'
            }}
          >
            <User size={20} />
          </button>

          {isProfileOpen && (
            <div className="profile-dropdown" style={{
              position: 'absolute',
              top: '110%',
              right: 0,
              background: 'var(--color-surface)',
              border: '1px solid var(--color-border)',
              borderRadius: '8px',
              padding: '1rem',
              boxShadow: '0 10px 25px rgba(0,0,0,0.5)',
              minWidth: '200px',
              zIndex: 1000
            }}>
              <h3 style={{ margin: '0 0 1rem 0', fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>Configuración</h3>
              
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', color: 'var(--color-text)' }}>
                  {theme === 'dark' ? <Moon size={16} /> : <Sun size={16} />}
                  Modo Oscuro
                </span>
                
                {/* Toggle Switch */}
                <button 
                  className={`theme-toggle ${theme === 'dark' ? 'theme-toggle--active' : ''}`}
                  onClick={toggleTheme}
                  style={{
                    width: '40px',
                    height: '22px',
                    borderRadius: '11px',
                    background: theme === 'dark' ? 'var(--color-accent)' : '#ccc',
                    border: 'none',
                    position: 'relative',
                    cursor: 'pointer',
                    transition: 'background 0.3s'
                  }}
                >
                  <div style={{
                    width: '18px',
                    height: '18px',
                    borderRadius: '50%',
                    background: '#fff',
                    position: 'absolute',
                    top: '2px',
                    left: theme === 'dark' ? '20px' : '2px',
                    transition: 'left 0.3s'
                  }} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default TopBar;
