import React, { useMemo } from 'react';
import TypeBadge, { TYPE_CONFIG } from '../global/TypeBadge';
import { Swords, Sword, Shield, ShieldCheck, ShieldAlert } from 'lucide-react';

const MultiplierIcon = ({ multiplier }) => {
  let color, icon, label;
  if (multiplier === 4) { color = '#dc2626'; icon = Swords; label = 'x4'; }
  else if (multiplier === 2) { color = '#f97316'; icon = Sword; label = 'x2'; }
  else if (multiplier === 0.5) { color = '#22c55e'; icon = Shield; label = 'x0.5'; }
  else if (multiplier === 0.25) { color = '#14b8a6'; icon = ShieldCheck; label = 'x0.25'; }
  else if (multiplier === 0) { color = '#6b7280'; icon = ShieldAlert; label = 'x0'; }
  else return null;

  const Icon = icon;
  return (
    <div 
      className="flex items-center justify-center gap-1 bg-white dark:bg-gray-800 rounded-full shadow-md border px-2 py-1 z-20" 
      style={{ borderColor: color, minWidth: '45px' }}
      title={`Multiplicador de Daño: ${label}`}
    >
       <Icon size={12} color={color} strokeWidth={3} />
       <span className="text-[10px] font-black" style={{ color }}>{label}</span>
    </div>
  );
};

const getMultiplierColor = (multiplier) => {
  if (multiplier === 4) return '#dc2626';
  if (multiplier === 2) return '#f97316';
  if (multiplier === 0.5) return '#22c55e';
  if (multiplier === 0.25) return '#14b8a6';
  if (multiplier === 0) return '#6b7280';
  return '#ccc';
};

/**
 * Gráfico radial reutilizable.
 * @param {{ data: { weaknesses: Array, resistances: Array, immunities: Array }, sprite: string }} props 
 */
function RadialChart({ data, sprite }) {
  const items = useMemo(() => {
    if (!data) return [];
    
    const combined = [
      ...(data.weaknesses || []),
      ...(data.resistances || []),
      ...(data.immunities || [])
    ];
    
    return combined.sort((a, b) => b.multiplier - a.multiplier);
  }, [data]);

  if (!items || items.length === 0) {
    return (
      <div className="w-full flex items-center justify-center h-64 text-gray-400">
        No hay datos de efectividad
      </div>
    );
  }

  const R_center = 40;
  const R1 = 115; // Radio del primer anillo (iconos multiplicadores)
  const R2 = 190; // Radio del segundo anillo (badges de tipo)
  
  return (
    <div className="relative w-full flex items-center justify-center overflow-visible py-16" style={{ minHeight: '520px' }}>
      
      {/* Centro (Pokémon) */}
      <div className="absolute z-30 w-24 h-24 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-700 rounded-full flex items-center justify-center shadow-lg">
        {sprite ? (
          <img src={sprite} alt="Pokemon" className="w-16 h-16 object-contain drop-shadow-md" />
        ) : (
          <div className="w-16 h-16 bg-gray-200 dark:bg-gray-800 rounded-full animate-pulse" />
        )}
      </div>

      {items.map((item, index) => {
        const angle = (index / items.length) * 2 * Math.PI - Math.PI / 2; // -90deg para empezar arriba
        
        // Coordenadas cartesianas
        const x1 = R1 * Math.cos(angle);
        const y1 = R1 * Math.sin(angle);
        
        const x2 = R2 * Math.cos(angle);
        const y2 = R2 * Math.sin(angle);

        const color = getMultiplierColor(item.multiplier);

        return (
          <React.Fragment key={item.type}>
            
            {/* Línea conectora limpia */}
            <div 
              style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                width: `${R2 - R_center - 20}px`, 
                height: '2px',
                backgroundColor: color,
                transformOrigin: '0% 50%',
                transform: `rotate(${angle}rad) translateX(${R_center}px)`,
                zIndex: 10,
                opacity: 0.5
              }}
            />

            {/* Primer Anillo: Icono multiplicador + Tooltip */}
            <div 
              className="absolute z-20 flex flex-col items-center justify-center group"
              style={{
                left: `calc(50% + ${x1}px)`,
                top: `calc(50% + ${y1}px)`,
                transform: 'translate(-50%, -50%)',
              }}
            >
              <MultiplierIcon multiplier={item.multiplier} />
              
              <div className="pointer-events-none absolute bottom-full mb-1 opacity-0 group-hover:opacity-100 transition-opacity bg-gray-900/90 text-white text-[11px] font-bold px-3 py-1.5 rounded-lg shadow-lg whitespace-nowrap z-50 backdrop-blur-sm">
                {item.multiplier === 0 ? 'Inmune (x0)' : 
                 item.multiplier === 0.25 ? 'Súper Resistente (x0.25)' :
                 item.multiplier === 0.5 ? 'Resistente (x0.5)' :
                 item.multiplier === 2 ? 'Débil a (x2)' : 'Súper Débil a (x4)'}
              </div>
            </div>

            {/* Segundo Anillo: Icono del Tipo + Tooltip */}
            <div 
              className="absolute z-20 flex items-center justify-center group"
              style={{
                left: `calc(50% + ${x2}px)`,
                top: `calc(50% + ${y2}px)`,
                transform: 'translate(-50%, -50%)',
              }}
            >
              <TypeBadge typeName={item.type} iconOnly={true} />
              
              <div className="pointer-events-none absolute bottom-full mb-1 opacity-0 group-hover:opacity-100 transition-opacity bg-gray-900/90 text-white text-[11px] font-bold px-3 py-1.5 rounded-lg shadow-lg whitespace-nowrap z-50 backdrop-blur-sm">
                {TYPE_CONFIG[item.type]?.label || item.type}
              </div>
            </div>

          </React.Fragment>
        );
      })}

    </div>
  );
}

export default RadialChart;
