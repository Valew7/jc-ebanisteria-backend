// middleware/auth.js
const jwt = require('jsonwebtoken');

// Exige un token válido en el encabezado: Authorization: Bearer <token>
exports.verificarToken = (req, res, next) => {
  const cabecera = req.headers.authorization || '';
  const [tipo, token] = cabecera.split(' ');

  if (tipo !== 'Bearer' || !token) {
    return res.status(401).json({ mensaje: 'Token requerido' });
  }

  try {
    // Deja los datos del usuario disponibles para el resto de la petición
    req.usuario = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (error) {
    return res.status(401).json({ mensaje: 'Token inválido o vencido' });
  }
};

// Deja pasar solo a los roles indicados. Va siempre después de verificarToken.
// Ejemplo: soloRol('admin')
exports.soloRol = (...roles) => (req, res, next) => {
  if (!req.usuario || !roles.includes(req.usuario.rol)) {
    return res.status(403).json({ mensaje: 'No tienes permiso para esta acción' });
  }
  next();
};