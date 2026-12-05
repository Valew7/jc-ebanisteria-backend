# JC Ebanistería y Metal

Este proyecto es un sistema web para el taller JC Ebanistería y Metal, de Cali, que lleva más de 20 años fabricando muebles en madera (closets, cocinas, puertas) y piezas metálicas (rejas, puertas y ventanas).

Sirve para que el taller lleve sus pedidos y para que el cliente pueda ver cómo va su trabajo sin tener que preguntar.

Sitio publicado: https://jcebanisteria.duckdns.org

## Qué se puede hacer

- Registrar clientes y pedidos, y calcular el presupuesto.
- Hacer cotizaciones con su fecha de vigencia.
- Llevar el inventario de materiales. Si se pide más de lo que hay, avisa.
- Cambiar el estado de un pedido y dejar una nota que ve el cliente.
- Subir fotos de cómo va el trabajo.
- Mandarle al cliente un enlace único para que vea el estado, el historial y las fotos, sin crear cuenta.
- Enviarle ese enlace por WhatsApp desde el panel.
- Iniciar sesión como administrador u operario.

## Con qué está hecho

- **Backend:** Node.js, Express y PostgreSQL.
- **Frontend:** HTML, CSS y JavaScript (carpeta `jc-ebanisteria-frontend`).
- **Seguridad:** contraseñas cifradas con bcrypt, login con token JWT, Helmet y límite de intentos.
- **Nube:** Oracle Cloud con Nginx, pm2 y HTTPS.

## Cómo correrlo

1. Instalar Node.js y PostgreSQL, y crear la base de datos del proyecto.
2. Instalar las dependencias con `npm install`.
3. Crear un archivo `.env` con los datos de la base de datos y un `JWT_SECRET`. Este archivo no se sube a GitHub.
4. Arrancar el servidor con `node index.js`.
5. Abrir la carpeta `jc-ebanisteria-frontend` con Live Server para ver las páginas.

## Roles

- **Administrador:** puede hacer todo, incluso eliminar pedidos, materiales y fotos.
- **Operario:** puede ver y crear pedidos, cambiar estados, registrar material y subir fotos, pero no eliminar.

## Páginas

- **Sitio público:** servicios, trabajos, preguntas frecuentes y botón de WhatsApp.
- **Seguimiento:** lo que ve el cliente con su enlace.
- **Panel de administración:** pedidos, clientes, inventario, material usado, cotizaciones y fotos.

## Seguridad

- Las rutas del panel piden login y revisan el rol.
- Las fotos solo pueden ser JPG, PNG o WEBP de hasta 5 MB.
- La API y la base de datos no se pueden alcanzar desde internet, solo a través de Nginx.
- Desde afuera solo están abiertos los puertos 22, 80 y 443.
- El `.env` y las fotos no se suben al repositorio.

## Pruebas

Se probó a mano con Thunder Client y `curl`: pedidos con datos inválidos, borrar un pedido devolviendo el material, stock insuficiente, peticiones sin token y con token falso, un operario intentando entrar a una ruta de administrador y un código de seguimiento falso.

## Proyecto

Etapa productiva , SENA 