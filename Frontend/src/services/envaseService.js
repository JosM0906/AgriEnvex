import api from './api';

export async function obtenerSaldosEnvases() {
  const response = await api.get('/envases/saldos');
  return response?.data?.data ?? [];
}

export async function obtenerDetalleSaldoProductor(
  productorId,
) {
  const response = await api.get(
    `/envases/saldos/${productorId}`,
  );

  return response?.data?.data ?? null;
}