
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const pool = require('../config/db');

// codigo para subir fotos de pedidos, con multer y validación de tipo y tamaño
const CARPETA_FOTOS = path.resolve(process.env.FOTOS_DIR || './uploads');
fs.mkdirSync(CARPETA_FOTOS, { recursive: true });

const EXTENSIONES = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };

const subir = multer({
  storage: multer.diskStorage({
    destination: CARPETA_FOTOS,
    // Nombre aleatorio: no se puede adivinar ni pisar otro archivo estando en el mismo directorio
    filename: (req, file, cb) => cb(null, crypto.randomBytes(16).toString('hex') + EXTENSIONES[file.mimetype])
  }),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) =>
    EXTENSIONES[file.mimetype] ? cb(null, true) : cb(new Error('TIPO_NO_VALIDO'))
}).single('foto');

// Comprueba los primeros bytes del archivo: el tipo que declara el navegador no basta
function esImagenReal(ruta) {
  const inicio = Buffer.alloc(12);
  const archivo = fs.openSync(ruta, 'r');
  fs.readSync(archivo, inicio, 0, 12, 0);
  fs.closeSync(archivo);

  const esJpg = inicio.toString('hex').startsWith('ffd8ff');
  const esPng = inicio.toString('hex').startsWith('89504e47');
  const esWebp = inicio.toString('ascii', 0, 4) === 'RIFF' && inicio.toString('ascii', 8, 12) === 'WEBP';
  return esJpg || esPng || esWebp;
}

// esto es el controlador que se llama desde routes/pedidoRoutes.js para subir fotos de pedidos
exports.subirFoto = (req, res) => {
  subir(req, res, async (error) => {
    if (error) {
      const mensaje =
        error.code === 'LIMIT_FILE_SIZE' ? 'La foto pesa más de 5 MB'
        : error.message === 'TIPO_NO_VALIDO' ? 'Solo se permiten fotos JPG, PNG o WEBP'
        : 'No se pudo subir la foto';
      return res.status(400).json({ mensaje });
    }
    if (!req.file) {
      return res.status(400).json({ mensaje: 'Adjunta una foto' });
    }

    const rutaFoto = req.file.path;
    const borrarArchivo = () => fs.unlink(rutaFoto, () => {});

    try {
      const descripcion = (req.body.descripcion || '').trim();
      if (descripcion.length > 200) {
        borrarArchivo();
        return res.status(400).json({ mensaje: 'La descripción no puede superar 200 caracteres' });
      }
      if (!esImagenReal(rutaFoto)) {
        borrarArchivo();
        return res.status(400).json({ mensaje: 'El archivo no es una imagen válida' });
      }

      const pedido = await pool.query('SELECT idpedido FROM pedido WHERE idpedido = $1', [req.params.id]);
      if (pedido.rows.length === 0) {
        borrarArchivo();
        return res.status(404).json({ mensaje: 'Pedido no encontrado' });
      }

      const resultado = await pool.query(
        `INSERT INTO foto_pedido (idpedido, archivo, descripcion, idusuario)
         VALUES ($1, $2, $3, $4) RETURNING idfoto, archivo, descripcion, fecha`,
        [req.params.id, req.file.filename, descripcion || null, req.usuario.idusuario]
      );
      res.status(201).json({ mensaje: 'Foto subida', foto: resultado.rows[0] });
    } catch (e) {
      borrarArchivo();
      res.status(500).json({ mensaje: 'Error al guardar la foto' });
    }
  });
};

exports.listarFotos = async (req, res) => {
  try {
    const resultado = await pool.query(
      'SELECT idfoto, archivo, descripcion, fecha FROM foto_pedido WHERE idpedido = $1 ORDER BY fecha DESC',
      [req.params.id]
    );
    res.json(resultado.rows);
  } catch (e) {
    res.status(500).json({ mensaje: 'Error al obtener las fotos' });
  }
};
// agregado nuevo endpoint para eliminar fotos de pedidos, con validación de idfoto y idpedido
exports.eliminarFoto = async (req, res) => {
  try {
    if (!/^\d+$/.test(req.params.idfoto)) {
      return res.status(400).json({ mensaje: 'Foto no válida' });
    }

    const resultado = await pool.query(
      'DELETE FROM foto_pedido WHERE idfoto = $1 AND idpedido = $2 RETURNING archivo',
      [req.params.idfoto, req.params.id]
    );
    if (resultado.rows.length === 0) {
      return res.status(404).json({ mensaje: 'Foto no encontrada' });
    }

    fs.unlink(path.join(CARPETA_FOTOS, path.basename(resultado.rows[0].archivo)), () => {});
    res.json({ mensaje: 'Foto eliminada' });
  } catch (e) {
    res.status(500).json({ mensaje: 'Error al eliminar la foto' });
  }
};
exports.CARPETA_FOTOS = CARPETA_FOTOS; 