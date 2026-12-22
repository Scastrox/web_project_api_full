import { useContext, useState } from 'react';
import CurrentUserContext from '../../../../../contexts/CurrentUserContext.js';
import useFormValidation from '../../../../../utils/useFormValidation.js';

export default function EditProfile() {
  const { currentUser, handleUpdateUser } = useContext(CurrentUserContext);

  const [name, setName] = useState(currentUser.name ?? '');
  const [description, setDescription] = useState(currentUser.about ?? '');
  // empieza como válido porque los campos ya vienen rellenos con los datos actuales del usuario
  const { errors, isValid, validateInput } = useFormValidation(true);

  function handleNameChange(event) {
    setName(event.target.value);
    validateInput(event);
  }

  function handleDescriptionChange(event) {
    setDescription(event.target.value);
    validateInput(event);
  }

  function handleSubmit(event) {
    event.preventDefault();
    handleUpdateUser({ name, about: description });
  }

  return (
    <form
      className="popup__form"
      name="profile-form"
      id="profile-form"
      noValidate
      onSubmit={handleSubmit}
    >
      <fieldset className="popup__form-fieldset">
        <input
          className={`popup__form-field-input popup__form-field-name ${errors.name ? 'popup__form-field-input-type-error' : ''}`}
          id="name-input"
          name="name"
          placeholder="Nombre"
          type="text"
          minLength="2"
          maxLength="30"
          required
          value={name}
          onChange={handleNameChange}
        />
        <span
          className={`popup__form-field-error name-input-error ${errors.name ? 'popup__form-field-input-error-visible' : ''}`}
        >
          {errors.name}
        </span>

        <input
          className={`popup__form-field-input popup__form-field-description ${errors.description ? 'popup__form-field-input-type-error' : ''}`}
          id="description-input"
          name="description"
          placeholder="Acerca de mí"
          type="text"
          minLength="2"
          maxLength="30"
          required
          value={description}
          onChange={handleDescriptionChange}
        />
        <span
          className={`popup__form-field-error description-input-error ${errors.description ? 'popup__form-field-input-error-visible' : ''}`}
        >
          {errors.description}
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
