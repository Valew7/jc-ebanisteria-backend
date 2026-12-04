// index.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

const { verificarToken, soloRol } = require('./middleware/auth');

const clienteRoutes = require('./routes/clienteRoutes');
const usuarioRoutes = require('./routes/usuarioRoutes');
const productoServicioRoutes = require('./routes/productoServicioRoutes');
const materialRoutes = require('./routes/materialRoutes');
const pedidoRoutes = require('./routes/pedidoRoutes');
const fotoRoutes = require('./routes/fotoRoutes');
const { CARPETA_FOTOS } = require('./controllers/fotoController');

// Sin clave secreta no se pueden firmar tokens: mejor no arrancar
if (!process.env.JWT_SECRET) {
  console.error('Falta JWT_SECRET en el archivo .env');
  process.exit(1);
}

const app = express();
app.set('trust proxy', 1); // añadido para que la ip del cliente sea la correcta si se usa un proxy inverso (nginx, etc.)

app.use(helmet());
const origenes = (process.env.CORS_ORIGIN || 'http://localhost:5500,http://127.0.0.1:5500').split(',');
app.use(cors({ origin: origenes }));
app.use(express.json());

// aqui lo que sirve las fotos de pedidos, que están fuera del código, en la carpeta uploads o la que se defina en FOTOS_DIR
app.use('/api/fotos', express.static(CARPETA_FOTOS, {
  setHeaders: (res) => res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin')
}));
app.use('/api/pedidos/:id/fotos', verificarToken, fotoRoutes);

// Rutas protegidas: requieren token (admin u operario)
app.use('/api/clientes', verificarToken, clienteRoutes);
app.use('/api/productos', verificarToken, productoServicioRoutes);
app.use('/api/materiales', verificarToken, materialRoutes);
app.use('/api/cotizaciones', verificarToken, require('./routes/cotizacionRoutes'));
app.use('/api/materialusado', verificarToken, require('./routes/materialUsadoRoutes'));

// Pedidos: con token; eliminar un pedido es solo para admin
app.use(
  '/api/pedidos',
  verificarToken,
  (req, res, next) => (req.method === 'DELETE' ? soloRol('admin')(req, res, next) : next()),
  pedidoRoutes
);

// Usuarios: el login es libre y lo demás es solo admin (se controla dentro de usuarioRoutes)
app.use('/api/usuarios', usuarioRoutes);

// Seguimiento del cliente: público, sin token
app.use('/api/publico', require('./routes/publicoRoutes'));

app.get('/', (req, res) => {
  res.send('API JC Ebanistería funcionando');
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, '127.0.0.1', () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});