import { useEffect } from 'react';
import { createPortal } from 'react-dom';

import styles from '../../styles/components/modals/Modal.module.css';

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
    <div className={styles.overlay} onClick={onClose} role="dialog" aria-modal="true">
      <div className={styles.content} onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>,
    document.body
  );
}

export default Modal;
