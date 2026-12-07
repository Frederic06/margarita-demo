// Briques d'interface partagées par le côté coach et le côté client :
// échappement HTML, message bref, boîte de dialogue, anneaux, calendriers, avatar,
// confettis, préférences d'affichage (très grand texte, thème clair ou sombre).
import { aujourdhui, decaler, lundiDe, versDate } from "./data.js";
import { jourSemaine } from "./i18n.js";
import { ic } from "./icones.js";

export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const mouvementReduit = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---------- Liens de contact ----------
export const lienSms = (texte, num = "") => `sms:${num}?&body=${encodeURIComponent(texte)}`;
export const lienTel = (num) => `tel:${num}`;
export const lienWhatsApp = (num, texte = "") => `https://wa.me/${num}${texte ? `?text=${encodeURIComponent(texte)}` : ""}`;

// ---------- Message bref ----------
let minuterie;
export function toast(msg) {
  let el = document.getElementById("toast");
  if (!el) { el = document.createElement("div"); el.id = "toast"; el.setAttribute("role", "status"); el.setAttribute("aria-live", "polite"); document.body.append(el); }
  el.textContent = msg; el.className = "visible";
  clearTimeout(minuterie); minuterie = setTimeout(() => (el.className = ""), 2400);
}

export async function copier(texte, msgOk = "Copié") {
  try { await navigator.clipboard.writeText(texte); toast(msgOk); }
  catch { window.prompt("Copiez :", texte); }
}

// ---------- Boîte de dialogue (remplace prompt et confirm, plus belle et plus lisible) ----------
// champs : HTML de champs de formulaire (name=…). Renvoie un objet des valeurs, ou null si annulé.
export function dialogue({ titre, texte = "", champs = "", ok = "Valider", annuler = "Annuler", danger = false }) {
  return new Promise((resoudre) => {
    const d = document.createElement("dialog");
    d.className = "dialogue";
    d.innerHTML = `<form method="dialog">
      <h2>${titre}</h2>${texte ? `<p>${texte}</p>` : ""}${champs}
      <div class="dialogue-boutons">
        <button value="non" class="bouton secondaire" formnovalidate>${annuler}</button>
        <button value="oui" class="bouton ${danger ? "danger" : "principal"}">${ok}</button>
      </div></form>`;
    document.body.append(d);
    const f = d.querySelector("form");
    d.addEventListener("close", () => {
      const valeurs = d.returnValue === "oui" ? Object.fromEntries(new FormData(f)) : null;
      d.remove();
      resoudre(valeurs);
    });
    d.showModal();
    (d.querySelector("input, textarea, select") || d.querySelector('button[value="oui"]')).focus();
  });
}
export const confirmer = (titre, texte, ok = "Confirmer", danger = false) => dialogue({ titre, texte, ok, danger }).then((v) => v !== null);

// ---------- Avatar : initiale sur fond coloré ----------
export const avatar = (c, taille = "") => `<span class="avatar av-${(c.couleur ?? 0) % 6} ${taille}" aria-hidden="true">${esc(c.prenom[0] || "?")}</span>`;

// ---------- Anneaux de progrès, façon montre de sport ----------
// parts : { equilibre, marche, chaise } entre 0 et 1. Trois anneaux concentriques.
export function anneaux(parts, { taille = 132, libelle = "" } = {}) {
  const ep = 12, cles = ["equilibre", "marche", "chaise"];
  const cercles = cles.map((k, i) => {
    const r = 60 - ep / 2 - i * (ep + 3);
    const p = Math.round((parts[k] || 0) * 100);
    return `<circle class="piste t-${k}" cx="64" cy="64" r="${r}" stroke-width="${ep}" pathLength="100"/>
      ${p > 0 ? `<circle class="arc t-${k}" cx="64" cy="64" r="${r}" stroke-width="${ep}" pathLength="100" style="--fin:${100 - p};animation-delay:${i * 120}ms"/>` : ""}`;
  }).join("");
  return `<svg class="anneaux" width="${taille}" height="${taille}" viewBox="0 0 128 128" role="img" aria-label="${esc(libelle)}"><g transform="rotate(-90 64 64)">${cercles}</g></svg>`;
}
// Un seul anneau avec un chiffre au centre (fiche du test).
export function anneau(part, cle, centre = "", taille = 76) {
  const p = Math.round(part * 100);
  return `<span class="anneau-seul" style="width:${taille}px;height:${taille}px"><svg viewBox="0 0 64 64" width="${taille}" height="${taille}" aria-hidden="true"><g transform="rotate(-90 32 32)">
    <circle class="piste t-${cle}" cx="32" cy="32" r="26" stroke-width="7" pathLength="100"/>
    ${p > 0 ? `<circle class="arc t-${cle}" cx="32" cy="32" r="26" stroke-width="7" pathLength="100" style="--fin:${100 - p}"/>` : ""}</g></svg>
    <span class="anneau-centre"><span>${centre}</span></span></span>`;
}

