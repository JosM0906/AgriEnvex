import api from './api';

export async function obtenerAlertas(estado = 'ACTIVA') {
  const response = await api.get('/alertas', {
    params: {
      estado,
    },
  });

  return response?.data?.data ?? [];
}

export async function atenderAlerta(alertaId) {
  const response = await api.put(
    `/alertas/${alertaId}/atender`,
  );

  return response?.data?.data ?? null;
}