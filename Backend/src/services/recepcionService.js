const { getPool, sql } = require('../config/database');

const getRecepciones = async ({ productorId, productoId, fechaDesde, fechaHasta }) => {
  const pool = await getPool();
  const request = pool.request();

  let query = `
    SELECT *
    FROM agri.vw_RecepcionesDetalladas
    WHERE 1 = 1
  `;

  if (productorId) {
    request.input('ProductorId', sql.Int, Number(productorId));
    query += ' AND ProductorId = @ProductorId';
  }

  if (productoId) {
    request.input('ProductoId', sql.Int, Number(productoId));
    query += ' AND ProductoId = @ProductoId';
  }

  if (fechaDesde) {
    request.input('FechaDesde', sql.Date, fechaDesde);
    query += ' AND Fecha >= @FechaDesde';
  }

  if (fechaHasta) {
    request.input('FechaHasta', sql.Date, fechaHasta);
    query += ' AND Fecha <= @FechaHasta';
  }

  query += ' ORDER BY FechaRecepcion DESC;';

  const result = await request.query(query);
  return result.recordset;
};

const createRecepcion = async (payload) => {
  const pool = await getPool();
  const request = pool.request();

  request.input('ProductorId', sql.Int, payload.productorId);
  request.input('ProductoId', sql.Int, payload.productoId);
  request.input('ResponsableId', sql.Int, payload.responsableId);
  request.input('NumeroLote', sql.VarChar(40), payload.numeroLote);
  request.input('PesoKg', sql.Decimal(10, 2), payload.pesoKg);
  request.input('Calidad', sql.VarChar(20), payload.calidad);
  request.input('EnvasesEntregados', sql.Int, payload.envasesEntregados || 0);
  request.input('EnvasesDevueltos', sql.Int, payload.envasesDevueltos || 0);
  request.input(
    'FechaRecepcion',
    sql.DateTime2,
    payload.fechaRecepcion ? new Date(payload.fechaRecepcion) : null
  );
  request.input(
    'Observaciones',
    sql.VarChar(300),
    payload.observaciones || null
  );

  const result = await request.execute('agri.sp_RegistrarRecepcion');
  return result.recordset[0];
};

module.exports = {
  getRecepciones,
  createRecepcion
};
