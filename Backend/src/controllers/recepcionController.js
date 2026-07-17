const recepcionService = require('../services/recepcionService');
const { successResponse, errorResponse } = require('../utils/apiResponse');

const getRecepciones = async (req, res, next) => {
  try {
    const data = await recepcionService.getRecepciones(req.query);
    return successResponse(res, data, 'Recepciones obtenidas correctamente.');
  } catch (error) {
    next(error);
  }
};

const createRecepcion = async (req, res, next) => {
  try {
    const {
      productorId,
      productoId,
      responsableId,
      numeroLote,
      pesoKg,
      calidad
    } = req.body;

    if (
      !productorId ||
      !productoId ||
      !responsableId ||
      !numeroLote ||
      pesoKg === undefined ||
      !calidad
    ) {
      return errorResponse(
        res,
        'Productor, producto, responsable, lote, peso y calidad son obligatorios.',
        400
      );
    }

    const data = await recepcionService.createRecepcion(req.body);
    return successResponse(
      res,
      data,
      data?.Mensaje || 'Recepción registrada correctamente.',
      201
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getRecepciones,
  createRecepcion
};
