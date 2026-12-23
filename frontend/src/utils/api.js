import { BASE_URL } from './constants.js';

class Api {
  constructor({ baseUrl, headers }) {
    this._baseUrl = baseUrl;
    this._headers = headers;
  }

  _checkResponse(res) {
    if (res.ok) {
      return res.json();
    }
    return Promise.reject(`Error: ${res.status}`);
  }

  // el servidor identifica al usuario por el token, así que va en todas las solicitudes
  _request(endpoint, token, options = {}) {
    return fetch(`${this._baseUrl}${endpoint}`, {
      headers: { ...this._headers, Authorization: `Bearer ${token}` },
      ...options,
    }).then((res) => this._checkResponse(res));
  }

  getUserInfo(token) {
    return this._request('/users/me', token);
  }

  getInitialCards(token) {
    return this._request('/cards', token);
  }

  getAppData(token) {
    return Promise.all([this.getUserInfo(token), this.getInitialCards(token)]);
  }

  updateUserInfo({ name, about }, token) {
    return this._request('/users/me', token, {
      method: 'PATCH',
      body: JSON.stringify({ name, about }),
    });
  }

  updateAvatar(avatar, token) {
    return this._request('/users/me/avatar', token, {
      method: 'PATCH',
      body: JSON.stringify({ avatar }),
    });
  }

  addCard({ name, link }, token) {
    return this._request('/cards', token, {
      method: 'POST',
      body: JSON.stringify({ name, link }),
    });
  }

  deleteCard(cardId, token) {
    return this._request(`/cards/${cardId}`, token, {
      method: 'DELETE',
    });
  }

  changeLikeStatus(cardId, isLiked, token) {
    return this._request(`/cards/${cardId}/likes`, token, {
      method: isLiked ? 'PUT' : 'DELETE',
    });
  }
}

const api = new Api({
  baseUrl: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;
