// scripts/resetPassword.js
// Uso: node scripts/resetPassword.js USUARIO NUEVA_CONTRASENA
const bcrypt = require('bcryptjs');
const pool = require('../config/db');

(async () => {
  const [usuario, contrasena] = process.argv.slice(2);

  if (!usuario || !contrasena) {
    console.log('Uso: node scripts/resetPassword.js USUARIO NUEVA_CONTRASENA');
    process.exit(1);
  }
  if (contrasena.length < 8) {
    console.log('La contraseña debe tener al menos 8 caracteres');
    process.exit(1);
  }

  try {
    const hash = await bcrypt.hash(contrasena, 10);
    const r = await pool.query(
      'UPDATE usuario SET contrasenahash = $1 WHERE usuario = $2 RETURNING idusuario, usuario, rol',
      [hash, usuario]
    );
    console.log(r.rows.length ? 'Actualizado: ' + JSON.stringify(r.rows[0]) : 'No existe el usuario ' + usuario);
  } catch (e) {
    console.error('Error:', e.message);
  }
  process.exit(0);
})();



