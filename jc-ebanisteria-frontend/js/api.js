// js/api.js
async function api(ruta, opciones = {}) {
  const token = sessionStorage.getItem('token');

  const respuesta = await fetch(API_URL + ruta, {
    ...opciones,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: 'Bearer ' + token } : {}),
      ...opciones.headers
    }
  });

  // Token vencido o inválido: volver al login (excepto en el login mismo)
  if (respuesta.status === 401 && !ruta.includes('/usuarios/login')) {
    sessionStorage.clear();
    window.location.href = 'login.html';
    return;
  }

  const datos = await respuesta.json();
  return { ok: respuesta.ok, status: respuesta.status, datos };
}