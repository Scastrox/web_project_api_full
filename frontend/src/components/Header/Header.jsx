import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import logo from '../../images/logo_around.svg';

function Header(props) {
  const { isLoggedIn, email, onSignOut } = props;
  const { pathname } = useLocation();

  const isSignupPage = pathname === '/signup';

  const [isMenuOpen, setIsMenuOpen] = useState(false);

  function handleMenuClick() {
    setIsMenuOpen((isOpen) => !isOpen);
  }

  function handleSignOutClick() {
    // Header no se desmonta al cerrar sesión, así que el menú se cierra para que no aparezca abierto en el siguiente login
    setIsMenuOpen(false);
    onSignOut();
  }

  return (
    <>
      {/* menú desplegable de móvil: va antes del encabezado para aparecer encima de él */}
      {isLoggedIn && isMenuOpen && (
        <div className="header__menu">
          <p className="header__email">{email}</p>
          <button className="header__button" type="button" onClick={handleSignOutClick}>
            Cerrar sesión
          </button>
        </div>
      )}
      <header className="header">
        <img className="header__logo" src={logo} alt="Logotipo de Around The U.S." />
        {isLoggedIn ? (
          <>
            <div className="header__user">
              <p className="header__email">{email}</p>
              <button className="header__button" type="button" onClick={handleSignOutClick}>
                Cerrar sesión
              </button>
            </div>
            <button
              className={`header__menu-button ${isMenuOpen ? 'header__menu-button_opened' : ''}`}
              type="button"
              aria-label={isMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
              onClick={handleMenuClick}
            />
          </>
        ) : (
          <Link className="header__link" to={isSignupPage ? '/signin' : '/signup'}>
            {isSignupPage ? 'Iniciar sesión' : 'Regístrate'}
          </Link>
        )}
      </header>
    </>
  );
}

export default Header;
