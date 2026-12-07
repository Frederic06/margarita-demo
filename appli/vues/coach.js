// Côté coach (Margarita) : Aujourd'hui, Planning, Clients, fiche client, saisie des tests,
// bibliothèque d'exercices, Preuves, Cadeaux, Réglages, compte rendu papier.
// Interface en français. Aucune donnée de santé nulle part.
import { db, CLES, TESTS, progres, dernier, partObjectif, faitMarquant, aujourdhui, decaler, lundiDe, ecartJours, memeMois, tarif, unite, versDate } from "../data.js";
import { COACH } from "../config.js";
import { T, dateLongue, dateCourte, dateJour, heure, nombre } from "../i18n.js";
import { courbe } from "../courbe.js";
import { ic } from "../icones.js";
import { EXERCICES, CATEGORIES, NIVEAUX, exo, picto, dose } from "../exercices.js";
import { esc, avatar, anneaux, anneau, toast, copier, dialogue, confirmer, confettis, boutonsPreferences, lienSms, lienTel } from "../ui.js";

const LANGUES = { fr: "Français", en: "English", ru: "Русский", it: "Italiano", es: "Español" };
const TITRES = { equilibre: "Équilibre sur une jambe", marche: "Se lever, marcher 3 m, se rasseoir", chaise: "Levers de chaise en 30 s" };
const COURTS = { equilibre: "Équilibre", marche: "Marche", chaise: "Chaise" };
const MAX_DEVOIRS = 4;
const nb = (v) => nombre(v, "fr");
const val = (k, v) => (v == null ? "—" : `${nb(v)}${unite(k, "fr")}`);
const euros = (n) => `${n.toLocaleString("fr-FR")} €`;
const nomComplet = (c) => `${esc(c.prenom)}${c.initiale ? ` ${esc(c.initiale)}.` : ""}`;
const majuscule = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const lienFamille = (c) => `${location.origin}${location.pathname}#/famille/${c.famille.jeton}`;
const lienEspace = (c) => `${location.origin}${location.pathname}#/moi/${c.espace.jeton}`;
const parts = (c) => Object.fromEntries(CLES.map((k) => [k, partObjectif(db.tests(c.id), k, c.objectifsTests[k])]));

// ---------------- Cadre commun ----------------
function cadre(titre, contenu, { retour = null, sur = "", large = false } = {}) {
  document.body.className = "espace-coach";
  const vue = (location.hash || "#/").split("/")[1] || "";
  const groupe = { "": "jour", planning: "planning", rdv: "planning", clients: "clients", client: "clients", nouveau: "clients", test: "clients", biblio: "clients", avis: "clients", preuves: "preuves", cadeaux: "plus", reglages: "plus" }[vue];
  const onglet = (id, href, icone, txt) => `<a href="${href}" ${groupe === id ? 'aria-current="page"' : ""}>${ic(icone, 26)}<span>${txt}</span></a>`;
  return `<div class="coach-app">
  <nav class="nav-coach" aria-label="Navigation principale">
    <div class="nav-marque"><span class="logo" aria-hidden="true">MB</span><span><strong>${COACH.nom}</strong><small>Espace coach</small></span></div>
    ${onglet("jour", "#/", "soleil", "Aujourd'hui")}${onglet("planning", "#/planning", "calendrier", "Planning")}${onglet("clients", "#/clients", "clients", "Clients")}${onglet("preuves", "#/preuves", "graphique", "Preuves")}${onglet("plus", "#/reglages", "plusMenu", "Plus")}
  </nav>
  <div class="coach-principal">
    <header class="entete-coach">
      ${retour ? `<a class="rond" href="${retour}" aria-label="Retour">${ic("gauche", 24)}</a>` : ""}
      <div class="entete-titre">${sur ? `<p class="surtitre-page">${sur}</p>` : ""}<h1>${titre}</h1></div>
      ${boutonsPreferences()}
    </header>
    <main class="contenu coach${large ? " large" : ""}" id="contenu">${contenu}</main>
  </div></div>`;
}

// Carte d'un rendez-vous (Aujourd'hui, Planning)
function carteRdv(r, { actions = true } = {}) {
  const c = db.client(r.clientId);
  if (!c) return "";
  const fait = !!r.seanceId, passe = r.date <= aujourdhui();
  return `<article class="rdv${fait ? " fait" : ""}">
    <div class="rdv-h"><b>${heure(r.heure)}</b><small>${r.duree} min</small></div>
    <a class="rdv-qui" href="#/client/${c.id}">${avatar(c)}<span><strong>${nomComplet(c)}</strong>
      <small>${ic("lieu", 16)} ${esc(r.lieu || c.quartier || "Lieu à préciser")}${r.type === "duo" ? ` · <span class="puce duo">Duo</span>` : ""}</small></span></a>
    ${actions ? `<div class="rdv-actions">
      ${fait ? `<span class="puce-faite">${ic("check", 18)} Faite</span>` : passe ? `<button class="bouton principal petit" data-action="rdv-fait" data-id="${r.id}">${ic("check", 20)} Séance faite</button>` : ""}
      ${fait ? "" : `<a class="bouton fantome petit" href="#/rdv/${r.id}">${ic("deplacer", 20)} Déplacer</a>`}
    </div>` : ""}
  </article>`;
}

// ---------------- Aujourd'hui ----------------
function rappels() {
  const auj = aujourdhui(), liste = [];
  for (const c of db.clients()) {
    const s = db.seances(c.id), t = db.tests(c.id);
    const qui = `<b>${nomComplet(c)}</b>`;
    if (!c.avisDemande && s.length >= COACH.seancesAvantAvis) liste.push({ ic: "etoile", ton: "soleil", texte: `Demander un avis Google à ${qui}`, sous: `${s.length} séances ensemble : c'est le bon moment.`,
      actions: `<a class="bouton fantome petit" href="#/avis/${c.id}">QR code</a><button class="bouton secondaire petit" data-action="avis" data-id="${c.id}">C'est demandé</button>` });
    if (c.seanceOfferte) {
      const filleul = db.filleuls(c.id)[0];
      liste.push({ ic: "cadeau", ton: "corail", texte: `${c.seanceOfferte} séance offerte à faire à ${qui}`, sous: filleul ? `Merci pour le parrainage de ${esc(filleul.prenom)}.` : "Merci pour le parrainage.",
        actions: `<button class="bouton secondaire petit" data-action="offerte" data-id="${c.id}">C'est fait</button>` });
    }
    const derTest = t.at(-1);
    if ((derTest && ecartJours(derTest.date, auj) > COACH.joursAvantRetest) || (!derTest && s.length >= 2)) liste.push({ ic: "mesure", ton: "vert", texte: `Refaire les 3 tests de ${qui}`,
      sous: derTest ? `Derniers tests il y a ${ecartJours(derTest.date, auj)} jours.` : "Aucun test encore saisi.", actions: `<a class="bouton secondaire petit" href="#/test/${c.id}">Saisir</a>` });
    // Anniversaire d'arrivée dans les 14 prochains jours
    const debut = versDate(c.debut), a = versDate(auj).getFullYear();
    for (const an of [a, a + 1]) {
      const date = `${an}-${c.debut.slice(5)}`, ecart = ecartJours(auj, date), ans = an - debut.getFullYear();
      if (ans >= 1 && ecart >= 0 && ecart <= 14) liste.push({ ic: "gateau", ton: "lavande", texte: `${ans} an${ans > 1 ? "s" : ""} avec ${qui} ${ecart === 0 ? "aujourd'hui" : `le ${dateJour(date)}`}`, sous: "Un petit mot, une attention ?", actions: "" });
    }
    if (!c.devoirs.length) liste.push({ ic: "exercices", ton: "vert", texte: `Choisir des exercices pour ${qui}`, sous: "2 à 4 exercices à faire chez soi entre les séances.",
      actions: `<a class="bouton secondaire petit" href="#/biblio/${c.id}">Choisir</a>` });
  }
  return liste;
}

