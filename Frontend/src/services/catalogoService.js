import api from './api';

const unwrap = (response) => response.data?.data ?? [];

export const obtenerProductores = async () => unwrap(await api.get('/catalogos/productores'));
export const obtenerProductos = async () => unwrap(await api.get('/catalogos/productos'));
export const obtenerResponsables = async () => unwrap(await api.get('/catalogos/responsables'));

export const obtenerCatalogosRecepcion = async () => {
  const [productores, productos, responsables] = await Promise.all([
    obtenerProductores(),
    obtenerProductos(),
    obtenerResponsables(),
  ]);

  return { productores, productos, responsables };
};
