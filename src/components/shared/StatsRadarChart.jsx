import React from 'react';

/**
 * Gráfico de radar (hexágono) para mostrar los stats de un Pokémon.
 * Construido con SVG nativo.
 */
function StatsRadarChart({ stats, color = '#3b82f6' }) {
  // Stats mapping:
  // 0: HP (Top)
  // 1: Attack (Top-Right)
  // 2: Defense (Bottom-Right)
  // 3: Speed (Bottom)
  // 4: Sp. Def (Bottom-Left)
  // 5: Sp. Atk (Top-Left)
  // La PokeAPI devuelve: hp, attack, defense, special-attack, special-defense, speed
  // Ordenamos para el radar:
  
  const getStat = (name) => stats?.find(s => s.stat.name === name)?.base_stat || 0;
  
  const data = [
    getStat('hp'),
    getStat('attack'),
    getStat('defense'),
    getStat('speed'),
    getStat('special-defense'),
    getStat('special-attack'),
  ];

  const labels = ['HP', 'ATQ', 'DEF', 'VEL', 'DEF.E', 'ATQ.E'];

  const MAX_STAT = 150; // Valor de referencia para el límite exterior
  const size = 240;
  const center = size / 2;
  const radius = (size / 2) - 30; // Dejar espacio para labels

  // Ángulos para el hexágono (empezando desde arriba, -90 grados)
  const angles = [
    -Math.PI / 2,         // Top (HP)
    -Math.PI / 6,         // Top-Right (ATQ)
    Math.PI / 6,          // Bottom-Right (DEF)
    Math.PI / 2,          // Bottom (VEL)
    5 * Math.PI / 6,      // Bottom-Left (DEF.E)
    7 * Math.PI / 6,      // Top-Left (ATQ.E)
  ];

  // Calcular puntos para un polígono dado un array de valores (0 a MAX_STAT)
  const getPolygonPoints = (values) => {
    return values.map((val, i) => {
      const r = Math.min(val / MAX_STAT, 1) * radius;
      const x = center + r * Math.cos(angles[i]);
      const y = center + r * Math.sin(angles[i]);
      return `${x},${y}`;
    }).join(' ');
  };

  // Puntos del fondo (máximo)
  const bgPoints = getPolygonPoints([MAX_STAT, MAX_STAT, MAX_STAT, MAX_STAT, MAX_STAT, MAX_STAT]);
  // Puntos de los stats reales
  const statPoints = getPolygonPoints(data);

  // Niveles del grid (hexágonos concéntricos)
  const gridLevels = [0.25, 0.5, 0.75, 1];

  return (
    <div className="flex flex-col items-center justify-center w-full">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="overflow-visible">
        
        {/* Dibujar Grid (Hexágonos concéntricos) */}
        {gridLevels.map((level) => {
          const pts = getPolygonPoints([MAX_STAT * level, MAX_STAT * level, MAX_STAT * level, MAX_STAT * level, MAX_STAT * level, MAX_STAT * level]);
          return (
            <polygon
              key={level}
              points={pts}
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
              className="text-gray-300 dark:text-gray-700"
            />
          );
        })}

        {/* Ejes desde el centro a los vértices */}
        {angles.map((angle, i) => {
          const x2 = center + radius * Math.cos(angle);
          const y2 = center + radius * Math.sin(angle);
          return (
            <line
              key={`axis-${i}`}
              x1={center}
              y1={center}
              x2={x2}
              y2={y2}
              stroke="currentColor"
              strokeWidth="1"
              className="text-gray-300 dark:text-gray-700"
            />
          );
        })}

        {/* Polígono de Datos */}
        <polygon
          points={statPoints}
          fill={color}
          fillOpacity="0.4"
          stroke={color}
          strokeWidth="3"
          strokeLinejoin="round"
          className="transition-all duration-700 ease-in-out"
        />

        {/* Puntos en los vértices de los datos */}
        {data.map((val, i) => {
          const r = Math.min(val / MAX_STAT, 1) * radius;
          const x = center + r * Math.cos(angles[i]);
          const y = center + r * Math.sin(angles[i]);
          return (
            <circle
              key={`dot-${i}`}
              cx={x}
              cy={y}
              r="4"
              fill="white"
              stroke={color}
              strokeWidth="2"
            />
          );
        })}

        {/* Etiquetas de texto */}
        {labels.map((label, i) => {
          const rLabel = radius + 15;
          const x = center + rLabel * Math.cos(angles[i]);
          const y = center + rLabel * Math.sin(angles[i]);
          // Ajustes finos de alineación
          let anchor = 'middle';
          if (i === 1 || i === 2) anchor = 'start';
          if (i === 4 || i === 5) anchor = 'end';
          
          return (
            <text
              key={`label-${i}`}
              x={x}
              y={y}
              dominantBaseline="middle"
              textAnchor={anchor}
              className="text-[10px] font-extrabold fill-gray-600 dark:fill-gray-400 tracking-wider"
            >
              {label}
            </text>
          );
        })}
      </svg>
    </div>
  );
}

export default StatsRadarChart;
