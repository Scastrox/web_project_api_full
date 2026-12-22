import { useEffect } from 'react';

export default function Popup(props) {
  const { title, children, onClose } = props;

  useEffect(() => {
    function handleEscape(evt) {
      if (evt.key === 'Escape') {
        onClose();
      }
    }

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  function handleOverlayClick(evt) {
    if (evt.target === evt.currentTarget) {
      onClose();
    }
  }

  return (
    <div className="popup" onClick={handleOverlayClick}>
      <div className={title ? 'popup__container' : 'popup__image'}>
        <button
          aria-label="Cerrar ventana emergente"
          className="popup__close-button"
          type="button"
          onClick={onClose}
        />
        {title && <h2 className="popup__form-title">{title}</h2>}
        {children}
      </div>
    </div>
  );
}
