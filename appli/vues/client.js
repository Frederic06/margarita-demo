// Espace du client (#/moi/<jeton>/<onglet>) et page famille (#/famille/<jeton>/<onglet>).
// Même espace, deux modes :
//   « moi »     : Accueil, Progrès, Exercices (à cocher), Contact.
//   « famille » : lecture seule, Accueil, Progrès, Contact (Recommander, Offrir, Appeler), sans exercices à cocher.
// Tout est dans la langue du client. On parle de progrès, jamais de « risque ».
import { db, CLES, progres, dernier, partObjectif, faitMarquant, joursActifs, serie, aujourdhui, decaler, lundiDe, memeMois, unite } from "../data.js";
import { COACH } from "../config.js";
import { T, dateLongue, dateCourte, dateJour, jourSemaine, heure, nombre } from "../i18n.js";
import { courbe } from "../courbe.js";
import { ic } from "../icones.js";
import { exo, picto, dose, CATEGORIES, NIVEAUX } from "../exercices.js";
import { esc, anneaux, anneau, calendrierMois, calendrierSemaines, legendeCalendrier, boutonsPreferences, lienSms, lienTel, lienWhatsApp, confettis, copier, toast } from "../ui.js";

// Lit la route : ["#", "moi" | "famille", jeton, onglet]
function contexte() {
  const [, mode, jeton, onglet = "accueil"] = location.hash.split("/");
  const c = mode === "famille" ? db.parJeton(jeton) : db.parEspace(jeton);
  const actif = c && (mode === "famille" ? c.famille.accord : c.espace.actif);
  const lang = c && T[c.langue] ? c.langue : "fr";
  return { mode, jeton, onglet, c: actif ? c : null, lang, t: T[lang], famille: mode === "famille" };
}

const valeur = (k, v, lang) => `${nombre(v, lang)}${unite(k, lang)}`;

export function vueEspace() {
  const ctx = contexte();
  document.body.className = "espace-client";
  document.documentElement.lang = ctx.lang;
  if (!ctx.c) {
    return `<main class="desactive">${ic("cadenas", 40)}${Object.values(T).map((x) => `<p>${x.desactive}</p>`).join("")}</main>`;
  }
  const { mode, jeton, onglet, t, famille } = ctx;
  const onglets = famille ? ["accueil", "progres", "contact"] : ["accueil", "progres", "exercices", "contact"];
  const icones = { accueil: "accueil", progres: "progres", exercices: "exercices", contact: "contact" };
  const page = { accueil, progres: pageProgres, exercices: pageExercices, contact: pageContact }[onglets.includes(onglet) ? onglet : "accueil"];
  const actif = onglets.includes(onglet) ? onglet : "accueil";
  document.title = `${ctx.c.prenom} · ${COACH.nom}`;
  return `
  <header class="entete-client">
    <div class="marque"><span class="logo" aria-hidden="true">MB</span><span><strong>${COACH.nom}</strong><small>${COACH.metier[ctx.lang]} · Antibes</small></span></div>
    ${boutonsPreferences(t.grandTexte, t.theme)}
  </header>
  <main class="contenu client" id="contenu">${page(ctx)}</main>
  <nav class="barre-onglets" aria-label="${esc(t.onglets.accueil)}">
    ${onglets.map((o) => `<a href="#/${mode}/${jeton}/${o}" ${o === actif ? 'aria-current="page"' : ""}>${ic(icones[o], 26)}<span>${t.onglets[o]}</span></a>`).join("")}
  </nav>`;
}

