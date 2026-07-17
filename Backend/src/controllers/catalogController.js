const catalogService = require('../services/catalogService');
const { successResponse } = require('../utils/apiResponse');

const getProductores = async (req, res, next) => {
  try {
    const data = await catalogService.getProductores();
    return successResponse(res, data, 'Productores obtenidos correctamente.');
  } catch (error) {
    next(error);
  }
};

const getProductos = async (req, res, next) => {
  try {
    const data = await catalogService.getProductos();
    return successResponse(res, data, 'Productos obtenidos correctamente.');
  } catch (error) {
    next(error);
  }
};

const getResponsables = async (req, res, next) => {
  try {
    const data = await catalogService.getResponsables();
    return successResponse(res, data, 'Responsables obtenidos correctamente.');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProductores,
  getProductos,
  getResponsables
};
