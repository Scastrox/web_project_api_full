import { useContext, useRef } from 'react';
import CurrentUserContext from '../../../../../contexts/CurrentUserContext.js';
import useFormValidation from '../../../../../utils/useFormValidation.js';

export default function EditAvatar() {
  const { handleUpdateAvatar } = useContext(CurrentUserContext);
  // el valor se lee con la ref al enviar; onChange del input solo se usa para validar
  const avatarRef = useRef(null);
  const { errors, isValid, validateInput } = useFormValidation();

  function handleSubmit(event) {
    event.preventDefault();

    handleUpdateAvatar({
      avatar: avatarRef.current.value,
    });
  }

  return (
    <form
      className="popup__form"
      name="avatar-form"
      id="avatar-form"
      noValidate
      onSubmit={handleSubmit}
    >
      <fieldset className="popup__form-fieldset">
        <input
          className={`popup__form-field-input ${errors.avatar ? 'popup__form-field-input-type-error' : ''}`}
          id="avatar-input"
          name="avatar"
          placeholder="Enlace a la nueva foto de perfil"
          type="url"
          required
          ref={avatarRef}
          onChange={validateInput}
        />
        <span
          className={`popup__form-field-error avatar-input-error ${errors.avatar ? 'popup__form-field-input-error-visible' : ''}`}
        >
          {errors.avatar}
        </span>

        <button
          className={`popup__form-button popup__form-save-button ${isValid ? '' : 'popup__form-button_disabled'}`}
          type="submit"
          disabled={!isValid}
        >
          Guardar
        </button>
      </fieldset>
    </form>
  );
}
