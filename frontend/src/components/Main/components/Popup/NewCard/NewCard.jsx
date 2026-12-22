import { useContext, useState } from 'react';
import CurrentUserContext from '../../../../../contexts/CurrentUserContext.js';
import useFormValidation from '../../../../../utils/useFormValidation.js';

export default function NewCard() {
  const { handleAddPlaceSubmit } = useContext(CurrentUserContext);

  const [name, setName] = useState('');
  const [link, setLink] = useState('');
  const { errors, isValid, validateInput } = useFormValidation();

  function handleNameChange(event) {
    setName(event.target.value);
    validateInput(event);
  }

  function handleLinkChange(event) {
    setLink(event.target.value);
    validateInput(event);
  }

  function handleSubmit(event) {
    event.preventDefault();
    handleAddPlaceSubmit({ name, link });
  }

  return (
    <form
      className="popup__form popup__add-form"
      name="add-form"
      id="add-form"
      noValidate
      onSubmit={handleSubmit}
    >
      <fieldset className="popup__form-fieldset">
        <input
          className={`popup__form-field-input popup__add-form-field-title ${errors.name ? 'popup__form-field-input-type-error' : ''}`}
          id="title-add-card"
          name="name"
          placeholder="Título"
          type="text"
          minLength="2"
          maxLength="30"
          required
          value={name}
          onChange={handleNameChange}
        />
        <span
          className={`popup__form-field-error title-add-card-error ${errors.name ? 'popup__form-field-input-error-visible' : ''}`}
        >
          {errors.name}
        </span>

        <input
          className={`popup__form-field-input popup__add-form-field-image ${errors.link ? 'popup__form-field-input-type-error' : ''}`}
          id="link-add-card"
          name="link"
          placeholder="Enlace a la imagen"
          type="url"
          required
          value={link}
          onChange={handleLinkChange}
        />
        <span
          className={`popup__form-field-error link-add-card-error ${errors.link ? 'popup__form-field-input-error-visible' : ''}`}
        >
          {errors.link}
        </span>

        <button
          className={`popup__form-button popup__add-form-create-button ${isValid ? '' : 'popup__form-button_disabled'}`}
          type="submit"
          disabled={!isValid}
        >
          Crear
        </button>
      </fieldset>
    </form>
  );
}
