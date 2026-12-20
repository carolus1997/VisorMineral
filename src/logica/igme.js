// Consultas en directo a servicios públicos: IGME (geología), IGN (pueblos) y AEMA (espacios protegidos).
const IGME = 'https://mapas.igme.es/gis/rest/services/';
const AEMA = 'https://bio.discomap.eea.europa.eu/arcgis/rest/services/ProtectedSites/';
const MAGNA = IGME + 'Cartografia_Geologica/IGME_MAGNA_50/MapServer/11';
const LITO = IGME + 'Cartografia_Tematica/IGME_Litoestratigrafico_200/MapServer/2';
const PROTEGIDOS = [AEMA + 'NatDAv24_Dyna_WM/MapServer/3', AEMA + 'NatDAv24_Dyna_WM/MapServer/1', AEMA + 'Natura2000_Dyna_WM/MapServer/2', AEMA + 'Natura2000_Dyna_WM/MapServer/3'];

async function pedir(url, parametros, ms = 20000) {
  const r = await fetch(url + '?' + new URLSearchParams(parametros), { signal: AbortSignal.timeout(ms) });
  if (!r.ok) throw new Error('http ' + r.status);
  const d = await r.json();
  if (d.error) throw new Error(d.error.message);
  return d;
}
const enPunto = ([lon, lat]) => ({ geometry: `${lon.toFixed(3)},${lat.toFixed(3)}`, geometryType: 'esriGeometryPoint', inSR: 4326, spatialRel: 'esriSpatialRelIntersects', outFields: '*', returnGeometry: false, f: 'json' });

/** Rocas cartografiadas a menos de "km" del punto: { unidades, edades } */
export async function rocasCerca(punto, km = 4) {
  const p = { ...enPunto(punto), distance: km * 1000, units: 'esriSRUnit_Meter' };
  const res = await Promise.allSettled([pedir(MAGNA + '/query', p), pedir(LITO + '/query', p)]);
  if (res.every((r) => r.status === 'rejected')) throw new Error('El IGME no responde');
  const filas = res.flatMap((r) => (r.status === 'fulfilled' ? r.value.features.map((f) => f.attributes) : []));
  return {
    unidades: [...new Set(filas.map((f) => (f.DLO || '').trim()).filter((t) => t.length > 2))],
    edades: [...new Set(filas.map((f) => f.SISTEMA).filter(Boolean))],
  };
}

/** Nombres de los espacios protegidos que contienen el punto. null = no se pudo comprobar. */
export async function espaciosProtegidos(punto) {
  const res = await Promise.allSettled(PROTEGIDOS.map((u) => pedir(u + '/query', enPunto(punto), 12000)));
  const todos = res.flatMap((r) => (r.status === 'fulfilled' ? r.value.features.map((f) => f.attributes.siteName || f.attributes.SITENAME) : [])).filter(Boolean);
  // Los dos inventarios repiten espacios con grafías distintas ("Níjar" y "Nijar").
  const clave = (t) => t.normalize('NFD').replace(/[^a-zA-Z]/g, '').toLowerCase();
  const nombres = [...new Map(todos.map((t) => [clave(t), t])).values()];
  // Si algún servicio falló y los demás no encontraron nada, no podemos decir que esté libre.
  if (!nombres.length && res.some((r) => r.status === 'rejected')) return null;
  return nombres;
}

/** Terrenos cuya descripción contiene alguno de los textos, como GeoJSON. */
export async function terrenos(textos, [oeste, sur, este, norte]) {
  const where = textos.map((t) => `DLO LIKE '%${t}%'`).join(' OR ');
  return pedir(LITO + '/query', {
    where, geometry: [oeste, sur, este, norte].map((v) => v.toFixed(3)).join(','), geometryType: 'esriGeometryEnvelope', inSR: 4326, outSR: 4326,
    outFields: 'DLO', returnGeometry: true, maxAllowableOffset: 0.002, geometryPrecision: 4, f: 'geojson',
  }, 30000);
}

const IGN = 'https://www.cartociudad.es/geocoder/api/geocoder/';
/** Municipios y poblaciones que coinciden con el texto. */
export async function buscarPueblo(texto) {
  const d = await pedir(IGN + 'candidates', { q: texto, limit: 25, no_process: 'callejero,portal,toponimo,carretera,expendeduria,punto_recarga_electrica,ngbe,refcatastral' }, 12000);
  return (Array.isArray(d) ? d : []).filter((x) => /^(municipio|poblacion)$/i.test(x.type)).slice(0, 6);
}
/** Coordenadas de un resultado de buscarPueblo. */
export async function situarPueblo(x) {
  const d = await pedir(IGN + 'find', { q: x.address, type: x.type, id: x.id }, 12000);
  const r = Array.isArray(d) ? d[0] : d;
  if (!r?.lat || !r?.lng) throw new Error('sin coordenadas');
  return [r.lng, r.lat];
}

export const CAPAS = {
  base: 'https://www.ign.es/wmts/ign-base?layer=IGNBaseTodo&style=default&tilematrixset=GoogleMapsCompatible&Service=WMTS&Request=GetTile&Version=1.0.0&Format=image/jpeg&TileMatrix={z}&TileCol={x}&TileRow={y}',
  geologia: { url: IGME + 'Cartografia_Geologica/IGME_Geologico_1M/MapServer', capas: 'show:4' },
  protegidos: { url: AEMA + 'NatDAv24_Dyna_WM/MapServer', capas: 'show:1,3,4' },
};
