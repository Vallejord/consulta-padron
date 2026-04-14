/**
 * Servicio de lectura de Google Sheets API v4 (solo API Key, sin OAuth).
 * La hoja debe ser pública o compartida como "Cualquiera con el enlace puede ver".
 */

/** Nombre del rango: primera fila = encabezados, columnas A:D */
export const SHEET_RANGE = 'Datos!A:D';

const CACHE_PREFIX = 'votacion_cache_';
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutos

/**
 * Obtiene variables de entorno expuestas por Vite (prefijo VITE_).
 */
function getEnv() {
  const sheetId = import.meta.env.VITE_SHEET_ID;
  const apiKey = import.meta.env.VITE_GOOGLE_API_KEY;
  return { sheetId, apiKey };
}

/**
 * Descarga los valores del rango indicado desde la API pública de Sheets.
 * @returns {Promise<string[][]>} Filas como arrays de strings
 */
export async function fetchSheetRows() {
  const { sheetId, apiKey } = getEnv();

  if (!sheetId || !apiKey) {
    throw new Error(
      'Faltan variables de entorno: VITE_SHEET_ID y/o VITE_GOOGLE_API_KEY.'
    );
  }

  const encodedRange = encodeURIComponent(SHEET_RANGE);
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${sheetId}/values/${encodedRange}?key=${encodeURIComponent(apiKey)}`;

  let response;
  try {
    response = await fetch(url);
  } catch (e) {
    // Sin red, DNS, etc.
    throw new Error(
      'No hay conexión o la solicitud falló. Comprobá tu internet e intentá de nuevo.'
    );
  }

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    if (response.status === 403 || response.status === 401) {
      throw new Error(
        'Acceso denegado: revisá que la API Key sea válida y que la hoja sea pública.'
      );
    }
    if (response.status === 404) {
      throw new Error(
        'No se encontró la hoja o el ID es incorrecto. Verificá VITE_SHEET_ID y el nombre de la pestaña (rango Datos!A:D).'
      );
    }
    throw new Error(
      `Error del servidor (${response.status}). Intentá más tarde. ${errText.slice(0, 120)}`
    );
  }

  const data = await response.json();
  const values = data.values;
  if (!Array.isArray(values)) {
    return [];
  }
  return values;
}

/**
 * Convierte filas crudas en objetos { dni, escuela, direccion, mesa }.
 * Ignora la primera fila (encabezados).
 */
export function rowsToRegistros(rows) {
  if (rows.length < 2) return [];
  const [, ...dataRows] = rows;
  return dataRows
    .map((cols) => {
      const [dni, escuela, direccion, mesa] = cols || [];
      return {
        dni: String(dni ?? '').trim(),
        escuela: String(escuela ?? '').trim(),
        direccion: String(direccion ?? '').trim(),
        mesa: String(mesa ?? '').trim(),
      };
    })
    .filter((r) => r.dni.length > 0);
}

/**
 * Busca un DNI en la lista (comparación como string normalizada).
 */
export function buscarPorDni(registros, dniNormalizado) {
  return registros.find((r) => r.dni === dniNormalizado) ?? null;
}

// --- Cache de resultados por DNI (10 minutos) ---

function cacheKey(dni) {
  return `${CACHE_PREFIX}${dni}`;
}

/**
 * Lee del localStorage un resultado cacheado si sigue vigente.
 * @returns {{ encontrado: boolean, registro?: object } | null} null = no hay cache o expiró
 */
export function leerCacheResultado(dniNormalizado) {
  try {
    const raw = localStorage.getItem(cacheKey(dniNormalizado));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (typeof parsed.t !== 'number') return null;
    if (Date.now() - parsed.t > CACHE_TTL_MS) {
      localStorage.removeItem(cacheKey(dniNormalizado));
      return null;
    }
    return {
      encontrado: parsed.encontrado === true,
      registro: parsed.registro ?? null,
    };
  } catch {
    return null;
  }
}

/**
 * Guarda en localStorage el resultado de una búsqueda (encontrado o no).
 */
export function guardarCacheResultado(dniNormalizado, encontrado, registro) {
  try {
    const payload = {
      t: Date.now(),
      encontrado,
      registro: encontrado ? registro : null,
    };
    localStorage.setItem(cacheKey(dniNormalizado), JSON.stringify(payload));
  } catch {
    // Quota exceeded u otro: la app sigue sin cache
  }
}
