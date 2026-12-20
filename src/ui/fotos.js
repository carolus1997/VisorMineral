import { FOTOS } from '../data/fotos.js';

const texto = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** Foto real con su autor y licencia. Devuelve '' si no hay foto. */
export function foto(id, alt) {
  const f = FOTOS[id];
  if (!f) return '';
  return `<figure class="foto"><img src="${import.meta.env.BASE_URL}fotos/${id}.jpg" alt="${texto(f.pie || alt)}" loading="lazy" width="${f.w}" height="${f.h}">
    <figcaption>${f.pie ? `<b>${texto(f.pie)}</b><br>` : ''}📷 <a href="${f.url}" target="_blank" rel="noopener">${texto(f.autor)}</a> · ${f.lu ? `<a href="${f.lu}" target="_blank" rel="noopener">${f.lic}</a>` : f.lic}</figcaption></figure>`;
}
