const alertaService = require('../services/alertaService');
const { successResponse } = require('../utils/apiResponse');

const getAlertas = async (req, res, next) => {
  try {
    const data = await alertaService.getAlertas(req.query.estado || 'ACTIVA');
    return successResponse(res, data, 'Alertas obtenidas correctamente.');
  } catch (error) {
    next(error);
  }
};

const atenderAlerta = async (req, res, next) => {
  try {
    const data = await alertaService.atenderAlerta(Number(req.params.id));
    return successResponse(res, data, 'Alerta atendida correctamente.');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAlertas,
  atenderAlerta
};
