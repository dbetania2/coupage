import { getAccessToken, refreshAccessToken } from './auth';

// Convierte cualquier formato de cabeceras de fetch en un objeto simple clave-valor
function copiarCabeceras(headersOriginales?: HeadersInit): Record<string, string> {
  const resultado: Record<string, string> = {};
  if (!headersOriginales) {
    return resultado;
  }

  const instancia = new Headers(headersOriginales);
  instancia.forEach((valor, clave) => {
    resultado[clave] = valor;
  });
  return resultado;
}

// Hace un pedido HTTP agregando el token de admin; si da 401 por vencimiento, lo renueva una vez y reintenta
export async function fetchConTokenAdmin(
  url: string,
  opcionesBase: RequestInit = {}
): Promise<Response> {
  const cabecerasPrimerIntento = copiarCabeceras(opcionesBase.headers);
  const tokenActual = getAccessToken();

  if (tokenActual) {
    cabecerasPrimerIntento.Authorization = `Bearer ${tokenActual}`;
  }

  const opcionesPrimerIntento: RequestInit = {
    ...opcionesBase,
    headers: cabecerasPrimerIntento,
  };

  const primeraRespuesta = await fetch(url, opcionesPrimerIntento);
  if (primeraRespuesta.status !== 401) {
    return primeraRespuesta;
  }

  // Si dio 401, pedimos un access token nuevo usando el refresh token guardado
  const tokenRenovado = await refreshAccessToken();
  if (!tokenRenovado) {
    return primeraRespuesta;
  }

  const cabecerasReintento = copiarCabeceras(opcionesBase.headers);
  cabecerasReintento.Authorization = `Bearer ${tokenRenovado}`;

  const opcionesReintento: RequestInit = {
    ...opcionesBase,
    headers: cabecerasReintento,
  };

  const segundaRespuesta = await fetch(url, opcionesReintento);
  return segundaRespuesta;
}

