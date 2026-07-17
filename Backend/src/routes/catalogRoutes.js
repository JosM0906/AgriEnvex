const express = require('express');
const controller = require('../controllers/catalogController');

const router = express.Router();

router.get('/productores', controller.getProductores);
router.get('/productos', controller.getProductos);
router.get('/responsables', controller.getResponsables);

module.exports = router;
