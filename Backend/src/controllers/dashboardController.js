const dashboardService = require('../services/dashboardService');
const { successResponse } = require('../utils/apiResponse');

async function getDashboard(req, res, next) {
  try {
    const data = await dashboardService.getDashboard(req.query.fecha);

    return successResponse(
      res,
      data,
      'Dashboard obtenido correctamente.'
    );
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getDashboard,
};