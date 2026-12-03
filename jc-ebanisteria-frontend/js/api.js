//modificado 
async function api(ruta, opciones = {}) {
  const token = sessionStorage.getItem('token');
  const esArchivo = opciones.body instanceof FormData;

  const respuesta = await fetch(API_URL + ruta, {
    ...opciones,
    headers: {
    //aqui es donde se agregan los headers de la peticion, si es un archivo no se agrega el content-type, si hay token se agrega el authorization
      ...(esArchivo ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: 'Bearer ' + token } : {}),
      ...opciones.headers
    }
  });

  if (respuesta.status === 401 && !ruta.includes('/usuarios/login')) {
    sessionStorage.clear();
    window.location.href = 'login.html';
    return;
  }

  const datos = await respuesta.json().catch(() => ({}));
  return { ok: respuesta.ok, status: respuesta.status, datos };
}