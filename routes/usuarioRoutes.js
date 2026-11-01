// routes/usuarioRoutes.js
const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const usuarioController = require('../controllers/usuarioController');
const { verificarToken, soloRol } = require('../middleware/auth');

// Máximo 10 intentos de login por IP cada 15 minutos
const limitadorLogin = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { mensaje: 'Demasiados intentos de inicio de sesión. Intenta de nuevo en 15 minutos.' }
});

// El login es la única ruta de usuarios sin token (va antes del router.use)
router.post('/login', limitadorLogin, usuarioController.login);

// Todo lo demás: token válido y rol admin
router.use(verificarToken, soloRol('admin'));

router.get('/', usuarioController.getUsuarios);
router.get('/:id', usuarioController.getUsuarioById);
router.post('/', usuarioController.createUsuario);
router.put('/:id', usuarioController.updateUsuario);
router.delete('/:id', usuarioController.deleteUsuario);

module.exports = router;