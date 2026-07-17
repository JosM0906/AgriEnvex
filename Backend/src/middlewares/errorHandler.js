const { errorResponse } = require('../utils/apiResponse');

const notFoundHandler = (req, res) =>
  errorResponse(res, `Ruta no encontrada: ${req.method} ${req.originalUrl}`, 404);

const errorHandler = (error, req, res, next) => {
  console.error(error);

  const sqlMessage = error?.originalError?.info?.message || error?.message;
  const sqlNumber = error?.originalError?.info?.number || error?.number;

  const isBusinessError =
    Number(sqlNumber) >= 51000 &&
    Number(sqlNumber) <= 51999;

  return errorResponse(
    res,
    sqlMessage || 'Ocurrió un error interno en el servidor.',
    isBusinessError ? 400 : 500
  );
};

module.exports = {
  notFoundHandler,
  errorHandler
};
