// Point d'entrée : routeur par ancre (#/…) et délégation des clics, formulaires et saisies.
//
// Côté coach    : #/ (Aujourd'hui), #/planning[/<lundi>], #/rdv/<id|nouveau>[/<client>/<date>],
//                 #/clients, #/nouveau, #/client/<id>, #/test/<id>, #/biblio/<id>, #/avis/<id>,
//                 #/preuves, #/cadeaux, #/reglages, #/rapport/<id>
// Côté client   : #/moi/<jeton>[/accueil|progres|exercices|contact]
// Côté famille  : #/famille/<jeton>[/accueil|progres|contact]   (lecture seule)
import { db, TESTS } from "./data.js";
import { routesCoach, actionsCoach, formulairesCoach } from "./vues/coach.js";
import { vueEspace, actionsClient } from "./vues/client.js";
import { appliquerPreferences, basculerTexte, basculerTheme } from "./ui.js";

const app = document.getElementById("app");
let dernierHash = null;

function rendre(calme = false) {
  app.classList.toggle("calme", calme === true);
  const hash = location.hash || "#/";
  const [, vue = "", ...params] = hash.split("/");
  document.documentElement.lang = "fr";
  document.title = "Suivi coach · Margarita Blanc";
  app.innerHTML = vue === "moi" || vue === "famille" ? vueEspace() : (routesCoach[vue] || routesCoach[""])(...params);
  // On remonte en haut seulement quand on change d'écran, pas quand on coche un exercice.
  if (hash !== dernierHash) { window.scrollTo(0, 0); dernierHash = hash; }
}

// Redessine en gardant la position de défilement et le focus sur le bouton équivalent.
function redessiner(bouton) {
  const y = window.scrollY;
  const cle = bouton?.dataset ? `[data-action="${bouton.dataset.action}"]${bouton.dataset.exo ? `[data-exo="${bouton.dataset.exo}"]` : ""}${bouton.dataset.id ? `[data-id="${bouton.dataset.id}"]` : ""}${bouton.dataset.niveau ? `[data-niveau="${bouton.dataset.niveau}"]` : ""}` : null;
  rendre(true);
  window.scrollTo(0, y);
  if (cle) app.querySelector(cle)?.focus({ preventScroll: true });
}

app.addEventListener("click", async (e) => {
  const b = e.target.closest("[data-action],[data-pas]");
  if (!b) return;
  // Boutons − / ＋ des tests et des objectifs
  if (b.dataset.pas) {
    const champ = document.getElementById(b.dataset.cible);
    const pas = parseFloat(b.dataset.pas);
    const max = parseFloat(champ.max) || Infinity;
    const v = Math.min(max, Math.max(0, (parseFloat(String(champ.value).replace(",", ".")) || 0) + pas));
    champ.value = Math.round(v * 10) / 10;
    champ.classList.remove("bouge"); void champ.offsetWidth; champ.classList.add("bouge");
    return;
  }
  const action = b.dataset.action;
  if (action === "pref-texte") { basculerTexte(); return redessiner(b); }
  if (action === "pref-theme") { basculerTheme(); return redessiner(b); }
  const cid = location.hash.split("/")[2] || "";
  const espace = /^#\/(moi|famille)\//.test(location.hash);
  const f = (espace ? actionsClient : actionsCoach)[action];
  if (!f) return;
  if (b.tagName !== "INPUT") e.preventDefault();
  if (await f(b, cid)) redessiner(b);
});

app.addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = e.target, d = Object.fromEntries(new FormData(f));
  const traiter = formulairesCoach[f.dataset.form];
  if (traiter && (await traiter(d, f))) redessiner();
});

// Recherche instantanée dans la liste des clients, sans redessiner l'écran.
app.addEventListener("input", (e) => {
  if (!e.target.matches("[data-recherche]")) return;
  const q = e.target.value.trim().toLowerCase();
  let n = 0;
  app.querySelectorAll("[data-nom]").forEach((el) => { const ok = !q || el.dataset.nom.includes(q); el.hidden = !ok; n += ok; });
  const aucun = app.querySelector("[data-aucun]");
  if (aucun) aucun.hidden = n > 0;
});

// Formulaire de rendez-vous : le lieu suit le quartier du client choisi.
app.addEventListener("change", (e) => {
  if (!e.target.matches("[data-lieu-auto]")) return;
  const lieu = e.target.form.elements.lieu;
  const q = e.target.selectedOptions[0]?.dataset.quartier;
  if (lieu && q) lieu.value = q;
});

// Suit le thème du système quand aucun choix manuel n'est mémorisé.
matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change", () => { appliquerPreferences(); rendre(true); });

appliquerPreferences();
window.addEventListener("hashchange", () => rendre());
rendre();

// Pour la console du navigateur pendant les essais
window.maquette = { db, TESTS };
