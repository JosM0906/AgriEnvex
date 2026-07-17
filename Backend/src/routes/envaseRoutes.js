const express = require('express');
const controller = require('../controllers/envaseController');

const router = express.Router();

router.get('/saldos', controller.getSaldos);
router.get('/saldos/:productorId', controller.getSaldoProductor);

module.exports = router;