// ---------------- Accueil ----------------
function accueil({ c, lang, t, famille, mode, jeton }) {
  const tests = db.tests(c.id), seances = db.seances(c.id);
  const auj = aujourdhui();
  const prochain = db.rdvAVenir(c.id)[0];
  const mot = seances.find((s) => s.mot);
  const fm = faitMarquant(tests);
  const jours = joursActifs(c.id);
  const nbMois = seances.filter((s) => memeMois(s.date)).length;
  const joursExo = Object.entries(jours).filter(([d, n]) => memeMois(d) && n & 1).length;
  const parts = Object.fromEntries(CLES.map((k) => [k, partObjectif(tests, k, c.objectifsTests[k])]));

  // Fête du nouveau record, une seule fois par test et par appareil
  if (fm?.record) feterUneFois(`fete-${mode}-${fm.testId}`);

  const quand = prochain && (prochain.date === auj ? t.aujourdhui : prochain.date === decaler(auj, 1) ? t.demain : dateJour(prochain.date, lang));
  const carteRdv = famille ? "" : `<section class="carte carte-hero" style="--i:1">
      <p class="surtitre">${ic("calendrier", 20)} ${t.prochaine}</p>
      ${prochain ? `<p class="rdv-quand">${esc(quand)}</p><p class="rdv-heure">${heure(prochain.heure, lang)} <span>· ${esc(t.avec(COACH.prenom))}</span></p>`
        : `<p class="rdv-vide">${t.aucunRdv}</p>`}
    </section>`;

  const exos = c.devoirs;
  const faits = db.coches(c.id).filter((x) => x.date === auj && exos.some((d) => d.exo === x.exo)).length;
  const carteExos = famille || !exos.length ? "" : `<a class="carte carte-lien carte-exos" href="#/moi/${jeton}/exercices" style="--i:4">
      <span class="pastille-ic soleil">${ic("flamme", 26)}</span>
      <span class="grandit"><strong>${faits === exos.length ? t.toutFait : t.exosDuJour(faits, exos.length)}</strong>
      <small>${serie(c.id) ? t.serie(serie(c.id)) : t.serieZero}</small>
      <span class="jauge"><span style="width:${(faits / exos.length) * 100}%"></span></span></span>
      ${ic("droite", 22, "chevron")}</a>`;

  return `
  <section class="salut">
    <p class="date-du-jour">${esc(dateJour(auj, lang))}</p>
    <h1>${famille ? t.titre(esc(c.prenom)) : esc(t.salut(c.prenom, new Date().getHours()))}</h1>
    ${famille ? `<p class="intro">${t.intro(esc(c.prenom))}</p>` : ""}
  </section>
  <div class="grille-cartes">
  ${carteRdv}
  ${fm ? `<section class="carte carte-record" style="--i:2">
      <p class="surtitre">${ic(fm.record ? "trophee" : "etincelle", 20)} ${fm.record ? t.record : t.beauProgres}</p>
      <p class="record-phrase">${t.phrase[fm.cle](nombre(fm.valeur, lang))}</p>
      <p class="record-sous"><span class="puce-gain">${t.gain[fm.cle](nombre(fm.gain, lang))}</span> ${t.depuis(dateLongue(progres(tests, fm.cle).depuis, lang))}</p>
    </section>` : ""}
  ${mot ? `<section class="carte carte-mot" style="--i:3">
      <p class="surtitre">${ic("citation", 20)} ${t.motCoach}</p>
      <blockquote>${esc(mot.mot)}</blockquote>
      <p class="signature"><span class="logo petit" aria-hidden="true">MB</span> ${COACH.prenom} · ${dateCourte(mot.date, lang)}</p>
    </section>` : ""}
  ${carteExos}
  <a class="carte carte-lien carte-anneaux" href="#/${mode}/${jeton}/progres" style="--i:5">
    ${anneaux(parts, { taille: 112, libelle: t.versObjectifs })}
    <span class="grandit"><strong>${famille ? t.versObjectifsF : t.versObjectifs}</strong>
      ${CLES.map((k) => `<span class="ligne-legende"><i class="point t-${k}"></i>${t.court[k]} <b>${dernier(tests, k) != null ? valeur(k, dernier(tests, k), lang) : "—"}</b></span>`).join("")}
    </span>${ic("droite", 22, "chevron")}</a>
  <section class="carte" style="--i:6">
    <h2 class="titre-carte">${famille ? t.regulariteF : t.regularite}</h2>
    <div class="chiffres-duo"><p>${grosChiffre(t.moisSeances(nbMois))}</p>${famille ? "" : `<p>${grosChiffre(t.moisExos(joursExo))}</p>`}</div>
    ${calendrierMois(jours, lang)}
    ${legendeCalendrier(t)}
  </section>
  </div>
  ${famille ? boutonsFamille({ c, t }) : ""}`;
}

// Met le nombre d'une phrase en valeur, quelle que soit sa place dans la langue.
const grosChiffre = (phrase) => phrase.replace(/\d+/, (n) => `<b>${n}</b>`);

function feterUneFois(cle) {
  try {
    if (localStorage.getItem(cle)) return;
    localStorage.setItem(cle, "1");
  } catch { return; }
  setTimeout(confettis, 500);
}

function boutonsFamille({ c, t }) {
  return `<div class="pile-boutons">
    <a class="bouton principal large" href="${lienSms(t.smsReco(c.codeParrain, COACH.site))}">${ic("coeur")} ${t.recommander}</a>
    <a class="bouton secondaire large" href="${lienSms(t.smsOffrir(c.prenom), COACH.telephoneIntl)}">${ic("cadeau")} ${t.offrir}</a>
  </div>`;
}

