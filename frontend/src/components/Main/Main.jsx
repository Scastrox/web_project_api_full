import { useContext } from 'react';
import Popup from './components/Popup/Popup.jsx';
import NewCard from './components/Popup/NewCard/NewCard.jsx';
import EditProfile from './components/Popup/EditProfile/EditProfile.jsx';
import EditAvatar from './components/Popup/EditAvatar/EditAvatar.jsx';
import Card from './components/Card/Card.jsx';
import CurrentUserContext from '../../contexts/CurrentUserContext.js';

const newCardPopup = { title: 'Nuevo Lugar', children: <NewCard /> };
const editProfilePopup = { title: 'Editar perfil', children: <EditProfile /> };
const editAvatarPopup = { title: 'Cambiar foto de perfil', children: <EditAvatar /> };

export default function Main(props) {
  const { popup, onOpenPopup, onClosePopup, cards, onCardLike, onCardDelete } = props;
  const { currentUser } = useContext(CurrentUserContext);

  return (
    <main className="content">
      <section className="profile">
        <div className="profile__container">
          <div className="profile__content">
            <div className="profile__avatar">
              <img
                className="profile__picture"
                src={currentUser.avatar}
                alt="Foto de perfil del usuario"
              />
              <button
                aria-label="Cambiar foto de perfil"
                className="profile__avatar-edit-button"
                type="button"
                onClick={() => onOpenPopup(editAvatarPopup)}
              />
            </div>
            <div className="profile__info">
              <h1 className="profile__info-name">{currentUser.name}</h1>
              <p className="profile__info-description">{currentUser.about}</p>
            </div>
            <button
              aria-label="Editar perfil"
              className="profile__info-edit-button"
              type="button"
              onClick={() => onOpenPopup(editProfilePopup)}
            />
          </div>
        </div>
        <div>
          <button
            aria-label="Agregar tarjeta"
            className="profile__info-add-button"
            type="button"
            onClick={() => onOpenPopup(newCardPopup)}
          />
        </div>
      </section>

      <section className="gallery">
        {cards.map((card) => (
          <Card
            key={card._id}
            card={card}
            onOpenPopup={onOpenPopup}
            onCardLike={onCardLike}
            onCardDelete={onCardDelete}
          />
        ))}
      </section>

      {popup && (
        <Popup onClose={onClosePopup} title={popup.title}>
          {popup.children}
        </Popup>
      )}
    </main>
  );
}
