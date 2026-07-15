import React from 'react';

/**
 * Gráfico de radar (hexágono) para mostrar los stats de un Pokémon.
 * Construido con SVG nativo.
 */
function StatsRadarChart({ stats, color = '#3b82f6' }) {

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

  const MAX_STAT = 150; 
  const size = 240;
  const center = size / 2;
  const radius = (size / 2) - 30; 

  const angles = [
    -Math.PI / 2,         
    -Math.PI / 6,         
    Math.PI / 6,          
    Math.PI / 2,          
    5 * Math.PI / 6,      
    7 * Math.PI / 6,      
  ];

  const getPolygonPoints = (values) => {
    return values.map((val, i) => {
      const r = Math.min(val / MAX_STAT, 1) * radius;
      const x = center + r * Math.cos(angles[i]);
      const y = center + r * Math.sin(angles[i]);
      return `${x},${y}`;
    }).join(' ');
  };

  const bgPoints = getPolygonPoints([MAX_STAT, MAX_STAT, MAX_STAT, MAX_STAT, MAX_STAT, MAX_STAT]);
  
  const statPoints = getPolygonPoints(data);

  const gridLevels = [0.25, 0.5, 0.75, 1];

  return (
    <div className="flex flex-col items-center justify-center w-full">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="overflow-visible">
        
        {}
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

        {}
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

        {}
        <polygon
          points={statPoints}
          fill={color}
          fillOpacity="0.4"
          stroke={color}
          strokeWidth="3"
          strokeLinejoin="round"
          className="transition-all duration-700 ease-in-out"
        />

        {}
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

        {}
        {labels.map((label, i) => {
          const rLabel = radius + 15;
          const x = center + rLabel * Math.cos(angles[i]);
          const y = center + rLabel * Math.sin(angles[i]);
          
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
