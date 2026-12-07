// Courbe de progrès en SVG : ligne douce, aire en dégradé, ligne d'objectif en pointillés,
// gros point et étiquette sur le dernier résultat. Toujours « mieux = en haut »,
// même pour le test de marche (où moins de secondes = mieux).
// La couleur vient du CSS (classe t-equilibre, t-marche ou t-chaise → variable --c).
import { TESTS, unite as u } from "./data.js";
import { dateCourte, nombre } from "./i18n.js";

let numero = 0; // identifiants uniques pour les dégradés quand plusieurs courbes sont sur la page

export function courbe(tests, cle, lang = "fr", { objectif = null, libelleObjectif = "" } = {}) {
  const pts = tests.filter((t) => t[cle] != null);
  if (pts.length < 2) return "";
  const L = 320, H = 172, mg = { g: 24, d: 24, h: 38, b: 30 };
  const vals = pts.map((p) => p[cle]);
  if (objectif != null) vals.push(objectif);
  let min = Math.min(...vals), max = Math.max(...vals);
  if (max - min < 2) { min -= 1; max += 1; }
  const pad = (max - min) * 0.12; min -= pad; max += pad;
  const haut = TESTS[cle].mieux === "haut";
  const x = (i) => mg.g + (i * (L - mg.g - mg.d)) / (pts.length - 1);
  const y = (v) => { const r = (v - min) / (max - min); return mg.h + (haut ? 1 - r : r) * (H - mg.h - mg.b); };
  const XY = pts.map((p, i) => [x(i), y(p[cle])]);
  const f = (n) => n.toFixed(1);

  // Ligne douce : courbes de Bézier à tangentes horizontales (aucun dépassement trompeur).
  let ligne = `M${f(XY[0][0])},${f(XY[0][1])}`;
  for (let i = 1; i < XY.length; i++) {
    const [x0, y0] = XY[i - 1], [x1, y1] = XY[i], dx = (x1 - x0) / 2;
    ligne += ` C${f(x0 + dx)},${f(y0)} ${f(x1 - dx)},${f(y1)} ${f(x1)},${f(y1)}`;
  }
  const bas = H - mg.b + 4;
  const aire = `${ligne} L${f(XY.at(-1)[0])},${bas} L${f(XY[0][0])},${bas} Z`;
  const g = `deg${++numero}`;
  const un = u(cle, lang);

  // Ligne d'objectif
  let obj = "";
  if (objectif != null) {
    const yo = f(y(objectif));
    obj = `<line x1="${mg.g}" x2="${L - mg.d}" y1="${yo}" y2="${yo}" class="obj"/>
      <text x="${mg.g - 4}" y="${yo - 7}" text-anchor="start" class="obj-txt">${libelleObjectif} ${nombre(objectif, lang)}${un}</text>`;
  }

  // Points, valeurs et dates (dates : toutes si peu de points, sinon premier et dernier)
  const points = pts.map((p, i) => {
    const [px, py] = XY[i], fin = i === pts.length - 1;
    const val = `${nombre(p[cle], lang)}${un}`;
    const date = pts.length <= 5 || i === 0 || fin ? `<text x="${f(px)}" y="${H - 8}" text-anchor="${i === 0 ? "start" : fin ? "end" : "middle"}" class="date">${dateCourte(p.date, lang)}</text>` : "";
    if (!fin) return `<circle cx="${f(px)}" cy="${f(py)}" r="4.5" class="pt"/><text x="${f(px)}" y="${f(py - 12)}" text-anchor="middle" class="val">${val}</text>${date}`;
    const lp = Math.max(44, val.length * 10 + 18);
    const bx = Math.min(L - lp - 2, Math.max(2, px - lp / 2));
    return `<circle cx="${f(px)}" cy="${f(py)}" r="11" class="halo"/><circle cx="${f(px)}" cy="${f(py)}" r="6.5" class="pt-fin"/>
      <rect x="${f(bx)}" y="${f(py - 38)}" width="${lp}" height="26" rx="13" class="bulle"/>
      <text x="${f(bx + lp / 2)}" y="${f(py - 20)}" text-anchor="middle" class="val-fin">${val}</text>${date}`;
  }).join("");

  return `<svg class="courbe t-${cle}" viewBox="0 0 ${L} ${H}" aria-hidden="true" focusable="false">
    <defs><linearGradient id="${g}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" class="deg-haut"/><stop offset="1" class="deg-bas"/></linearGradient></defs>
    ${obj}<path d="${aire}" fill="url(#${g})" class="aire"/><path d="${ligne}" class="ligne" pathLength="1"/>${points}</svg>`;
}
