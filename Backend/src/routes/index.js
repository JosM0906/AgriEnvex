const express = require('express');
const catalogRoutes = require('./catalogRoutes');
const recepcionRoutes = require('./recepcionRoutes');
const dashboardRoutes = require('./dashboardRoutes');
const envaseRoutes = require('./envaseRoutes');
const alertaRoutes = require('./alertaRoutes');

const router = express.Router();

router.use('/catalogos', catalogRoutes);
router.use('/recepciones', recepcionRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/envases', envaseRoutes);
router.use('/alertas', alertaRoutes);

module.exports = router;
