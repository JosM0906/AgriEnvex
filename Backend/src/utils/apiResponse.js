const successResponse = (res, data, message = 'Operación realizada correctamente.', status = 200) =>
  res.status(status).json({
    success: true,
    message,
    data
  });

const errorResponse = (res, message, status = 500, details = null) =>
  res.status(status).json({
    success: false,
    message,
    ...(details ? { details } : {})
  });

module.exports = {
  successResponse,
  errorResponse
};
