const { getPool, sql } = require('../config/database');

const getAlertas = async (estado = 'ACTIVA') => {
  const pool = await getPool();
  const request = pool.request();

  if (estado === 'ACTIVA') {
    const result = await request.query(`
      SELECT *
      FROM agri.vw_AlertasActivas
      ORDER BY PrioridadOrden, FechaAlerta DESC;
    `);
    return result.recordset;
  }

  request.input('Estado', sql.VarChar(15), estado);
  const result = await request.query(`
    SELECT
      A.AlertaId,
      A.TipoAlerta,
      A.Nivel,
      A.Descripcion,
      A.DatosIntento,
      A.FechaAlerta,
      A.Estado,
      A.FechaAtencion,
      P.Codigo AS CodigoProductor,
      P.Nombre AS Productor,
      R.NumeroLote
    FROM agri.Alertas AS A
    LEFT JOIN agri.Productores AS P
      ON P.ProductorId = A.ProductorId
    LEFT JOIN agri.Recepciones AS R
      ON R.RecepcionId = A.RecepcionId
    WHERE A.Estado = @Estado
    ORDER BY A.FechaAlerta DESC;
  `);

  return result.recordset;
};

const atenderAlerta = async (alertaId) => {
  const pool = await getPool();
  const result = await pool
    .request()
    .input('AlertaId', sql.BigInt, alertaId)
    .execute('agri.sp_AtenderAlerta');

  return result.recordset[0];
};

module.exports = {
  getAlertas,
  atenderAlerta
};
