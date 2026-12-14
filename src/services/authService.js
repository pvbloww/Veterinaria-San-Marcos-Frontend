import api from './api';

const AuthService = {
  validar() {
    return api.get('/api/v1/sesion');
  },
  login(username, password) {
    return api.post('/api/v1/auth/login', { username, password });
  },
  logout(refreshToken) {
    return api.post('/api/v1/auth/logout', { refreshToken });
  },
};

export default AuthService;
