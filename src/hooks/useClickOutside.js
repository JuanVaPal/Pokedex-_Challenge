import { useEffect, useRef } from 'react';

/**
 * Custom hook to detect clicks outside a specific element.
 * @param {Function} handler - Function to call when clicking outside.
 * @returns {React.RefObject} - Ref to attach to the target element.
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
