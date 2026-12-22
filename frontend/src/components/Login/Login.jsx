import { useState } from 'react';
import { Link } from 'react-router-dom';
import useFormValidation from '../../utils/useFormValidation.js';

export default function Login(props) {
  const { onLogin } = props;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { errors, isValid, validateInput } = useFormValidation();

  function handleEmailChange(evt) {
    setEmail(evt.target.value);
    validateInput(evt);
  }

  function handlePasswordChange(evt) {
    setPassword(evt.target.value);
    validateInput(evt);
  }

  function handleSubmit(evt) {
    evt.preventDefault();
    onLogin(email, password);
  }

  return (
    <section className="auth">
      <h1 className="auth__title">Inicia sesión</h1>
      <form className="auth__form" name="login-form" noValidate onSubmit={handleSubmit}>
        <div className="auth__field">
          <input
            className={`auth__input ${errors.email ? 'auth__input_type_error' : ''}`}
            type="email"
            name="email"
            placeholder="Correo electrónico"
            autoComplete="email"
            required
            value={email}
            onChange={handleEmailChange}
          />
          <span className="auth__error">{errors.email}</span>
        </div>
        <div className="auth__field">
          <input
            className={`auth__input ${errors.password ? 'auth__input_type_error' : ''}`}
            type="password"
            name="password"
            placeholder="Contraseña"
            autoComplete="current-password"
            required
            value={password}
            onChange={handlePasswordChange}
          />
          <span className="auth__error">{errors.password}</span>
        </div>
        <button
          className={`auth__button ${isValid ? '' : 'auth__button_disabled'}`}
          type="submit"
          disabled={!isValid}
        >
          Inicia sesión
        </button>
      </form>
      <p className="auth__text">
        ¿Aún no eres miembro?{' '}
        <Link className="auth__link" to="/signup">
          Regístrate aquí
        </Link>
      </p>
    </section>
  );
}
