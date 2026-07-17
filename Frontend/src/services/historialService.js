import api from './api';

export async function obtenerHistorialRecepciones(
  params = {},
) {
  const response = await api.get('/recepciones', {
    params,
  });

  return response?.data?.data ?? [];
}

export async function obtenerProductoresHistorial() {
  const response = await api.get(
    '/catalogos/productores',
  );

  return response?.data?.data ?? [];
}

export async function obtenerProductosHistorial() {
  const response = await api.get(
    '/catalogos/productos',
  );

  return response?.data?.data ?? [];
}