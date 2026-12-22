import Popup from '../Main/components/Popup/Popup.jsx';
import successIcon from '../../images/success-icon.svg';
import failIcon from '../../images/fail-icon.svg';

export default function InfoTooltip(props) {
  const { isSuccess, onClose } = props;

  const icon = isSuccess ? successIcon : failIcon;
  const message = isSuccess
    ? '¡Correcto! Ya estás registrado.'
    : 'Uy, algo salió mal. Por favor, inténtalo de nuevo.';

  // reutiliza Popup para heredar el cierre con Escape, con clic en el fondo y con el botón X
  return (
    <Popup onClose={onClose}>
      <div className="popup__tooltip">
        <img
          className="popup__tooltip-icon"
          src={icon}
          alt={isSuccess ? 'Registro exitoso' : 'Error'}
        />
        <p className="popup__tooltip-text">{message}</p>
      </div>
    </Popup>
  );
}
