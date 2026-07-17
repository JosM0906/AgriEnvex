const { getPool } = require('../config/database');

const getProductores = async () => {
  const pool = await getPool();
  const result = await pool.request().query(`
    SELECT
      ProductorId,
      Codigo,
      Nombre,
      Telefono,
      Comunidad,
      LimiteEnvases,
      Estado
    FROM agri.Productores
    WHERE Estado = 1
    ORDER BY Nombre;
  `);

  return result.recordset;
};

const getProductos = async () => {
  const pool = await getPool();
  const result = await pool.request().query(`
    SELECT
      ProductoId,
      Codigo,
      Nombre,
      PesoMinimoKg,
      PesoMaximoKg,
      Estado
    FROM agri.Productos
    WHERE Estado = 1
    ORDER BY Nombre;
  `);

  return result.recordset;
};

const getResponsables = async () => {
  const pool = await getPool();
  const result = await pool.request().query(`
    SELECT
      ResponsableId,
      Codigo,
      Nombre,
      Puesto,
      Estado
    FROM agri.Responsables
    WHERE Estado = 1
    ORDER BY Nombre;
  `);

  return result.recordset;
};

module.exports = {
  getProductores,
  getProductos,
  getResponsables
};
