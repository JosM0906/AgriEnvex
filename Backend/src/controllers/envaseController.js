const envaseService = require('../services/envaseService');
const { successResponse, errorResponse } = require('../utils/apiResponse');

const getSaldos = async (req, res, next) => {
  try {
    const data = await envaseService.getSaldos();
    return successResponse(res, data, 'Saldos obtenidos correctamente.');
  } catch (error) {
    next(error);
  }
};

const getSaldoProductor = async (req, res, next) => {
  try {
    const data = await envaseService.getSaldoProductor(Number(req.params.productorId));

    if (!data) {
      return errorResponse(res, 'No se encontró el productor solicitado.', 404);
    }

    return successResponse(res, data, 'Saldo obtenido correctamente.');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getSaldos,
  getSaldoProductor
};
