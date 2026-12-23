import { useEffect, useState } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import Header from './Header/Header.jsx';
import Main from './Main/Main.jsx';
import Footer from './Footer/Footer.jsx';
import ProtectedRoute from './ProtectedRoute/ProtectedRoute.jsx';
import Login from './Login/Login.jsx';
import Register from './Register/Register.jsx';
import InfoTooltip from './InfoTooltip/InfoTooltip.jsx';
import api from '../utils/api.js';
import * as auth from '../utils/auth.js';
import CurrentUserContext from '../contexts/CurrentUserContext.js';

function App() {
  const [currentUser, setCurrentUser] = useState({});
  const [popup, setPopup] = useState(null);
  const [cards, setCards] = useState([]);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isInfoTooltipOpen, setIsInfoTooltipOpen] = useState(false);
  const [isTooltipSuccess, setIsTooltipSuccess] = useState(false);
  const [token, setToken] = useState(() => localStorage.getItem('jwt'));
  // mientras se valida un token guardado no se dibujan las rutas, para que ProtectedRoute no expulse a un usuario con sesión
  const [isCheckingToken, setIsCheckingToken] = useState(token !== null);

  const navigate = useNavigate();

  // se ejecuta al abrir la página y cada vez que cambia el token: si es válido, carga los datos del usuario
  useEffect(() => {
    if (!token) {
      return;
    }

    // si el token cambia antes de que llegue la respuesta, esa respuesta ya no se usa
    let isCurrent = true;

    api
      .getAppData(token)
      .then(([userData, initialCards]) => {
        if (!isCurrent) {
          return;
        }
        setCurrentUser(userData);
        setCards(initialCards);
        setIsLoggedIn(true);
        setIsCheckingToken(false);
      })
      .catch((err) => {
        console.error(err);
        if (!isCurrent) {
          return;
        }
        localStorage.removeItem('jwt');
        setToken(null);
        setIsLoggedIn(false);
        setIsCheckingToken(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [token]);

  function handleRegister(email, password) {
    auth
      .register(email, password)
      .then(() => {
        setIsTooltipSuccess(true);
        setIsInfoTooltipOpen(true);
      })
      .catch((err) => {
        console.error(err);
        setIsTooltipSuccess(false);
        setIsInfoTooltipOpen(true);
      });
  }

  function handleLogin(email, password) {
    auth
      .authorize(email, password)
      .then((data) => {
        if (data.token) {
          localStorage.setItem('jwt', data.token);
          setToken(data.token);
          setIsLoggedIn(true);
          navigate('/');
        }
      })
      .catch((err) => {
        console.error(err);
        setIsTooltipSuccess(false);
        setIsInfoTooltipOpen(true);
      });
  }

  function handleSignOut() {
    localStorage.removeItem('jwt');
    setToken(null);
    setIsLoggedIn(false);
    // sin esto, el siguiente usuario vería por un momento los datos del anterior
    setCurrentUser({});
    setCards([]);
    handleClosePopup();
    navigate('/signin');
  }

  function handleCloseInfoTooltip() {
    setIsInfoTooltipOpen(false);
    // solo un registro exitoso lleva al inicio de sesión; un error deja al usuario donde estaba
    if (isTooltipSuccess) {
      navigate('/signin');
    }
  }

  function handleOpenPopup(popupToOpen) {
    setPopup(popupToOpen);
  }

  function handleClosePopup() {
    setPopup(null);
  }

  function handleUpdateUser(data) {
    api
      .updateUserInfo(data, token)
      .then((newData) => {
        setCurrentUser(newData);
        handleClosePopup();
      })
      .catch((err) => {
        console.error(err);
      });
  }

  function handleUpdateAvatar(data) {
    api
      .updateAvatar(data.avatar, token)
      .then((newData) => {
        setCurrentUser(newData);
        handleClosePopup();
      })
      .catch((err) => {
        console.error(err);
      });
  }

  function handleAddPlaceSubmit(data) {
    api
      .addCard(data, token)
      .then((newCard) => {
        setCards((state) => [newCard, ...state]);
        handleClosePopup();
      })
      .catch((err) => {
        console.error(err);
      });
  }

  // las operaciones sobre cards crean un array nuevo con la forma funcional (state) => ..., para que React detecte el cambio
  function handleCardLike(card) {
    const isLiked = card.likes.includes(currentUser._id);

    api
      .changeLikeStatus(card._id, !isLiked, token)
      .then((newCard) => {
        setCards((state) =>
          state.map((currentCard) => (currentCard._id === card._id ? newCard : currentCard))
        );
      })
      .catch((err) => {
        console.error(err);
      });
  }

  function handleCardDelete(card) {
    api
      .deleteCard(card._id, token)
      .then(() => {
        setCards((state) => state.filter((currentCard) => currentCard._id !== card._id));
        handleClosePopup();
      })
      .catch((err) => {
        console.error(err);
      });
  }

  if (isCheckingToken) {
    return null;
  }

  return (
    <CurrentUserContext.Provider
      value={{ currentUser, handleUpdateUser, handleUpdateAvatar, handleAddPlaceSubmit }}
    >
      <div className="page">
        <Header isLoggedIn={isLoggedIn} email={currentUser.email} onSignOut={handleSignOut} />
        <Routes>
          <Route
            path="/"
            element={
              <ProtectedRoute isLoggedIn={isLoggedIn}>
                <Main
                  popup={popup}
                  onOpenPopup={handleOpenPopup}
                  onClosePopup={handleClosePopup}
                  cards={cards}
                  onCardLike={handleCardLike}
                  onCardDelete={handleCardDelete}
                />
              </ProtectedRoute>
            }
          />
          <Route path="/signin" element={<Login onLogin={handleLogin} />} />
          <Route path="/signup" element={<Register onRegister={handleRegister} />} />
          <Route path="*" element={<Navigate to={isLoggedIn ? '/' : '/signin'} replace />} />
        </Routes>
        <Footer />
        {isInfoTooltipOpen && (
          <InfoTooltip isSuccess={isTooltipSuccess} onClose={handleCloseInfoTooltip} />
        )}
      </div>
    </CurrentUserContext.Provider>
  );
}

export default App;
