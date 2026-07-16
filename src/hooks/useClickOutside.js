import { useEffect, useRef } from 'react';

/**
 * Hook personalizado para detectar clics fuera de un elemento específico.
 * @param {Function} handler - Función a llamar cuando se hace clic fuera.
 * @returns {React.RefObject} - Ref para enlazar al elemento objetivo.
 */
function useClickOutside(handler) {
  const ref = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (ref.current && !ref.current.contains(event.target)) {
        handler();
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [handler]);

  return ref;
}

export default useClickOutside;