// ---------------- Progrès ----------------
function pageProgres({ c, lang, t, famille }) {
  const tests = db.tests(c.id);
  const parts = Object.fromEntries(CLES.map((k) => [k, partObjectif(tests, k, c.objectifsTests[k])]));
  const cartes = CLES.map((k, i) => {
    const p = progres(tests, k), d = dernier(tests, k), obj = c.objectifsTests[k];
    const atteint = parts[k] >= 1;
    return `<section class="carte carte-test t-${k}" style="--i:${i + 2}">
      <header class="test-entete">
        ${anneau(parts[k], k, `${Math.round(parts[k] * 100)}<small>%</small>`, 64)}
        <span><h2>${t[k]}</h2><small>${t[k + "Aide"]}</small></span>
      </header>
      <p class="test-chiffre"><b>${d != null ? valeur(k, d, lang) : "—"}</b>
        ${p && p.delta > 0 ? `<span class="puce-gain">${t.gain[k](nombre(p.delta, lang))}</span>` : ""}
        ${atteint ? `<span class="puce-atteint">${ic("check", 16)} ${t.atteint}</span>` : `<small>${t.objectif(valeur(k, obj, lang))}</small>`}</p>
      ${p ? `<p class="aide">${t.depuis(dateLongue(p.depuis, lang))}</p>` : ""}
      ${courbe(tests, k, lang, { objectif: obj, libelleObjectif: t.objectif("").trim() }) || `<p class="vide">${t.pasEncore}</p>`}
    </section>`;
  }).join("");
  const lignes = [...tests].reverse().map((x) => `<tr><td>${dateCourte(x.date, lang)}</td>${CLES.map((k) => `<td>${x[k] != null ? valeur(k, x[k], lang) : "—"}</td>`).join("")}</tr>`).join("");
  return `
  <section class="salut"><h1>${famille ? t.titre(esc(c.prenom)) : t.progresTitre}</h1><p class="intro">${t.progresIntro}</p></section>
  <section class="carte carte-objectifs" style="--i:1">
    ${anneaux(parts, { taille: 168, libelle: t.versObjectifs })}
    <div><h2 class="titre-carte">${famille ? t.versObjectifsF : t.versObjectifs}</h2>
    ${CLES.map((k) => `<p class="ligne-legende"><i class="point t-${k}"></i><span>${t.court[k]}</span> <b>${Math.round(parts[k] * 100)} %</b></p>`).join("")}</div>
  </section>
  <div class="grille-cartes">${cartes}</div>
  <section class="carte" style="--i:5">
    <h2 class="titre-carte">${famille ? t.regulariteF : t.regularite} · <span class="doux">${t.douzeSemaines}</span></h2>
    ${calendrierSemaines(joursActifs(c.id), lang, 12, t.douzeSemaines)}
    ${legendeCalendrier(t)}
  </section>
  ${tests.length ? `<section class="carte" style="--i:6"><h2 class="titre-carte">${t.historique}</h2>
    <div class="defile"><table class="tableau"><thead><tr><th>${t.date}</th>${CLES.map((k) => `<th><i class="point t-${k}"></i>${t.court[k]}</th>`).join("")}</tr></thead><tbody>${lignes}</tbody></table></div></section>` : ""}`;
}

