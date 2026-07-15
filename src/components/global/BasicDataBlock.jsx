import React from 'react';

/**
 * BasicDataBlock
 * Bloque universal de datos básicos.
 * Diseñado con glassmorphism claro y completamente responsivo.
 * 
 * @param {{ items: Array<{label: string, value: string|number, icon: React.ElementType}> }} props
 */
function BasicDataBlock({ items = [], className = '' }) {
  if (!items || items.length === 0) return null;

  return (
    <div className={`flex flex-row justify-between items-center text-gray-900 bg-white/30 px-2 py-3 md:px-4 md:py-4 rounded-2xl backdrop-blur-md shadow-lg border border-white/40 w-full max-w-sm mx-auto ${className}`}>
      {items.map((item, index) => (
        <React.Fragment key={index}>
          <div className="flex flex-col items-center justify-center flex-1 w-full text-center px-1">
            <div className="flex items-center gap-1.5 mb-1.5 text-gray-800">
              {item.icon && <item.icon size={12} strokeWidth={2.5} />}
              <span className="text-[9px] md:text-[10px] font-extrabold uppercase tracking-widest">{item.label}</span>
            </div>
            <span className="text-sm md:text-lg font-black tracking-tight">{item.value}</span>
          </div>
          
          {/* Separador vertical excepto en el último elemento */}
          {index < items.length - 1 && (
            <div className="w-px bg-gray-900/10 h-10 md:h-12 mx-1 shrink-0"></div>
          )}
        </React.Fragment>
      ))}
    </div>
  );
}

export default BasicDataBlock;
