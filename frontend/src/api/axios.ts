import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';

const api = axios.create({ 
  baseURL: 'http://localhost:8080/api',
  headers: { 
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
});

// Intercepteur de requête : injecte le token
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('token');
    
    // Log pour débogage (à retirer en prod)
    console.log('🔐 [Axios] Token présent:', !!token);
    console.log('🔐 [Axios] Token début:', token ? token.substring(0, 30) + '...' : 'AUCUN');
    
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error: AxiosError) => {
    console.error('❌ [Axios] Request error:', error);
    return Promise.reject(error);
  }
);

// Intercepteur de réponse : gère les erreurs
api.interceptors.response.use(
  response => response,
  (error: AxiosError) => {
    const status = error.response?.status;
    if (status === 401) {
      console.warn('🔓 Token expiré ou invalide → déconnexion');
      localStorage.removeItem('token');
      window.location.href = '/login';
    } else if (status === 403) {
      console.error('🚫 Accès refusé (403) :', {
        url: error.config?.url,
        method: error.config?.method,
        headers: error.config?.headers,
        responseData: error.response?.data
      });
    }
    return Promise.reject(error);
  }
);

export default api;