require('dotenv').config();

const app = require('./app');
const { getPool } = require('./config/database');

const port = process.env.PORT || 3000;

const startServer = async () => {
  try {
    await getPool();
    console.log('Conexión a SQL Server establecida correctamente.');

    app.listen(port, () => {
      console.log(`AgriEnvex API disponible en http://localhost:${port}`);
    });
  } catch (error) {
    console.error('No fue posible iniciar AgriEnvex API:', error.message);
    process.exit(1);
  }
};

startServer();
