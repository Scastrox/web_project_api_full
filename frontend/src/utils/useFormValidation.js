import { useState } from 'react';

// usa la validación nativa del navegador: las reglas son atributos del input (required, minLength, type)
export default function useFormValidation(initialIsValid = false) {
  const [errors, setErrors] = useState({});
  const [isValid, setIsValid] = useState(initialIsValid);

  function validateInput(evt) {
    const input = evt.target;
    setErrors((prevErrors) => ({ ...prevErrors, [input.name]: input.validationMessage }));
    setIsValid(input.form.checkValidity());
  }

  return { errors, isValid, validateInput };
}
