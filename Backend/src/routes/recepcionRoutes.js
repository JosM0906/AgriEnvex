const express = require('express');
const controller = require('../controllers/recepcionController');

const router = express.Router();

router.get('/', controller.getRecepciones);
router.post('/', controller.createRecepcion);

module.exports = router;
