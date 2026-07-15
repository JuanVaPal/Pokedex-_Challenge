import Breadcrumb from './Breadcrumb';
import RegisterNavigator from './RegisterNavigator';
import styles from './TopBarSecondLevel.module.css';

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
  searchSlot = null, 
  registerNavigator = null 
}) {
  return (
    <div className={styles.topbarSecondLevel}>
      {/* ── Izquierda (30%) ───────────────────────────────────────────── */}
      <div className={styles.left}>
        {breadcrumb && breadcrumb.length > 0 && (
          <Breadcrumb items={breadcrumb} />
        )}
        {title && (
          <h2 className={styles.title}>{title}</h2>
        )}
      </div>

      {/* ── Centro (40%) ──────────────────────────────────────────────── */}
      <div className={styles.center}>
        {searchSlot}
      </div>

      {/* ── Derecha (30%) ─────────────────────────────────────────────── */}
      <div className={styles.right}>
        {registerNavigator && (
          <RegisterNavigator {...registerNavigator} />
        )}
      </div>
    </div>
  );
}

export default TopBarSecondLevel;
