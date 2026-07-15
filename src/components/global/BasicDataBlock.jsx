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
    <div className={`flex flex-row justify-between items-center w-full max-w-sm mx-auto ${className}`}>
      {items.map((item, index) => (
        <React.Fragment key={index}>
          <div className="flex flex-col items-center justify-center flex-1 w-full text-center px-1">
            <div className="relative mb-1 flex items-center justify-center text-inherit text-shadow-custom">
              <span className="relative inline-flex items-center justify-center">
                {item.icon && <item.icon size={11} strokeWidth={2.5} className="absolute right-full mr-1.5 top-1/2 -translate-y-1/2" />}
                <span className="text-[0.65rem] font-extrabold uppercase tracking-widest">{item.label}</span>
              </span>
            </div>
            <span className="text-[1.15rem] font-black tracking-tight text-inherit text-shadow-custom">{item.value}</span>
          </div>
          
          {index < items.length - 1 && (
            <div className="w-px bg-gradient-to-b from-transparent via-slate-800/30 to-transparent h-10 md:h-12 mx-2 shrink-0"></div>
          )}
        </React.Fragment>
      ))}
    </div>
  );
}

export default BasicDataBlock;
