const { getPool, sql } = require('../config/database');

function calculatePercentage(currentValue, previousValue) {
  const current = Number(currentValue || 0);
  const previous = Number(previousValue || 0);

  if (previous === 0) return current === 0 ? 0 : 100;

  return Number((((current - previous) / previous) * 100).toFixed(1));
}

async function getDashboard(fecha) {
  const pool = await getPool();
  const request = pool.request();

  request.input('FechaSolicitada', sql.Date, fecha || null);

  const result = await request.query(`
    DECLARE @FechaConsulta DATE;

    SELECT @FechaConsulta = COALESCE(
      @FechaSolicitada,
      (SELECT MAX(Fecha) FROM agri.vw_ResumenRecepcionesDiarias),
      CAST(GETDATE() AS DATE)
    );

    IF NOT EXISTS (
      SELECT 1
      FROM agri.vw_ResumenRecepcionesDiarias
      WHERE Fecha = @FechaConsulta
    )
    BEGIN
      SELECT @FechaConsulta = COALESCE(
        (
          SELECT MAX(Fecha)
          FROM agri.vw_ResumenRecepcionesDiarias
          WHERE Fecha <= @FechaConsulta
        ),
        (SELECT MAX(Fecha) FROM agri.vw_ResumenRecepcionesDiarias),
        @FechaConsulta
      );
    END;

    DECLARE @FechaAnterior DATE = (
      SELECT MAX(Fecha)
      FROM agri.vw_ResumenRecepcionesDiarias
      WHERE Fecha < @FechaConsulta
    );

    SELECT @FechaConsulta AS FechaConsulta;

    SELECT
      ISNULL(TotalRecepciones, 0) AS TotalRecepciones,
      ISNULL(TotalKg, 0) AS TotalKg,
      ISNULL(TotalEnvasesEntregados, 0) AS TotalEnvasesEntregados,
      ISNULL(TotalEnvasesDevueltos, 0) AS TotalEnvasesDevueltos,
      ISNULL(VariacionNetaEnvases, 0) AS VariacionNetaEnvases
    FROM agri.vw_ResumenRecepcionesDiarias
    WHERE Fecha = @FechaConsulta;

    SELECT
      ISNULL(TotalRecepciones, 0) AS TotalRecepciones,
      ISNULL(TotalKg, 0) AS TotalKg,
      ISNULL(VariacionNetaEnvases, 0) AS VariacionNetaEnvases
    FROM agri.vw_ResumenRecepcionesDiarias
    WHERE Fecha = @FechaAnterior;

    SELECT COUNT(*) AS AlertasActivas
    FROM agri.vw_AlertasActivas;

    SELECT COUNT(*) AS AlertasAnteriores
    FROM agri.Alertas
    WHERE @FechaAnterior IS NOT NULL
      AND CAST(FechaAlerta AS DATE) = @FechaAnterior;

    SELECT ISNULL(SUM(SaldoActual), 0) AS EnvasesEnCirculacion
    FROM agri.vw_SaldoEnvasesPorProductor;

    SELECT Fecha, TotalRecepciones, TotalKg
    FROM (
      SELECT TOP (7)
        Fecha,
        TotalRecepciones,
        TotalKg
      FROM agri.vw_ResumenRecepcionesDiarias
      WHERE Fecha <= @FechaConsulta
      ORDER BY Fecha DESC
    ) AS UltimosDias
    ORDER BY Fecha ASC;

    SELECT
      Producto,
      SUM(TotalKg) AS TotalKg,
      SUM(TotalRecepciones) AS TotalRecepciones
    FROM agri.vw_RecepcionesPorProductoDia
    WHERE Fecha = @FechaConsulta
    GROUP BY Producto
    ORDER BY TotalKg DESC;

    SELECT TOP (8)
      RecepcionId,
      NumeroLote,
      FechaRecepcion,
      Productor,
      Producto,
      PesoKg,
      Calidad,
      EstadoRegistro
    FROM agri.vw_RecepcionesDetalladas
    ORDER BY FechaRecepcion DESC;
  `);

  const fechaConsulta = result.recordsets[0]?.[0]?.FechaConsulta || null;
  const resumenDia = result.recordsets[1]?.[0] || {
    TotalRecepciones: 0,
    TotalKg: 0,
    TotalEnvasesEntregados: 0,
    TotalEnvasesDevueltos: 0,
    VariacionNetaEnvases: 0,
  };
  const resumenAnterior = result.recordsets[2]?.[0] || {
    TotalRecepciones: 0,
    TotalKg: 0,
    VariacionNetaEnvases: 0,
  };
  const alertasActivas = Number(result.recordsets[3]?.[0]?.AlertasActivas || 0);
  const alertasAnteriores = Number(result.recordsets[4]?.[0]?.AlertasAnteriores || 0);
  const envasesEnCirculacion = Number(
    result.recordsets[5]?.[0]?.EnvasesEnCirculacion || 0,
  );

  return {
    fechaConsulta,
    resumenDia,
    comparacion: {
      RecepcionesPorcentaje: calculatePercentage(
        resumenDia.TotalRecepciones,
        resumenAnterior.TotalRecepciones,
      ),
      KgPorcentaje: calculatePercentage(
        resumenDia.TotalKg,
        resumenAnterior.TotalKg,
      ),
      EnvasesPorcentaje: calculatePercentage(
        resumenDia.VariacionNetaEnvases,
        resumenAnterior.VariacionNetaEnvases,
      ),
      AlertasPorcentaje: calculatePercentage(
        alertasActivas,
        alertasAnteriores,
      ),
    },
    alertasActivas,
    envasesEnCirculacion,
    recepcionesPorDia: result.recordsets[6] || [],
    recepcionesPorProducto: result.recordsets[7] || [],
    ultimasRecepciones: result.recordsets[8] || [],
  };
}

module.exports = { getDashboard };