function vueAujourdhui() {
  const auj = aujourdhui(), demain = decaler(auj, 1);
  const seancesMois = db.etat.seances.filter((s) => memeMois(s.date));
  const ca = seancesMois.reduce((n, s) => n + tarif(s.type), 0);
  const prevu = db.etat.rdv.filter((r) => !r.seanceId && r.date >= auj && memeMois(r.date)).reduce((n, r) => n + tarif(r.type), 0);
  const actifs = new Set(db.etat.seances.filter((s) => ecartJours(s.date, auj) <= 30).map((s) => s.clientId)).size;
  const rdvAuj = db.rdvEntre(auj, auj), rdvDemain = db.rdvEntre(demain, demain);
  const restants = rdvAuj.filter((r) => !r.seanceId).length;
  const liste = rappels();
  const kpi = (icone, ton, chiffre, libelle, sous = "") => `<div class="kpi"><span class="pastille-ic ${ton}">${ic(icone, 22)}</span><b>${chiffre}</b><span>${libelle}</span>${sous ? `<small>${sous}</small>` : ""}</div>`;
  return cadre("Bonjour Margarita", `
  <div class="kpis">
    ${kpi("check", "vert", seancesMois.length, "séances ce mois")}
    ${kpi("clients", "lavande", `${actifs}<small>/${db.etat.clients.length}</small>`, "clients actifs", "sur 30 jours")}
    ${kpi("euro", "soleil", euros(ca), "CA estimé", prevu ? `+ ${euros(prevu)} prévus` : "")}
  </div>
  <div class="deux-colonnes">
    <div>
      <section class="bloc">
        <h2 class="titre-bloc">Aujourd'hui <span class="compteur">${rdvAuj.length}</span>${restants ? `<small>${restants} à faire</small>` : rdvAuj.length ? "<small>tout est fait</small>" : ""}</h2>
        ${rdvAuj.map((r) => carteRdv(r)).join("") || `<p class="carte vide">Pas de séance aujourd'hui. Profitez-en !</p>`}
      </section>
      <section class="bloc">
        <h2 class="titre-bloc">Demain <span class="compteur">${rdvDemain.length}</span><small>${esc(dateJour(demain))}</small></h2>
        ${rdvDemain.map((r) => carteRdv(r)).join("") || `<p class="carte vide">Rien de prévu demain.</p>`}
      </section>
      <div class="actions-rapides">
        <a class="bouton principal" href="#/rdv/nouveau">${ic("calendrier")} Nouveau rendez-vous</a>
        <a class="bouton secondaire" href="#/nouveau">${ic("ajoutClient")} Nouveau client</a>
      </div>
    </div>
    <section class="bloc">
      <h2 class="titre-bloc">Rappels <span class="compteur">${liste.length}</span></h2>
      <ul class="rappels">${liste.map((x) => `<li class="carte rappel"><span class="pastille-ic ${x.ton}">${ic(x.ic, 22)}</span>
        <span class="grandit"><span class="rappel-texte">${x.texte}</span><small>${x.sous}</small>${x.actions ? `<span class="rappel-actions">${x.actions}</span>` : ""}</span></li>`).join("") || `<li class="carte vide">Aucun rappel. Tout est à jour.</li>`}</ul>
    </section>
  </div>`, { sur: majuscule(dateJour(auj)), large: true });
}

// ---------------- Planning (vue semaine) ----------------
function vuePlanning(lundiIso) {
  const auj = aujourdhui();
  const lundi = lundiIso && /^\d{4}-\d{2}-\d{2}$/.test(lundiIso) ? lundiDe(lundiIso) : lundiDe(auj);
  const dimanche = decaler(lundi, 6);
  const rdvs = db.rdvEntre(lundi, dimanche);
  const ca = rdvs.reduce((n, r) => n + tarif(r.type), 0);
  const jours = Array.from({ length: 7 }, (_, i) => decaler(lundi, i)).map((j) => {
    const duJour = rdvs.filter((r) => r.date === j);
    return `<section class="jour${j === auj ? " aujourdhui" : ""}${j < auj ? " passe" : ""}">
      <header class="jour-entete"><span><b>${majuscule(dateJour(j).split(" ")[0])}</b> ${versDate(j).getDate()}</span>
        <a class="rond petit" href="#/rdv/nouveau//${j}" aria-label="Ajouter un rendez-vous le ${dateJour(j)}">${ic("plus", 20)}</a></header>
      ${duJour.map((r) => carteRdv(r)).join("") || `<p class="jour-vide">Libre</p>`}
    </section>`;
  }).join("");
  const debutTxt = versDate(lundi).toLocaleDateString("fr-FR", { day: "numeric", month: "long" });
  const finTxt = versDate(dimanche).toLocaleDateString("fr-FR", { day: "numeric", month: "long" });
  return cadre("Planning", `
  <div class="barre-semaine">
    <a class="bouton fantome" href="#/planning/${decaler(lundi, -7)}">${ic("gauche", 20)} <span>Préc.</span></a>
    <div class="semaine-titre"><b>${debutTxt} – ${finTxt}</b><small>${rdvs.length} rendez-vous · ${euros(ca)} estimés</small></div>
    <a class="bouton fantome" href="#/planning/${decaler(lundi, 7)}"><span>Suiv.</span> ${ic("droite", 20)}</a>
  </div>
  ${lundi !== lundiDe(auj) ? `<p class="centre"><a class="bouton secondaire petit" href="#/planning">Revenir à cette semaine</a></p>` : ""}
  <div class="semaine">${jours}</div>
  <div class="actions-rapides"><a class="bouton principal" href="#/rdv/nouveau">${ic("plus")} Nouveau rendez-vous</a></div>`, { large: true, sur: "Vue semaine" });
}

// Formulaire de rendez-vous : #/rdv/nouveau/<client>/<date> ou #/rdv/<id>
function vueRdv(rid, cidParDefaut, dateParDefaut) {
  const nouveau = rid === "nouveau";
  const r = nouveau ? null : db.rdv(rid);
  if (!nouveau && !r) return cadre("Introuvable", `<p class="carte vide">Ce rendez-vous n'existe plus.</p>`, { retour: "#/planning" });
  const cid = r?.clientId || cidParDefaut || "";
  const c = cid ? db.client(cid) : null;
  const options = db.clients().map((x) => `<option value="${x.id}" data-quartier="${esc(x.quartier)}" ${x.id === cid ? "selected" : ""}>${nomComplet(x)}${x.quartier ? ` · ${esc(x.quartier)}` : ""}</option>`).join("");
  const type = r?.type || "individuelle";
  return cadre(nouveau ? "Nouveau" : "Déplacer", `
  <form class="formulaire carte" data-form="rdv" data-id="${nouveau ? "" : r.id}">
    <label>Client <select name="clientId" required data-lieu-auto>${cid ? "" : `<option value="">Choisir…</option>`}${options}</select></label>
    <div class="champs-duo">
      <label>Jour <input type="date" name="date" required value="${r?.date || dateParDefaut || aujourdhui()}"></label>
      <label>Heure <input type="time" name="heure" required step="900" value="${r?.heure || "10:00"}"></label>
    </div>
    <fieldset class="segments"><legend>Type de séance</legend>
      <label><input type="radio" name="type" value="individuelle" ${type === "individuelle" ? "checked" : ""}><span>Individuelle · ${euros(COACH.tarifs.individuelle)}</span></label>
      <label><input type="radio" name="type" value="duo" ${type === "duo" ? "checked" : ""}><span>Duo · ${euros(COACH.tarifs.duo)}</span></label>
    </fieldset>
    <div class="champs-duo">
      <label>Durée <select name="duree">${[45, 60, 75, 90].map((d) => `<option value="${d}" ${(r?.duree || 60) === d ? "selected" : ""}>${d} min</option>`).join("")}</select></label>
      <label>Lieu ou quartier <input name="lieu" value="${esc(r?.lieu ?? c?.quartier ?? "")}" placeholder="Ex. : Juan-les-Pins"></label>
    </div>
    <button class="bouton principal large">${ic("check")} ${nouveau ? "Enregistrer le rendez-vous" : "Enregistrer le changement"}</button>
    ${nouveau ? "" : `<button type="button" class="bouton danger-doux large" data-action="rdv-suppr" data-id="${r.id}">${ic("corbeille")} Annuler ce rendez-vous</button>`}
  </form>`, { retour: c && !nouveau ? `#/planning/${lundiDe(r.date)}` : "#/planning", sur: "Rendez-vous" });
}

// ---------------- Clients ----------------
function badgesClient(c) {
  const s = db.seances(c.id), t = db.tests(c.id);
  return [
    !c.avisDemande && s.length >= COACH.seancesAvantAvis ? `<span class="puce soleil">${ic("etoile", 14)} avis à demander</span>` : "",
    c.seanceOfferte ? `<span class="puce corail">${ic("cadeau", 14)} séance offerte due</span>` : "",
    t.length && ecartJours(t.at(-1).date, aujourdhui()) > COACH.joursAvantRetest ? `<span class="puce soleil">${ic("mesure", 14)} tests à refaire</span>` : "",
    c.famille.accord ? `<span class="puce">${ic("coeur", 14)} famille</span>` : "",
    c.espace.actif ? `<span class="puce">${ic("lien", 14)} espace</span>` : "",
  ].join("");
}

function vueClients() {
  const cartes = db.clients().map((c, i) => {
    const s = db.seances(c.id), prochain = db.rdvAVenir(c.id)[0];
    return `<a class="carte carte-client" href="#/client/${c.id}" data-nom="${esc((c.prenom + " " + c.initiale + " " + c.quartier).toLowerCase())}" style="--i:${i}">
      <div class="cc-haut">${avatar(c, "grand")}<span class="grandit"><strong>${nomComplet(c)}</strong><small>${LANGUES[c.langue]}${c.quartier ? ` · ${esc(c.quartier)}` : ""}</small></span>
        ${anneaux(parts(c), { taille: 56, libelle: "Progrès vers les objectifs" })}</div>
      <div class="cc-infos"><span>${ic("calendrier", 18)} ${prochain ? `${prochain.date === aujourdhui() ? "Aujourd'hui" : dateCourte(prochain.date)} à ${heure(prochain.heure)}` : "Pas de rendez-vous"}</span>
        <span>${ic("check", 18)} ${s.length} séance${s.length > 1 ? "s" : ""}</span></div>
      <div class="puces">${badgesClient(c)}</div></a>`;
  }).join("");
  return cadre("Clients", `
  <div class="barre-recherche">
    <label class="recherche">${ic("recherche", 22)}<span class="sr">Rechercher un client</span><input type="search" data-recherche placeholder="Rechercher un prénom, un quartier…" autocomplete="off"></label>
    <a class="bouton principal" href="#/nouveau">${ic("ajoutClient")} <span>Nouveau</span></a>
  </div>
  <div class="grille-clients">${cartes || `<p class="carte vide">Aucun client pour l'instant.</p>`}</div>
  <p class="carte vide" data-aucun hidden>Aucun client ne correspond.</p>`, { large: true, sur: `${db.etat.clients.length} personnes suivies` });
}

function vueNouveau() {
  const parrains = db.clients().map((c) => `<option value="${c.id}">${nomComplet(c)} (${c.codeParrain})</option>`).join("");
  return cadre("Nouveau client", `
  <form data-form="nouveau" class="formulaire carte">
    <div class="champs-duo">
      <label>Prénom <input name="prenom" required autocomplete="off"></label>
      <label>Initiale du nom <input name="initiale" maxlength="1" autocomplete="off"></label>
    </div>
    <div class="champs-duo">
      <label>Langue des séances <select name="langue">${Object.entries(LANGUES).map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</select></label>
      <label>Quartier <input name="quartier" placeholder="Ex. : Cap d'Antibes"></label>
    </div>
    <label>Ses objectifs, avec ses mots <textarea name="objectifs" rows="3" placeholder="Ex. : aller au marché à pied, jouer avec ses petits-enfants"></textarea></label>
    <p class="regle">${ic("cadenas", 20)} <span><b>Aucune donnée de santé ici</b> : pas de maladie, de médicament, d'opération, de poids, de tension ni de fréquence cardiaque. Le questionnaire de santé reste sur papier.</span></p>
    <label>Proches à tenir au courant (prénom, lien) <input name="proches" placeholder="Ex. : Sophie, sa fille"></label>
    <label>Recommandé par <select name="parrainId"><option value="">Personne / autre</option>${parrains}</select></label>
    <button class="bouton principal large">${ic("check")} Enregistrer</button>
  </form>`, { retour: "#/clients" });
}

// ---------------- Fiche client ----------------
function stepper(k, titre, aide, valeur, { prefixe = "", compact = false } = {}) {
  const pas = TESTS[k].pas, idc = `${prefixe}${k}`;
  return `<div class="stepper t-${k}${compact ? " compact" : ""}">
    <label for="${idc}"><b>${titre}</b>${aide ? `<small>${aide}</small>` : ""}</label>
    <div class="stepper-ligne">
      <button type="button" class="pas" data-pas="-${pas}" data-cible="${idc}" aria-label="Moins">${ic("moins", compact ? 22 : 30)}</button>
      <input id="${idc}" name="${k}" type="number" inputmode="decimal" step="${pas}" min="0" max="${TESTS[k].max}" value="${valeur ?? ""}">
      <button type="button" class="pas" data-pas="${pas}" data-cible="${idc}" aria-label="Plus">${ic("plus", compact ? 22 : 30)}</button>
    </div></div>`;
}

function vueClient(cid) {
  const c = db.client(cid);
  if (!c) return cadre("Introuvable", `<p class="carte vide">Ce client n'existe pas.</p>`, { retour: "#/clients" });
  const s = db.seances(cid), tests = db.tests(cid), filleuls = db.filleuls(cid);
  const prochain = db.rdvAVenir(cid)[0];
  const t = T[c.langue] || T.fr;
  const p = parts(c);
  const depuis = ecartJours(c.debut, aujourdhui());
  const avisDu = s.length >= COACH.seancesAvantAvis;

  const resumeTests = CLES.map((k) => {
    const pr = progres(tests, k);
    return `<div class="mini-test t-${k}">${anneau(p[k], k, `${Math.round(p[k] * 100)}<small>%</small>`, 60)}
      <span><small>${COURTS[k]}</small><b>${val(k, dernier(tests, k))}</b>${pr && pr.delta > 0 ? `<span class="puce-gain">${T.fr.gain[k](nb(pr.delta))}</span>` : ""}</span></div>`;
  }).join("");

  const devoirs = c.devoirs.map((d) => {
    const e = exo(d.exo);
    if (!e) return "";
    return `<li class="devoir">${picto(e.id, 48)}<span class="grandit"><strong>${e.nom.fr}</strong><small>${dose(e.doses[d.niveau - 1])}</small>
      <span class="niveaux" role="group" aria-label="Niveau">${[1, 2, 3].map((n) => `<button class="niv${n === d.niveau ? " actif" : ""}" data-action="devoir-niveau" data-exo="${e.id}" data-niveau="${n}" aria-pressed="${n === d.niveau}">${n}</button>`).join("")}</span></span>
      <button class="rond petit" data-action="devoir-retirer" data-exo="${e.id}" aria-label="Retirer ${esc(e.nom.fr)}">${ic("fermer", 20)}</button></li>`;
  }).join("");
  const faitsSemaine = db.coches(cid).filter((x) => ecartJours(x.date, aujourdhui()) < 7).length;

  return cadre(nomComplet(c), `
  <section class="carte fiche-entete">
    ${avatar(c, "geant")}
    <div class="grandit">
      <p class="fiche-meta">${LANGUES[c.langue]}${c.quartier ? ` · ${esc(c.quartier)}` : ""} · suivi depuis ${depuis} jours</p>
      <p class="fiche-objectifs">${ic("cible", 20)} ${esc(c.objectifs) || "<i>Objectifs à noter</i>"}</p>
      <div class="puces">${badgesClient(c)}</div>
    </div>
  </section>
  <div class="actions-tuiles">
    <button class="tuile-action principal" data-action="seance">${ic("check", 28)}<span>Séance faite</span></button>
    <a class="tuile-action" href="#/test/${cid}">${ic("mesure", 28)}<span>Saisir les tests</span></a>
    <a class="tuile-action" href="#/rdv/nouveau/${cid}">${ic("calendrier", 28)}<span>Rendez-vous</span></a>
    <a class="tuile-action" href="#/rapport/${cid}">${ic("imprimer", 28)}<span>Compte rendu</span></a>
  </div>
  <p class="prochain">${ic("horloge", 20)} ${prochain ? `Prochaine séance : <b>${dateJour(prochain.date)} à ${heure(prochain.heure)}</b> · <a href="#/rdv/${prochain.id}">déplacer</a>` : `Pas de rendez-vous prévu · <a href="#/rdv/nouveau/${cid}">en ajouter un</a>`}</p>

  <div class="deux-colonnes">
  <div>
    <section class="carte">
      <h2 class="titre-carte">Progrès</h2>
      <div class="mini-tests">${resumeTests}</div>
      ${CLES.map((k) => courbe(tests, k, "fr", { objectif: c.objectifsTests[k], libelleObjectif: "objectif" }) ? `<h3 class="sous-titre"><i class="point t-${k}"></i>${TITRES[k]}</h3>${courbe(tests, k, "fr", { objectif: c.objectifsTests[k], libelleObjectif: "objectif" })}` : "").join("") || `<p class="vide">Saisissez au moins deux séries de tests pour voir les courbes.</p>`}
    </section>
    <form class="carte formulaire" data-form="objectifs" data-id="${cid}">
      <h2 class="titre-carte">Objectifs des tests</h2>
      <p class="aide">Les chiffres à atteindre : ils remplissent les anneaux de son espace.</p>
      ${CLES.map((k) => stepper(k, COURTS[k], `actuel : ${val(k, dernier(tests, k))}`, c.objectifsTests[k], { prefixe: "obj-", compact: true })).join("")}
      <button class="bouton secondaire large">${ic("cible")} Enregistrer les objectifs</button>
    </form>
  </div>
  <div>
    <section class="carte">
      <h2 class="titre-carte">Exercices de la semaine <span class="compteur">${c.devoirs.length}/${MAX_DEVOIRS}</span></h2>
      <p class="aide">${faitsSemaine} exercice${faitsSemaine > 1 ? "s" : ""} coché${faitsSemaine > 1 ? "s" : ""} ces 7 derniers jours.</p>
      <ul class="devoirs">${devoirs || `<li class="vide">Aucun exercice pour l'instant.</li>`}</ul>
      ${c.devoirs.length < MAX_DEVOIRS ? `<a class="bouton secondaire large" href="#/biblio/${cid}">${ic("livre")} Ajouter depuis la bibliothèque</a>` : ""}
    </section>

    <section class="carte">
      <h2 class="titre-carte">Espace client et lien famille</h2>
      <label class="interrupteur"><input type="checkbox" role="switch" data-action="espace" ${c.espace.actif ? "checked" : ""}>
        <span><b>Espace personnel de ${esc(c.prenom)}</b><small>${c.espace.actif ? `Accord écrit${c.espace.dateAccord ? ` du ${dateLongue(c.espace.dateAccord)}` : ""}. En ${LANGUES[c.langue]}.` : "Accord écrit nécessaire avant d'activer."}</small></span></label>
      ${c.espace.actif ? `<div class="rangee-boutons">
        <a class="bouton fantome petit" href="${lienSms(`${t.onglets.accueil} · ${COACH.nom} : ${lienEspace(c)}`)}">${ic("sms", 18)} SMS</a>
        <button class="bouton fantome petit" data-action="copier" data-texte="${esc(lienEspace(c))}">${ic("copier", 18)} Copier</button>
        <a class="bouton fantome petit" href="#/moi/${c.espace.jeton}">${ic("oeil", 18)} Voir</a>
        <button class="bouton fantome petit discret" data-action="nouveau-lien-espace">Couper l'ancien lien</button></div>` : ""}
      <label class="interrupteur"><input type="checkbox" role="switch" data-action="accord" ${c.famille.accord ? "checked" : ""}>
        <span><b>Lien famille</b><small>${c.famille.accord ? `Accord écrit du ${dateLongue(c.famille.dateAccord)} · pour ${esc(c.famille.proches) || "proche à préciser"}` : "Sans accord écrit, aucun lien n'est actif."}</small></span></label>
      ${c.famille.accord ? `<div class="rangee-boutons">
        <a class="bouton fantome petit" href="${lienSms(`${t.titre(c.prenom)} : ${lienFamille(c)}`)}">${ic("sms", 18)} SMS</a>
        <button class="bouton fantome petit" data-action="copier" data-texte="${esc(lienFamille(c))}">${ic("copier", 18)} Copier</button>
        <a class="bouton fantome petit" href="#/famille/${c.famille.jeton}">${ic("oeil", 18)} Voir</a>
        <button class="bouton fantome petit discret" data-action="nouveau-lien">Couper l'ancien lien</button></div>` : ""}
    </section>

    <section class="carte">
      <h2 class="titre-carte">Bouche-à-oreille</h2>
      <p class="code-parrain"><small>Code de parrainage</small><b>${c.codeParrain}</b></p>
      <p>${filleuls.length ? `A recommandé : ${filleuls.map((f) => `<a href="#/client/${f.id}">${esc(f.prenom)}</a>`).join(", ")}` : "Pas encore de filleul."}</p>
      ${c.seanceOfferte ? `<p class="ligne-action"><span>${ic("cadeau", 20)} <b>${c.seanceOfferte} séance offerte à faire</b></span><button class="bouton secondaire petit" data-action="offerte">C'est fait</button></p>` : ""}
      <p class="ligne-action"><span>${ic("etoile", 20)} ${c.avisDemande ? "Avis Google demandé." : avisDu ? `<b>${s.length} séances : demandez un avis Google.</b>` : `Avis Google à demander après ${COACH.seancesAvantAvis} séances.`}</span>
        ${!c.avisDemande && avisDu ? `<span><a class="bouton fantome petit" href="#/avis/${cid}">QR code</a> <button class="bouton secondaire petit" data-action="avis">C'est demandé</button></span>` : ""}</p>
    </section>

    <section class="carte">
      <h2 class="titre-carte">Séances <span class="compteur">${s.length}</span></h2>
      <ul class="liste-seances">${s.slice(0, 20).map((x) => `<li><span><b>${dateLongue(x.date)}</b>${x.type === "duo" ? ` <span class="puce duo">Duo</span>` : ""}${x.mot ? `<small>« ${esc(x.mot)} »</small>` : ""}</span>
        <button class="rond petit" data-action="suppr-seance" data-id="${x.id}" aria-label="Supprimer la séance du ${dateLongue(x.date)}">${ic("corbeille", 18)}</button></li>`).join("") || `<li class="vide">Aucune séance.</li>`}</ul>
    </section>
  </div></div>`, { retour: "#/clients", sur: "Fiche client", large: true });
}

// ---------------- Saisie des tests ----------------
function vueTest(cid) {
  const c = db.client(cid);
  if (!c) return cadre("Introuvable", "", { retour: "#/clients" });
  const tests = db.tests(cid), prec = tests.at(-1) || {};
  const aide = (k) => `${prec[k] != null ? `dernier : ${val(k, prec[k])} le ${dateCourte(prec.date)} · ` : ""}objectif ${val(k, c.objectifsTests[k])}`;
  return cadre(nomComplet(c), `
  <form data-form="test" data-id="${cid}" class="formulaire">
    <p class="aide centre">Pré-rempli avec les derniers résultats : ne changez que ce qui bouge.</p>
    ${stepper("equilibre", "Équilibre sur une jambe", `secondes, meilleure jambe, 60 max<br>${aide("equilibre")}`, prec.equilibre)}
    ${stepper("marche", "Se lever, marcher 3 m, se rasseoir", `secondes, moins = mieux<br>${aide("marche")}`, prec.marche)}
    ${stepper("chaise", "Levers de chaise en 30 s", `nombre<br>${aide("chaise")}`, prec.chaise)}
    <label class="carte">Date <input type="date" name="date" value="${aujourdhui()}"></label>
    <button class="bouton principal large">${ic("check")} Enregistrer les tests</button>
  </form>`, { retour: `#/client/${cid}`, sur: "Saisie des tests" });
}

// ---------------- Bibliothèque d'exercices ----------------
function vueBiblio(cid) {
  const c = db.client(cid);
  if (!c) return cadre("Introuvable", "", { retour: "#/clients" });
  const plein = c.devoirs.length >= MAX_DEVOIRS;
  const groupes = Object.entries(CATEGORIES).map(([cat, noms]) => {
    const cartes = EXERCICES.filter((e) => e.cat === cat).map((e) => {
      const deja = c.devoirs.find((d) => d.exo === e.id);
      return `<article class="carte carte-biblio${deja ? " choisi" : ""}">
        <div class="exo-haut"><span class="exo-picto cat-${e.cat}">${picto(e.id, 64)}</span>
          <span><h3>${e.nom.fr}</h3><p class="aide">${e.consigne.fr}</p></span></div>
        <ol class="doses">${e.doses.map((d, i) => `<li><small>Niv. ${i + 1} · ${NIVEAUX.fr[i]}</small><b>${dose(d)}</b></li>`).join("")}</ol>
        ${deja ? `<p class="ligne-action"><span class="puce-faite">${ic("check", 18)} Choisi, niveau ${deja.niveau}</span><button class="bouton fantome petit" data-action="devoir-retirer" data-exo="${e.id}">Retirer</button></p>`
          : `<div class="rangee-boutons">${[1, 2, 3].map((n) => `<button class="bouton secondaire petit" data-action="devoir-ajouter" data-exo="${e.id}" data-niveau="${n}" ${plein ? "disabled" : ""}>${ic("plus", 18)} Niveau ${n}</button>`).join("")}</div>`}
      </article>`;
    }).join("");
    return `<section class="bloc"><h2 class="titre-bloc"><span class="etiquette cat-${cat}">${noms.fr}</span></h2><div class="grille-cartes">${cartes}</div></section>`;
  }).join("");
  return cadre("Exercices", `
  <p class="carte info">${ic("exercices", 22)} <span>Pour <b>${esc(c.prenom)}</b> : ${c.devoirs.length} sur ${MAX_DEVOIRS} exercices choisis. Les consignes s'affichent dans son espace, en ${LANGUES[c.langue]}.${plein ? " <b>Retirez-en un pour en ajouter un autre.</b>" : ""}</span></p>
  ${groupes}`, { retour: `#/client/${cid}`, sur: `${EXERCICES.length} exercices`, large: true });
}

// ---------------- Avis Google (QR code) ----------------
function vueAvis(cid) {
  const c = db.client(cid);
  return cadre("Avis Google", `<section class="carte centre">
    <p>Montrez cet écran à <b>${esc(c?.prenom || "")}</b> : il suffit de viser le code avec l'appareil photo du téléphone.</p>
    ${qr(COACH.ficheGoogle)}
    <p class="aide">${esc(COACH.ficheGoogle)}</p>
    <button class="bouton principal large" data-action="avis">${ic("check")} C'est demandé</button></section>`, { retour: `#/client/${cid}` });
}

// Faux QR code de la maquette (motif décoratif). La vraie version utilisera une bibliothèque QR.
export function qr(texte) {
  let h = 0; for (const ch of texte) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const n = 21; let cases = "";
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const bx = x >= n - 7 ? x - (n - 7) : x, by = y >= n - 7 ? y - (n - 7) : y;
    const coin = (x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7);
    let on;
    if (coin) on = bx === 0 || by === 0 || bx === 6 || by === 6 || (bx >= 2 && bx <= 4 && by >= 2 && by <= 4);
    else { h = (h * 1103515245 + 12345) >>> 0; on = (h >>> 16) % 2 === 0; }
    if (on) cases += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
  }
  return `<svg class="qr" viewBox="-2 -2 ${n + 4} ${n + 4}" role="img" aria-label="QR code (factice dans la maquette)"><rect x="-2" y="-2" width="${n + 4}" height="${n + 4}" fill="#fff"/>${cases}</svg>`;
}

// ---------------- Preuves chiffrées (anonymes) ----------------
function vuePreuves() {
  const suivis = db.clients().map((c) => db.tests(c.id)).filter((t) => t.length >= 2);
  const moy = (k) => {
    const g = suivis.map((t) => progres(t, k)).filter(Boolean);
    return g.length ? Math.round((g.reduce((a, p) => a + p.delta, 0) / g.length) * 10) / 10 : 0;
  };
  const pctMieux = suivis.length ? Math.round((suivis.filter((t) => CLES.some((k) => (progres(t, k)?.delta ?? 0) > 0)).length / suivis.length) * 100) : 0;
  const e = moy("equilibre"), m = moy("marche"), ch = moy("chaise");
  const phrase = `En moyenne, mes clients tiennent ${nb(e)} secondes de plus sur une jambe, font le test de marche ${nb(m)} secondes plus vite et se lèvent ${nb(ch)} fois de plus d'une chaise en 30 secondes. ${pctMieux} % progressent sur au moins un test.`;
  const tuile = (k, chiffre, txt) => `<div class="kpi t-${k}"><span class="pastille-test"></span><b>${chiffre}</b><span>${txt}</span></div>`;
  return cadre("Preuves chiffrées", `
  <p class="intro">Moyennes <b>anonymes</b> de tous les clients ayant au moins deux séries de tests (${suivis.length} aujourd'hui). Aucun prénom n'apparaît.</p>
  ${suivis.length < 5 ? `<p class="regle">${ic("cadenas", 20)} <span>Attendre au moins 5 clients suivis avant de publier ces chiffres, pour qu'on ne puisse reconnaître personne.</span></p>` : ""}
  <div class="kpis quatre">
    ${tuile("equilibre", `+${nb(e)} s`, "sur une jambe")}
    ${tuile("marche", `−${nb(m)} s`, "au test de marche")}
    ${tuile("chaise", `+${nb(ch)}`, "levers de chaise")}
    <div class="kpi"><span class="pastille-ic vert">${ic("progres", 22)}</span><b>${pctMieux} %</b><span>progressent</span></div>
  </div>
  <section class="carte carte-mot">
    <p class="surtitre">${ic("citation", 20)} Phrase prête pour le site et les flyers</p>
    <blockquote>${phrase}</blockquote>
    <button class="bouton secondaire" data-action="copier" data-texte="${esc(phrase)}">${ic("copier")} Copier la phrase</button>
  </section>`, { large: true, sur: "Pour le site et les flyers" });
}

// ---------------- Cartes cadeaux ----------------
function vueCadeaux() {
  const liste = [...db.etat.cadeaux].reverse().map((g) => `<li class="carte carte-cadeau${g.utilisees >= g.seances ? " termine" : ""}">
    <span class="pastille-ic corail">${ic("cadeau", 24)}</span>
    <span class="grandit"><strong>${esc(g.beneficiaire)}</strong><small>Offert par ${esc(g.acheteur)} le ${dateLongue(g.date)}</small>
      <span class="jauge"><span style="width:${(g.utilisees / g.seances) * 100}%"></span></span><small>${g.utilisees} sur ${g.seances} séances utilisées</small></span>
    ${g.utilisees < g.seances ? `<button class="bouton secondaire petit" data-action="cadeau" data-id="${g.id}">${ic("plus", 18)} 1 séance</button>` : `<span class="puce-faite">${ic("check", 18)} Terminée</span>`}</li>`).join("");
  return cadre("Cartes cadeaux", `
  <p class="intro">« 5 séances pour mes parents » : souvent achetées par les enfants, pour une fête ou un anniversaire.</p>
  <div class="deux-colonnes">
    <ul class="liste-cartes">${liste || `<li class="carte vide">Aucune carte pour l'instant.</li>`}</ul>
    <form data-form="cadeau" class="formulaire carte"><h2 class="titre-carte">Nouvelle carte</h2>
      <label>Offerte par <input name="acheteur" required placeholder="Ex. : Sophie, sa fille"></label>
      <label>Pour <input name="beneficiaire" required></label>
      <label>Nombre de séances <input name="seances" type="number" value="5" min="1"></label>
      <button class="bouton principal large">${ic("cadeau")} Enregistrer la carte</button></form>
  </div>`, { retour: "#/reglages", large: true });
}

// ---------------- Réglages (« Plus ») ----------------
function vueReglages() {
  const liens = db.clients().filter((c) => c.espace.actif).map((c) => `<a class="ligne-lien" href="#/moi/${c.espace.jeton}">${avatar(c)}<span class="grandit"><b>Espace de ${esc(c.prenom)}</b><small>${LANGUES[c.langue]}</small></span>${ic("droite", 20)}</a>`).join("");
  return cadre("Plus", `
  <div class="deux-colonnes"><div>
  <section class="carte">
    <a class="ligne-lien" href="#/cadeaux"><span class="pastille-ic corail">${ic("cadeau", 22)}</span><span class="grandit"><b>Cartes cadeaux</b><small>${db.etat.cadeaux.length} carte${db.etat.cadeaux.length > 1 ? "s" : ""}</small></span>${ic("droite", 20)}</a>
    <a class="ligne-lien" href="#/preuves"><span class="pastille-ic vert">${ic("graphique", 22)}</span><span class="grandit"><b>Preuves chiffrées</b><small>Moyennes anonymes</small></span>${ic("droite", 20)}</a>
  </section>
  <section class="carte">
    <h2 class="titre-carte">Données</h2>
    <p class="aide"><b>Maquette</b> : les données restent dans ce navigateur. Les personnes de démonstration sont fictives.</p>
    <div class="pile-boutons">
      <button class="bouton secondaire large" data-action="export">${ic("telecharger")} Exporter les séances (tableur, pour Abby)</button>
      <button class="bouton fantome large" data-action="demo">${ic("rafraichir")} Recharger les données de démonstration</button>
      ${db.v1Disponible() ? `<button class="bouton fantome large" data-action="v1">${ic("rafraichir")} Reprendre les données de la version 1</button>` : ""}
      <button class="bouton danger-doux large" data-action="effacer">${ic("corbeille")} Tout effacer</button>
    </div>
  </section></div><div>
  <section class="carte">
    <h2 class="titre-carte">Espaces clients (démonstration)</h2>
    <p class="aide">Ce que voit chaque client sur son téléphone, dans sa langue.</p>
    ${liens || `<p class="vide">Aucun espace actif.</p>`}
  </section>
  <section class="carte">
    <h2 class="titre-carte">Règles respectées</h2>
    <ul class="liste-regles">
      <li>${ic("cadenas", 20)} Aucune donnée de santé : prénoms, quartier, objectifs, 3 mesures de performance, rendez-vous et exercices cochés.</li>
      <li>${ic("coeur", 20)} Espace client et lien famille seulement avec un accord écrit, révocables à tout moment.</li>
      <li>${ic("euro", 20)} Tarifs utilisés pour le CA estimé : ${euros(COACH.tarifs.individuelle)} la séance, ${euros(COACH.tarifs.duo)} en duo.</li>
    </ul>
  </section></div></div>`, { sur: "Réglages et outils", large: true });
}

// ---------------- Compte rendu papier ----------------
function vueRapport(cid) {
  document.body.className = "rapport";
  const c = db.client(cid);
  if (!c) return `<p>Introuvable</p>`;
  const lang = T[c.langue] ? c.langue : "fr";
  const t = T[lang];
  const s = db.seances(cid), tests = db.tests(cid);
  const p = parts(c);
  const blocs = CLES.map((k) => {
    const pr = progres(tests, k), d = dernier(tests, k);
    return `<div class="rapport-test t-${k}"><h3><i class="point t-${k}"></i>${t[k]}</h3><small>${t[k + "Aide"]}</small>
      <p class="test-chiffre"><b>${d != null ? `${nombre(d, lang)}${unite(k, lang)}` : "—"}</b> ${pr && pr.delta > 0 ? `<span class="puce-gain">${t.gain[k](nombre(pr.delta, lang))}</span>` : ""}</p>
      ${courbe(tests, k, lang, { objectif: c.objectifsTests[k], libelleObjectif: t.objectif("").trim() }) || `<p class="vide">${t.pasEncore}</p>`}</div>`;
  }).join("");
  const fm = faitMarquant(tests);
  const siteRef = `${COACH.site}/?ref=${c.codeParrain}`;
  return `<div class="barre-impression"><a class="bouton fantome petit" href="#/client/${cid}">${ic("gauche", 18)} Retour</a><button class="bouton principal petit" onclick="print()">${ic("imprimer", 18)} Imprimer</button></div>
  <article class="feuille">
    <header class="feuille-entete"><span class="logo" aria-hidden="true">MB</span><span><strong>${COACH.nom}</strong><small>${COACH.metier[lang]} · ${COACH.telephone}</small></span></header>
    <h1>${t.rapportTitre(esc(c.prenom))}</h1>
    <p class="aide">${dateLongue(aujourdhui(), lang)} · ${t.seances(s.length, s.filter((x) => memeMois(x.date)).length)}</p>
    <div class="feuille-haut">${anneaux(p, { taille: 120, libelle: t.versObjectifs })}
      <div>${fm ? `<p class="surtitre">${fm.record ? t.record : t.beauProgres}</p><p class="record-phrase">${t.phrase[fm.cle](nombre(fm.valeur, lang))}</p>` : ""}
      ${CLES.map((k) => `<p class="ligne-legende"><i class="point t-${k}"></i>${t.court[k]} <b>${Math.round(p[k] * 100)} %</b></p>`).join("")}</div></div>
    <div class="grille-rapport">${blocs}</div>
    <footer class="pied-rapport">${qr(siteRef)}<div><b>${t.rapportQr}</b><br>${COACH.site.replace("https://", "")}<br>${COACH.telephone}<br><small>${t.recommander} : ${c.codeParrain}</small></div></footer>
  </article>`;
}

// ---------------- Routes ----------------
export const routesCoach = {
  "": vueAujourdhui, planning: vuePlanning, rdv: vueRdv, clients: vueClients, nouveau: vueNouveau, client: vueClient,
  test: vueTest, biblio: vueBiblio, avis: vueAvis, preuves: vuePreuves, cadeaux: vueCadeaux, reglages: vueReglages, rapport: vueRapport,
};

// ---------------- Actions (boutons data-action) ----------------
// Chaque action reçoit le bouton et l'identifiant du client de la route ; elle renvoie true pour redessiner.
const champMot = (c, prerempli = "") => `
  <label class="champ-dialogue">Un mot pour ${esc(c.prenom)} et sa famille <small>(facultatif, dans sa langue, sans information de santé)</small>
  <textarea name="mot" rows="3" placeholder="Ex. : Belle séance, on a gagné 2 secondes en équilibre !">${esc(prerempli)}</textarea></label>`;

async function seanceFaiteRdv(r) {
  const c = db.client(r.clientId);
  const v = await dialogue({ titre: `Séance faite avec ${esc(c.prenom)}`, texte: `${dateJour(r.date)} à ${heure(r.heure)}${r.type === "duo" ? " · duo" : ""}`, champs: champMot(c), ok: "Enregistrer" });
  if (!v) return false;
  db.rdvFait(r.id, v.mot);
  toast(`Séance enregistrée · ${euros(tarif(r.type))}`);
  return true;
}

export const actionsCoach = {
  async "rdv-fait"(b) { return seanceFaiteRdv(db.rdv(b.dataset.id)); },
  async seance(b, cid) {
    const c = db.client(cid);
    // Un rendez-vous aujourd'hui pas encore fait ? On le coche plutôt que de créer une séance en double.
    const r = db.rdvEntre(aujourdhui(), aujourdhui()).find((x) => x.clientId === cid && !x.seanceId);
    if (r) return seanceFaiteRdv(r);
    const type = db.seances(cid)[0]?.type || "individuelle";
    const v = await dialogue({ titre: `Séance faite avec ${esc(c.prenom)}`, texte: "Aujourd'hui, sans rendez-vous au planning.", ok: "Enregistrer",
      champs: `<fieldset class="segments"><legend>Type</legend>
        <label><input type="radio" name="type" value="individuelle" ${type === "individuelle" ? "checked" : ""}><span>Individuelle</span></label>
        <label><input type="radio" name="type" value="duo" ${type === "duo" ? "checked" : ""}><span>Duo</span></label></fieldset>${champMot(c)}` });
    if (!v) return false;
    db.ajouterSeance(cid, v);
    toast("Séance enregistrée");
    return true;
  },
  async "rdv-suppr"(b) {
    if (!(await confirmer("Annuler ce rendez-vous ?", "Il disparaîtra du planning.", "Annuler le rendez-vous", true))) return false;
    const r = db.rdv(b.dataset.id);
    db.supprimerRdv(r.id);
    toast("Rendez-vous annulé");
    location.hash = `#/planning/${lundiDe(r.date)}`;
  },
  async accord(b, cid) {
    if (b.checked && !(await confirmer("Accord écrit signé ?", "L'accord écrit du client pour partager ses progrès avec sa famille est-il signé et rangé avec le questionnaire papier ?", "Oui, c'est signé"))) { b.checked = false; return false; }
    db.accordFamille(cid, b.checked);
    return true;
  },
  async espace(b, cid) {
    if (b.checked && !(await confirmer("Accord écrit signé ?", "Le client a-t-il signé l'accord pour utiliser son espace personnel (progrès, exercices, rendez-vous) ?", "Oui, c'est signé"))) { b.checked = false; return false; }
    db.activerEspace(cid, b.checked);
    return true;
  },
  async "nouveau-lien"(b, cid) {
    if (!(await confirmer("Couper l'ancien lien famille ?", "L'ancien lien ne marchera plus. Il faudra envoyer le nouveau.", "Couper", true))) return false;
    db.nouveauLienFamille(cid); toast("Nouveau lien créé"); return true;
  },
  async "nouveau-lien-espace"(b, cid) {
    if (!(await confirmer("Couper l'ancien lien de l'espace ?", "L'ancien lien ne marchera plus. Il faudra envoyer le nouveau au client.", "Couper", true))) return false;
    db.nouveauLienEspace(cid); toast("Nouveau lien créé"); return true;
  },
  copier(b) { copier(b.dataset.texte); },
  avis(b, cid) { db.modifierClient(b.dataset.id || cid, { avisDemande: true }); toast("Noté, merci !"); if (location.hash.startsWith("#/avis")) location.hash = `#/client/${cid}`; return true; },
  offerte(b, cid) { const c = db.client(b.dataset.id || cid); db.modifierClient(c.id, { seanceOfferte: Math.max(0, c.seanceOfferte - 1) }); toast("Séance offerte notée"); return true; },
  async "suppr-seance"(b) {
    if (!(await confirmer("Supprimer cette séance ?", "Elle sera retirée de l'historique et de l'export.", "Supprimer", true))) return false;
    db.supprimerSeance(b.dataset.id); return true;
  },
  "devoir-ajouter"(b, cid) { db.assignerDevoir(cid, b.dataset.exo, Number(b.dataset.niveau)); toast(`${exo(b.dataset.exo).nom.fr} ajouté`); return true; },
  "devoir-retirer"(b, cid) { db.retirerDevoir(cid, b.dataset.exo); return true; },
  "devoir-niveau"(b, cid) { db.niveauDevoir(cid, b.dataset.exo, Number(b.dataset.niveau)); return true; },
  cadeau(b) { db.utiliserCadeau(b.dataset.id); return true; },
  export() { exporter(); },
  async demo() { if (await confirmer("Recharger la démonstration ?", "Les données actuelles seront remplacées par les clients fictifs.", "Recharger", true)) { db.reinitialiser(); toast("Démonstration rechargée"); return true; } },
  async v1() { if (await confirmer("Reprendre la version 1 ?", "Les clients, tests, séances et cadeaux de l'ancienne maquette remplaceront les données actuelles.", "Reprendre", true)) { db.recupererV1(); return true; } },
  async effacer() { if (await confirmer("Tout effacer ?", "C'est définitif : clients, séances, rendez-vous, tests.", "Tout effacer", true)) { db.toutEffacer(); return true; } },
};

// ---------------- Formulaires ----------------
export const formulairesCoach = {
  nouveau(d) { const c = db.ajouterClient(d); toast(`${c.prenom} ajouté`); location.hash = `#/client/${c.id}`; },
  test(d, f) {
    const cid = f.dataset.id, avant = db.tests(cid), m = {};
    for (const k of CLES) if (d[k] !== "") m[k] = Math.min(TESTS[k].max, Math.max(0, parseFloat(String(d[k]).replace(",", "."))));
    if (!Object.keys(m).length) return toast("Aucune mesure saisie");
    db.ajouterTest(cid, m, d.date || aujourdhui());
    const record = avant.length && CLES.some((k) => {
      const prec = avant.map((t) => t[k]).filter((v) => v != null);
      return m[k] != null && prec.length && (TESTS[k].mieux === "haut" ? m[k] > Math.max(...prec) : m[k] < Math.min(...prec));
    });
    if (record) { confettis(); toast(`Nouveau record pour ${db.client(cid).prenom} !`); } else toast("Tests enregistrés");
    location.hash = `#/client/${cid}`;
  },
  objectifs(d, f) {
    for (const k of CLES) if (d[k] !== "") db.objectifTest(f.dataset.id, k, Math.max(0, parseFloat(String(d[k]).replace(",", "."))));
    toast("Objectifs enregistrés");
    return true;
  },
  rdv(d, f) {
    if (f.dataset.id) { db.modifierRdv(f.dataset.id, { ...d, duree: Number(d.duree) }); toast("Rendez-vous déplacé"); }
    else { db.ajouterRdv(d); toast("Rendez-vous ajouté"); }
    location.hash = `#/planning/${lundiDe(d.date)}`;
  },
  cadeau(d) { db.ajouterCadeau(d); toast("Carte enregistrée"); return true; },
};

function exporter() {
  const lignes = [["date", "client", "type", "tarif (€)", "mot pour la famille"]];
  for (const s of [...db.etat.seances].sort((a, b) => a.date.localeCompare(b.date))) {
    const c = db.client(s.clientId);
    lignes.push([s.date, c ? `${c.prenom} ${c.initiale}.` : "?", s.type, tarif(s.type), s.mot]);
  }
  const csv = lignes.map((l) => l.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(";")).join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv" }));
  a.download = `seances-${aujourdhui()}.csv`; a.click();
}
