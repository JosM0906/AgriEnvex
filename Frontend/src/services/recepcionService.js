import api from './api';

export const registrarRecepcion = async (payload) => {
  const response = await api.post('/recepciones', payload);
  return response.data;
};

export const obtenerRecepciones = async (params = {}) => {
  const response = await api.get('/recepciones', { params });
  return response.data?.data ?? [];
};

