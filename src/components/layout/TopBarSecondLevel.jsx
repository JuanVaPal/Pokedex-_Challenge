import Breadcrumb from './Breadcrumb';
import RegisterNavigator from './RegisterNavigator';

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
    <div className="topbar-second-level">
      {/* ── Izquierda (30%) ───────────────────────────────────────────── */}
      <div className="topbar-second-level__left">
        {breadcrumb && breadcrumb.length > 0 && (
          <Breadcrumb items={breadcrumb} />
        )}
        {title && (
          <h2 className="topbar-second-level__title">{title}</h2>
        )}
      </div>

      {/* ── Centro (40%) ──────────────────────────────────────────────── */}
      <div className="topbar-second-level__center">
        {searchSlot}
      </div>

      {/* ── Derecha (30%) ─────────────────────────────────────────────── */}
      <div className="topbar-second-level__right">
        {registerNavigator && (
          <RegisterNavigator {...registerNavigator} />
        )}
      </div>
    </div>
  );
}

export default TopBarSecondLevel;
