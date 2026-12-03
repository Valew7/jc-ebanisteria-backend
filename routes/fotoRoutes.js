
const express = require('express');
const router = express.Router({ mergeParams: true }); 
const fotoController = require('../controllers/fotoController');

router.get('/', fotoController.listarFotos);
router.post('/', fotoController.subirFoto);

module.exports = router;