// ---------------- Exercices (espace client seulement) ----------------
function pageExercices({ c, lang, t }) {
  const auj = aujourdhui();
  const coches = db.coches(c.id);
  const faitLe = (exoId, date) => coches.some((x) => x.exo === exoId && x.date === date);
  const lundi = lundiDe(auj);
  const semaine = Array.from({ length: 7 }, (_, j) => decaler(lundi, j));
  const n = serie(c.id);
  const tousFaits = c.devoirs.length && c.devoirs.every((d) => faitLe(d.exo, auj));

  const cartes = c.devoirs.map((d, i) => {
    const e = exo(d.exo);
    if (!e) return "";
    const fait = faitLe(d.exo, auj);
    return `<article class="carte carte-exo${fait ? " fait" : ""}" style="--i:${i + 2}">
      <div class="exo-haut">
        <span class="exo-picto cat-${e.cat}">${picto(e.id, 72)}</span>
        <span><span class="etiquette cat-${e.cat}">${CATEGORIES[e.cat][lang]}</span>
        <h2>${e.nom[lang]}</h2>
        <p class="exo-dose"><b>${dose(e.doses[d.niveau - 1], lang)}</b> <small>${t.niveau(d.niveau, NIVEAUX[lang][d.niveau - 1])}</small></p></span>
      </div>
      <p class="exo-consigne">${e.consigne[lang]}</p>
      <div class="exo-semaine" aria-label="${esc(t.cetteSemaine)}">${semaine.map((j) => `<span class="${faitLe(d.exo, j) ? "oui" : ""}${j === auj ? " auj" : ""}${j > auj ? " futur" : ""}" title="${dateCourte(j, lang)}">${jourSemaine(j, lang, "narrow")}</span>`).join("")}</div>
      <button class="bouton-coche" data-action="cocher" data-exo="${e.id}" aria-pressed="${fait}">
        <span class="coche">${ic("check", 22)}</span>${fait ? t.fait : t.marquer}</button>
    </article>`;
  }).join("");

  return `
  <section class="salut"><h1>${t.exercicesTitre}</h1><p class="intro">${t.exercicesIntro}</p></section>
  <section class="carte carte-serie" style="--i:1">
    <span class="pastille-ic soleil grande">${ic("flamme", 30)}</span>
    <span><strong class="serie-n">${n ? t.serie(n) : t.serieZero}</strong>
    ${tousFaits ? `<small>${t.toutFait}</small>` : c.devoirs.length ? `<small>${t.exosDuJour(c.devoirs.filter((d) => faitLe(d.exo, auj)).length, c.devoirs.length)}</small>` : ""}</span>
  </section>
  ${c.devoirs.length ? `<div class="grille-cartes">${cartes}</div>` : `<p class="carte vide">${t.aucunExo}</p>`}`;
}

// ---------------- Contact ----------------
function pageContact({ c, lang, t, famille }) {
  return `
  <section class="salut"><h1>${t.contactTitre}</h1><p class="intro">${t.contactIntro}</p></section>
  <div class="tuiles-contact">
    <a class="tuile" href="${lienTel(COACH.telephoneIntl)}"><span class="pastille-ic marque">${ic("telephone", 28)}</span><strong>${t.appeler}</strong><small>${COACH.telephone}</small></a>
    <a class="tuile" href="${lienWhatsApp(COACH.whatsapp, t.waTexte)}" target="_blank" rel="noopener"><span class="pastille-ic vert">${ic("whatsapp", 28)}</span><strong>${t.whatsapp}</strong><small>${COACH.prenom}</small></a>
    <a class="tuile" href="${lienSms(t.waTexte, COACH.telephoneIntl)}"><span class="pastille-ic corail">${ic("sms", 28)}</span><strong>${t.ecrire}</strong><small>${COACH.telephone}</small></a>
  </div>
  <div class="grille-cartes">
  <section class="carte carte-parrain" style="--i:2">
    <p class="surtitre">${ic("coeur", 20)} ${t.recommanderTitre}</p>
    ${famille ? "" : `<p>${t.recommanderTexte}</p>
    <p class="code-parrain"><small>${t.votreCode}</small><b>${esc(c.codeParrain)}</b></p>
    <button class="bouton secondaire large" data-action="copier-code" data-texte="${esc(c.codeParrain)}" data-ok="${esc(t.copie)}">${ic("copier")} ${t.copier}</button>`}
    <a class="bouton principal large" href="${lienSms(t.smsReco(c.codeParrain, COACH.site))}">${ic("partager")} ${t.recommander}</a>
  </section>
  <section class="carte carte-offrir" style="--i:3">
    <p class="surtitre">${ic("cadeau", 20)} ${t.offrirTitre}</p>
    <p>${t.offrirTexte}</p>
    <a class="bouton soleil large" href="${lienSms(t.smsOffrir(c.prenom), COACH.telephoneIntl)}">${ic("cadeau")} ${t.offrir}</a>
  </section>
  </div>
  <p class="pied-page"><a href="${COACH.site}">${COACH.site.replace("https://", "")}</a><br>${famille ? t.lectureSeule : t.espacePerso}</p>`;
}

// ---------------- Actions ----------------
export const actionsClient = {
  cocher(b) {
    const { c, t } = contexte();
    if (!c) return;
    const coche = db.cocher(c.id, b.dataset.exo);
    const auj = aujourdhui();
    const tous = c.devoirs.every((d) => db.coches(c.id).some((x) => x.exo === d.exo && x.date === auj));
    if (coche && tous) { confettis(); toast(t.toutFait); }
    else if (coche) toast(t.bravo);
    return true; // redessiner
  },
  "copier-code"(b) { copier(b.dataset.texte, b.dataset.ok); },
};

export { valeur as valeurTest };
