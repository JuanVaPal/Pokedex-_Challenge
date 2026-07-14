import { useEffect } from 'react';
import { createPortal } from 'react-dom';

/**
 * Modal — Componente base para renderizar modales usando React Portals.
 * Bloquea el scroll del fondo cuando está abierto.
 *
 * @param {{
 *   isOpen: boolean,
 *   onClose: () => void,
 *   children: React.ReactNode
 * }} props
 */
function Modal({ isOpen, onClose, children }) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return createPortal(
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close-btn" onClick={onClose} aria-label="Cerrar modal">
          ×
        </button>
        {children}
      </div>
    </div>,
    document.body
  );
}

export default Modal;
