// agregado 
const express = require('express');
const router = express.Router({ mergeParams: true }); 
const fotoController = require('../controllers/fotoController');
const { soloRol } = require('../middleware/auth');

router.get('/', fotoController.listarFotos);
router.post('/', fotoController.subirFoto);
router.delete('/:idfoto', soloRol('admin'), fotoController.eliminarFoto);

module.exports = router;