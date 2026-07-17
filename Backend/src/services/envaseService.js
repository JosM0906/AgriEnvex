const { getPool, sql } = require('../config/database');

const getSaldos = async () => {
  const pool = await getPool();
  const result = await pool.request().query(`
    SELECT *
    FROM agri.vw_SaldoEnvasesPorProductor
    ORDER BY
      CASE EstadoSaldo
        WHEN 'CRITICO' THEN 1
        WHEN 'ATENCION' THEN 2
        ELSE 3
      END,
      SaldoActual DESC;
  `);

  return result.recordset;
};

const getSaldoProductor = async (productorId) => {
  const pool = await getPool();
  const result = await pool
    .request()
    .input('ProductorId', sql.Int, productorId)
    .execute('agri.sp_ConsultarSaldoProductor');

  return result.recordset[0] || null;
};

module.exports = {
  getSaldos,
  getSaldoProductor
};