// ---------- Calendriers de régularité ----------
// jours : { "2026-12-07": 1 (exercices) | 2 (séance) | 3 (les deux) }
export function calendrierSemaines(jours, lang = "fr", semaines = 12, libelle = "") {
  const auj = aujourdhui();
  const debut = decaler(lundiDe(auj), -7 * (semaines - 1));
  let cases = "";
  for (let s = 0; s < semaines; s++) for (let j = 0; j < 7; j++) {
    const date = decaler(debut, s * 7 + j);
    const n = date > auj ? "futur" : `n${jours[date] || 0}`;
    cases += `<span class="cal-case ${n}${date === auj ? " auj" : ""}" style="grid-column:${s + 2};grid-row:${j + 1}" title="${date}"></span>`;
  }
  const noms = [0, 2, 4].map((j) => `<span class="cal-jour" style="grid-row:${j + 1}">${jourSemaine(decaler(debut, j), lang, "narrow")}</span>`).join("");
  return `<div class="cal-semaines" role="img" aria-label="${esc(libelle)}" style="--semaines:${semaines}">${noms}${cases}</div>`;
}

export function calendrierMois(jours, lang = "fr", ref = aujourdhui()) {
  const premier = ref.slice(0, 8) + "01";
  const decalage = (versDate(premier).getDay() + 6) % 7;
  const nbJours = new Date(versDate(premier).getFullYear(), versDate(premier).getMonth() + 1, 0).getDate();
  const lundi = lundiDe(premier);
  let html = Array.from({ length: 7 }, (_, j) => `<span class="cal-entete">${jourSemaine(decaler(lundi, j), lang, "narrow")}</span>`).join("");
  html += "<span></span>".repeat(decalage);
  for (let d = 1; d <= nbJours; d++) {
    const date = ref.slice(0, 8) + String(d).padStart(2, "0");
    const n = jours[date] || 0;
    html += `<span class="cal-jourm n${n}${date === ref ? " auj" : ""}${date > ref ? " futur" : ""}">${d}</span>`;
  }
  return `<div class="cal-mois" aria-hidden="true">${html}</div>`;
}

export const legendeCalendrier = (t) => `<div class="cal-legende"><span><i class="cal-case n2"></i>${t.legendeSeance}</span><span><i class="cal-case n1"></i>${t.legendeExo}</span></div>`;

// ---------- Confettis (nouveau record, tous les exercices faits) ----------
export function confettis() {
  if (mouvementReduit()) return;
  const boite = document.createElement("div");
  boite.className = "confettis";
  boite.setAttribute("aria-hidden", "true");
  const couleurs = ["var(--corail)", "var(--soleil)", "var(--vert-vif)", "var(--lavande)", "var(--marque)"];
  for (let i = 0; i < 70; i++) {
    const s = document.createElement("i");
    s.style.cssText = `left:${Math.random() * 100}%;background:${couleurs[i % couleurs.length]};animation-delay:${Math.random() * 0.35}s;animation-duration:${1.4 + Math.random() * 1.2}s;--dx:${(Math.random() - 0.5) * 160}px;--r:${Math.random() * 720 - 360}deg;${i % 3 ? "" : "border-radius:50%;"}`;
    boite.append(s);
  }
  document.body.append(boite);
  setTimeout(() => boite.remove(), 3000);
}

// ---------- Préférences d'affichage (mémorisées sur cet appareil) ----------
const lirePref = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const ecrirePref = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { /* navigation privée */ } };

export function appliquerPreferences() {
  const r = document.documentElement;
  r.classList.toggle("tres-grand", lirePref("pref-texte") === "grand");
  const theme = lirePref("pref-theme");
  if (theme) r.dataset.theme = theme; else delete r.dataset.theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = themeSombre() ? "#0f1a17" : "#fbf7f0";
}
export const themeSombre = () => {
  const t = document.documentElement.dataset.theme;
  return t ? t === "sombre" : typeof matchMedia === "function" && matchMedia("(prefers-color-scheme: dark)").matches;
};
export function basculerTexte() {
  ecrirePref("pref-texte", lirePref("pref-texte") === "grand" ? null : "grand");
  appliquerPreferences();
}
export function basculerTheme() {
  ecrirePref("pref-theme", themeSombre() ? "clair" : "sombre");
  appliquerPreferences();
}
// Les deux boutons ronds en haut à droite : « Aa » et lune / soleil.
export function boutonsPreferences(libTexte = "Texte plus grand", libTheme = "Clair ou sombre") {
  const grand = document.documentElement.classList.contains("tres-grand");
  return `<div class="prefs">
    <button class="rond" data-action="pref-texte" aria-pressed="${grand}" aria-label="${esc(libTexte)}" title="${esc(libTexte)}"><span class="aa">A<small>a</small></span></button>
    <button class="rond" data-action="pref-theme" aria-label="${esc(libTheme)}" title="${esc(libTheme)}">${ic(themeSombre() ? "soleil" : "lune", 22)}</button>
  </div>`;
}
