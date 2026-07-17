import api from './api';

export async function obtenerProductoresConSaldo() {
  const response = await api.get('/envases/saldos');
  return response?.data?.data ?? [];
}

export async function obtenerDetalleProductor(productorId) {
  const response = await api.get(
    `/envases/saldos/${productorId}`,
  );

  return response?.data?.data ?? null;
}