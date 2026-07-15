import Breadcrumb from './Breadcrumb';
import RegisterNavigator from './RegisterNavigator';
import styles from '../../styles/components/layout/TopBarSecondLevel.module.css';

/**
 * TopBarSecondLevel — Nivel 2 del sistema de navegación estandarizado.
 *
 * Estructura de 3 zonas (30% / 40% / 30%):
 * - Izquierda (30%): Breadcrumb y Título
 * - Centro (40%): Slot de Búsqueda y Filtros
 * - Derecha (30%): Navegador de Registros
 *
 * @param {{
 *   breadcrumb?: Array<{ label: string, onClick?: () => void }>,
 *   title?: string,
 *   searchSlot?: React.ReactNode,
 *   registerNavigator?: {
 *     label: string,
 *     onPrev: () => void,
 *     onNext: () => void,
 *     hasPrev: boolean,
 *     hasNext: boolean,
 *   } | false,
 * }} props
 */
function TopBarSecondLevel({ 
  breadcrumb = null, 
  title = null, 
  level = null,
  searchSlot = null, 
  registerNavigator = null 
}) {
  return (
    <div className={styles.topbarSecondLevel}>
      {}
      <div className={styles.left}>
        {breadcrumb && breadcrumb.length > 0 && (
          <Breadcrumb items={breadcrumb} />
        )}
        {(title || level) && (
          <div className="flex items-end gap-3 mt-1">
            {title && <h2 className={`${styles.title} text-shadow-custom`} style={{ margin: 0, padding: 0 }}>{title}</h2>}
            {level && (
              <span className="text-xs md:text-sm font-black uppercase tracking-widest mb-1 text-shadow-custom text-green-700 dark:text-green-400">
                {level}
              </span>
            )}
          </div>
        )}
      </div>

      {}
      <div className={styles.center}>
        {searchSlot}
      </div>

      {}
      <div className={styles.right}>
        {registerNavigator && (
          <RegisterNavigator {...registerNavigator} />
        )}
      </div>
    </div>
  );
}

export default TopBarSecondLevel;
