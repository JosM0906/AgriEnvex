const express = require('express');
const controller = require('../controllers/alertaController');

const router = express.Router();

router.get('/', controller.getAlertas);
router.put('/:id/atender', controller.atenderAlerta);

module.exports = router;
