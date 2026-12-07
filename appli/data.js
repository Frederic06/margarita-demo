// Stockage de la maquette : tout reste dans le navigateur (localStorage).
// La vraie version utilisera Firebase (région UE). Le modèle de données est le même.
//
// RÈGLE : aucune donnée de santé. Pas de pathologie, traitement, antécédent,
// poids, tension ni fréquence cardiaque. Seulement des prénoms, un quartier,
// des objectifs en langage courant, trois mesures de performance, des
// rendez-vous et des exercices cochés (« exercice fait » n'est pas une donnée de santé).
//
// Modèle (v2) :
//   clients  : fiche (prénom, initiale, langue, quartier, objectifs, objectifsTests,
//              devoirs [{exo, niveau}], espace {actif, jeton}, famille {accord, jeton…},
//              parrainage, avis Google)
//   tests    : {clientId, date, equilibre, marche, chaise}
//   seances  : séances faites {clientId, date, type, mot, rdvId}
//   rdv      : rendez-vous {clientId, date, heure, duree, type, lieu, seanceId}
//   coches   : exercices faits {clientId, exo, date}
//   cadeaux  : cartes cadeaux

import { COACH } from "./config.js";

const CLE = "coach-client-maquette-v2";
const CLE_V1 = "coach-client-maquette-v1";

// Les trois tests. « mieux » dit dans quel sens on progresse.
export const TESTS = {
  equilibre: { mieux: "haut", unite: "s", max: 60, pas: 1 },  // tenir sur une jambe
  marche: { mieux: "bas", unite: "s", max: 60, pas: 0.1 },    // se lever, marcher 3 m, revenir s'asseoir
  chaise: { mieux: "haut", unite: "", max: 40, pas: 1 },      // levers de chaise en 30 secondes
};
export const CLES = ["equilibre", "marche", "chaise"];

const vide = () => ({ version: 2, clients: [], tests: [], seances: [], rdv: [], coches: [], cadeaux: [] });

let etat = null; // chargé tout en bas du fichier, une fois tout défini

// ---------- Dates (toujours en heure locale, jamais en UTC) ----------
export const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const aujourdhui = () => iso(new Date());
export const versDate = (j) => new Date(j + "T12:00:00");
export const decaler = (j, n) => { const d = versDate(j); d.setDate(d.getDate() + n); return iso(d); };
export const lundiDe = (j) => { const d = versDate(j); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return iso(d); };
export const ecartJours = (a, b) => Math.round((versDate(b) - versDate(a)) / 864e5);
export const memeMois = (j, ref = aujourdhui()) => j.slice(0, 7) === ref.slice(0, 7);

// ---------- Outils ----------
export const id = () => Math.random().toString(36).slice(2, 10);
const jeton = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, "0")).join("");
export const unite = (cle, lang) => (TESTS[cle].unite && lang === "ru" ? "с" : TESTS[cle].unite);
const codeParrain = (prenom) => (prenom.trim().slice(0, 3) + Math.floor(100 + Math.random() * 900)).toUpperCase();
const tri = (a, b) => (a.date + (a.heure || "")).localeCompare(b.date + (b.heure || ""));

function charger() {
  try {
    const brut = localStorage.getItem(CLE);
    if (brut) return normaliser(JSON.parse(brut));
  } catch (e) { /* stockage indisponible : on repart de la démo */ }
  return demo();
}

function sauver() {
  try { localStorage.setItem(CLE, JSON.stringify(etat)); } catch (e) { /* tant pis en navigation privée */ }
}

// Complète une fiche venue d'une ancienne version (v1) ou d'une saisie partielle.
function normaliserClient(c, tests) {
  c.quartier ??= "";
  c.telephone ??= "";
  c.couleur ??= Math.floor(Math.random() * 6);
  c.devoirs ??= [];
  c.espace ??= { actif: false, jeton: jeton() };
  c.famille ??= { accord: false, dateAccord: null, jeton: jeton(), proches: "" };
  c.seanceOfferte ??= 0;
  c.avisDemande ??= false;
  c.objectifsTests ??= {};
  for (const k of CLES) c.objectifsTests[k] ??= objectifParDefaut(tests.filter((t) => t.clientId === c.id), k);
  return c;
}
function normaliser(e) {
  const n = { ...vide(), ...e, version: 2 };
  n.clients.forEach((c) => normaliserClient(c, n.tests));
  return n;
}

// Objectif proposé quand la coach n'en a pas fixé : un cap atteignable en 3 mois.
export function objectifParDefaut(tests, cle) {
  const v = tests.filter((t) => t[cle] != null);
  const base = v.length ? v[0][cle] : { equilibre: 5, marche: 13, chaise: 8 }[cle];
  if (cle === "equilibre") return Math.min(60, Math.max(base + 8, Math.round(base * 2)));
  if (cle === "marche") return Math.max(5, Math.round((base - 2.5) * 10) / 10);
  return Math.min(40, base + 4);
}

export const db = {
  get etat() { return etat; },
  clients: () => [...etat.clients].sort((a, b) => a.prenom.localeCompare(b.prenom)),
  client: (cid) => etat.clients.find((c) => c.id === cid),
  parJeton: (t) => etat.clients.find((c) => c.famille.jeton === t),
  parEspace: (t) => etat.clients.find((c) => c.espace.jeton === t),
  parCode: (code) => etat.clients.find((c) => c.codeParrain === code),
  tests: (cid) => etat.tests.filter((t) => t.clientId === cid).sort((a, b) => a.date.localeCompare(b.date)),
  seances: (cid) => etat.seances.filter((s) => s.clientId === cid).sort((a, b) => b.date.localeCompare(a.date)),
  filleuls: (cid) => etat.clients.filter((c) => c.parrainId === cid),
  coches: (cid) => etat.coches.filter((x) => x.clientId === cid),
  rdv: (rid) => etat.rdv.find((r) => r.id === rid),
  // Rendez-vous entre deux dates incluses, triés par jour puis heure.
  rdvEntre: (de, a) => etat.rdv.filter((r) => r.date >= de && r.date <= a).sort(tri),
  rdvAVenir: (cid) => etat.rdv.filter((r) => r.clientId === cid && !r.seanceId && r.date >= aujourdhui()).sort(tri),

  // --- Clients ---
  ajouterClient(d) {
    const c = normaliserClient({
      id: id(), prenom: d.prenom.trim(), initiale: (d.initiale || "").trim().slice(0, 1).toUpperCase(),
      langue: d.langue || "fr", objectifs: (d.objectifs || "").trim(), debut: aujourdhui(),
      quartier: (d.quartier || "").trim(), telephone: (d.telephone || "").trim(),
      famille: { accord: false, dateAccord: null, jeton: jeton(), proches: (d.proches || "").trim() },
      codeParrain: codeParrain(d.prenom), parrainId: d.parrainId || null, avisDemande: false, seanceOfferte: 0,
    }, []);
    etat.clients.push(c);
    if (c.parrainId) { const p = db.client(c.parrainId); if (p) p.seanceOfferte += 1; }
    sauver();
    return c;
  },
  modifierClient(cid, champs) { Object.assign(db.client(cid), champs); sauver(); },
  accordFamille(cid, accord) {
    const c = db.client(cid);
    c.famille.accord = accord;
    c.famille.dateAccord = accord ? aujourdhui() : null;
    sauver();
  },
  nouveauLienFamille(cid) { db.client(cid).famille.jeton = jeton(); sauver(); },
  activerEspace(cid, actif) { const c = db.client(cid); c.espace.actif = actif; c.espace.dateAccord = actif ? aujourdhui() : null; sauver(); },
  nouveauLienEspace(cid) { db.client(cid).espace.jeton = jeton(); sauver(); },
  objectifTest(cid, cle, valeur) { db.client(cid).objectifsTests[cle] = valeur; sauver(); },

  // --- Tests et séances ---
  ajouterTest(cid, mesures, date = aujourdhui()) {
    const t = { id: id(), clientId: cid, date, ...mesures };
    etat.tests.push(t);
    sauver();
    return t;
  },
  ajouterSeance(cid, d = {}) {
    const s = { id: id(), clientId: cid, date: d.date || aujourdhui(), type: d.type || "individuelle", mot: (d.mot || "").trim(), rdvId: d.rdvId || null };
    etat.seances.push(s);
    sauver();
    return s;
  },
  supprimerSeance(sid) {
    etat.seances = etat.seances.filter((s) => s.id !== sid);
    etat.rdv.forEach((r) => { if (r.seanceId === sid) r.seanceId = null; });
    sauver();
  },

  // --- Rendez-vous ---
  ajouterRdv(d) {
    const c = db.client(d.clientId);
    const r = { id: id(), clientId: d.clientId, date: d.date, heure: d.heure || "10:00", duree: Number(d.duree) || 60,
      type: d.type || "individuelle", lieu: (d.lieu ?? c?.quartier ?? "").trim(), seanceId: null };
    etat.rdv.push(r);
    sauver();
    return r;
  },
  modifierRdv(rid, champs) { Object.assign(db.rdv(rid), champs); sauver(); },
  supprimerRdv(rid) { etat.rdv = etat.rdv.filter((r) => r.id !== rid); sauver(); },
  // « Séance faite » depuis un rendez-vous : crée la séance et la relie au rendez-vous.
  rdvFait(rid, mot = "") {
    const r = db.rdv(rid);
    const s = db.ajouterSeance(r.clientId, { date: r.date, type: r.type, mot, rdvId: r.id });
    r.seanceId = s.id;
    sauver();
    return s;
  },

  // --- Exercices à faire chez soi (« devoirs ») ---
  assignerDevoir(cid, exo, niveau = 1) {
    const c = db.client(cid);
    if (c.devoirs.some((d) => d.exo === exo)) return;
    c.devoirs.push({ exo, niveau, depuis: aujourdhui() });
    sauver();
  },
  niveauDevoir(cid, exo, niveau) { const d = db.client(cid).devoirs.find((x) => x.exo === exo); if (d) d.niveau = niveau; sauver(); },
  retirerDevoir(cid, exo) { const c = db.client(cid); c.devoirs = c.devoirs.filter((d) => d.exo !== exo); sauver(); },
  // Coche ou décoche « fait aujourd'hui ». Renvoie true si l'exercice est maintenant coché.
  cocher(cid, exo, date = aujourdhui()) {
    const i = etat.coches.findIndex((x) => x.clientId === cid && x.exo === exo && x.date === date);
    if (i >= 0) etat.coches.splice(i, 1); else etat.coches.push({ clientId: cid, exo, date });
    sauver();
    return i < 0;
  },

  // --- Cartes cadeaux ---
  ajouterCadeau(d) {
    etat.cadeaux.push({ id: id(), date: aujourdhui(), acheteur: d.acheteur.trim(), beneficiaire: d.beneficiaire.trim(), seances: Number(d.seances) || 5, utilisees: 0 });
    sauver();
  },
  utiliserCadeau(gid) { const g = etat.cadeaux.find((x) => x.id === gid); if (g && g.utilisees < g.seances) g.utilisees += 1; sauver(); },

  // --- Données ---
  reinitialiser() { etat = demo(); sauver(); },
  toutEffacer() { etat = vide(); sauver(); },
  // Une ancienne version (v1) est-elle encore dans ce navigateur ?
  v1Disponible() { try { return !!localStorage.getItem(CLE_V1); } catch { return false; } },
  recupererV1() {
    const v1 = JSON.parse(localStorage.getItem(CLE_V1));
    etat = normaliser({ ...vide(), clients: v1.clients || [], tests: v1.tests || [], seances: v1.seances || [], cadeaux: v1.cadeaux || [] });
    sauver();
  },
};

// ---------- Calculs ----------

// Progrès entre le premier et le dernier test, dans le bon sens (positif = mieux).
export function progres(tests, cle) {
  const v = tests.filter((t) => t[cle] != null);
  if (v.length < 2) return null;
  const a = v[0][cle], b = v[v.length - 1][cle];
  const delta = TESTS[cle].mieux === "haut" ? b - a : a - b;
  return { premier: a, dernier: b, delta: Math.round(delta * 10) / 10, depuis: v[0].date };
}

export const dernier = (tests, cle) => [...tests].reverse().find((t) => t[cle] != null)?.[cle] ?? null;

// Part de l'objectif atteinte (0 à 1), pour les anneaux. Pour la marche, moins = mieux.
export function partObjectif(tests, cle, objectif) {
  const v = dernier(tests, cle);
  if (v == null || !objectif) return 0;
  const r = TESTS[cle].mieux === "haut" ? v / objectif : objectif / v;
  return Math.max(0, Math.min(1, r));
}

// Le progrès le plus marquant du dernier test : record battu, sinon plus gros gain.
export function faitMarquant(tests) {
  if (tests.length < 2) return null;
  const der = tests[tests.length - 1], avant = tests.slice(0, -1);
  let meilleur = null;
  for (const k of CLES) {
    if (der[k] == null) continue;
    const prec = avant.map((t) => t[k]).filter((v) => v != null);
    if (!prec.length) continue;
    const haut = TESTS[k].mieux === "haut";
    const record = haut ? der[k] > Math.max(...prec) : der[k] < Math.min(...prec);
    const gain = haut ? der[k] - prec[0] : prec[0] - der[k];
    const relatif = gain / (prec[0] || 1);
    const cand = { cle: k, valeur: der[k], record, gain: Math.round(gain * 10) / 10, relatif, date: der.date, testId: der.id };
    if (!meilleur || (cand.record && !meilleur.record) || (cand.record === meilleur.record && relatif > meilleur.relatif)) meilleur = cand;
  }
  return meilleur && meilleur.gain > 0 ? meilleur : null;
}

// Jours actifs : 1 = exercices faits, 2 = séance, 3 = les deux.
export function joursActifs(cid) {
  const m = {};
  for (const x of db.coches(cid)) m[x.date] = (m[x.date] || 0) | 1;
  for (const s of db.seances(cid)) m[s.date] = (m[s.date] || 0) | 2;
  return m;
}

// Série de jours d'affilée avec au moins un exercice fait (aujourd'hui pas encore fait ne casse pas la série).
export function serie(cid) {
  const jours = new Set(db.coches(cid).map((x) => x.date));
  let j = aujourdhui();
  if (!jours.has(j)) j = decaler(j, -1);
  let n = 0;
  while (jours.has(j)) { n++; j = decaler(j, -1); }
  return n;
}

export const tarif = (type) => COACH.tarifs[type] ?? COACH.tarifs.individuelle;

// ---------- Données de démonstration (personnes fictives) ----------
// Les jetons sont fixes pour pouvoir donner des liens de démonstration dans LISEZMOI.md.
function demo() {
  etat = vide();
  const T = aujourdhui();
  const ilYa = (j) => decaler(T, -j);
  const mk = (d) => {
    const c = {
      id: id(), initiale: "", objectifs: "", parrainId: null, avisDemande: false, seanceOfferte: 0, telephone: "",
      codeParrain: d.code, debut: ilYa(d.depuis), ...d,
      espace: { actif: true, dateAccord: ilYa(d.depuis - 2), jeton: d.jetonEspace },
      famille: { accord: !!d.jetonFamille, dateAccord: d.jetonFamille ? ilYa(d.depuis - 2) : null, jeton: d.jetonFamille || jeton(), proches: d.proches || "" },
    };
    delete c.depuis; delete c.code; delete c.jetonEspace; delete c.jetonFamille; delete c.proches;
    etat.clients.push(c);
    return c;
  };
  const jeanne = mk({ prenom: "Jeanne", initiale: "D", langue: "fr", quartier: "Vieil Antibes", couleur: 0, depuis: 100, code: "JEA204",
    objectifs: "Marcher jusqu'au marché sans appréhension. Remonter seule ses deux étages.", proches: "Sophie (fille, à Lyon)",
    jetonEspace: "demo-jeanne", jetonFamille: "famille-jeanne", objectifsTests: { equilibre: 15, marche: 10, chaise: 13 } });
  const peter = mk({ prenom: "Peter", initiale: "W", langue: "en", quartier: "Cap d'Antibes", couleur: 1, depuis: 363, code: "PET517", avisDemande: true,
    objectifs: "Keep playing golf. Feel steadier on the boat. Séances en duo avec son épouse.", proches: "Emma (daughter, London)",
    jetonEspace: "demo-peter", jetonFamille: "famille-peter", objectifsTests: { equilibre: 20, marche: 8, chaise: 15 } });
  const ludmila = mk({ prenom: "Ludmila", initiale: "K", langue: "ru", quartier: "Juan-les-Pins", couleur: 2, depuis: 125, code: "LUD338",
    objectifs: "Se lever plus facilement, retrouver de l'assurance dans la rue.", proches: "Igor (fils, Genève)",
    jetonEspace: "demo-ludmila", objectifsTests: { equilibre: 10, marche: 12, chaise: 10 } });
  const marc = mk({ prenom: "Marc", initiale: "B", langue: "fr", quartier: "Biot", couleur: 3, depuis: 45, code: "MAR761",
    objectifs: "Se remettre en forme après 45 ans, se muscler le dos.", jetonEspace: "demo-marc",
    objectifsTests: { equilibre: 40, marche: 5.5, chaise: 20 } });
  const giulia = mk({ prenom: "Giulia", initiale: "R", langue: "it", quartier: "La Fontonne", couleur: 4, depuis: 50, code: "GIU452", avisDemande: true,
    objectifs: "Tornare a camminare fino al porto. Portare la spesa senza fatica.", proches: "Luca (figlio, Milano)",
    jetonEspace: "demo-giulia", jetonFamille: "famille-giulia", objectifsTests: { equilibre: 20, marche: 9, chaise: 14 } });
  marc.parrainId = jeanne.id; jeanne.seanceOfferte = 1;

  // Tests : [il y a n jours, équilibre, marche, chaise]
  const serieTests = (c, valeurs) => valeurs.forEach(([j, e, m, ch]) => etat.tests.push({ id: id(), clientId: c.id, date: ilYa(j), equilibre: e, marche: m, chaise: ch }));
  serieTests(jeanne, [[98, 4, 14.5, 7], [70, 6, 13.1, 8], [42, 9, 12.0, 10], [3, 12, 11.2, 11]]);
  serieTests(peter, [[95, 8, 10.2, 10], [60, 11, 9.4, 12], [20, 15, 8.8, 13]]);
  serieTests(ludmila, [[120, 3, 16.0, 6], [85, 5, 14.8, 7]]);
  serieTests(marc, [[44, 25, 6.5, 15], [10, 32, 6.1, 18]]);
  serieTests(giulia, [[48, 7, 11.5, 9], [6, 11, 10.4, 11]]);

  // Séances anciennes (avant les deux dernières semaines)
  const anciennes = (c, n, pas, type = "individuelle") => { for (let i = 0; i < n; i++) etat.seances.push({ id: id(), clientId: c.id, date: ilYa(14 + i * pas), type, mot: "", rdvId: null }); };
  anciennes(jeanne, 20, 4); anciennes(peter, 14, 6, "duo"); anciennes(ludmila, 8, 9); anciennes(marc, 2, 8); anciennes(giulia, 8, 4);

  // Rendez-vous réguliers, de 13 jours avant à 13 jours après aujourd'hui.
  // Décalages relatifs à aujourd'hui (modulo 7) pour qu'il y ait toujours du monde aujourd'hui et demain.
  const creneaux = [
    [jeanne, [0, 3], "10:00", "individuelle"], [giulia, [0, 4], "17:30", "individuelle"],
    [peter, [1], "09:30", "duo"], [ludmila, [1], "11:00", "individuelle"], [marc, [2, 5], "18:30", "individuelle"],
  ];
  for (let j = -13; j <= 13; j++) {
    for (const [c, decs, heure, type] of creneaux) {
      if (!decs.includes(((j % 7) + 7) % 7)) continue;
      const r = { id: id(), clientId: c.id, date: decaler(T, j), heure, duree: 60, type, lieu: c.quartier, seanceId: null };
      if (j < 0) {
        const s = { id: id(), clientId: c.id, date: r.date, type, mot: "", rdvId: r.id };
        etat.seances.push(s);
        r.seanceId = s.id;
      }
      etat.rdv.push(r);
    }
  }
  // Un mot de la coach sur la séance la plus récente, dans la langue du client.
  const mot = (c, texte) => { const s = db.seances(c.id)[0]; if (s) s.mot = texte; };
  mot(jeanne, "Jeanne a monté ses deux étages sans s'arrêter cette semaine. Bravo !");
  mot(peter, "Great balance work today, Peter: 15 seconds on one leg, a new personal best.");
  mot(ludmila, "Людмила, отличная работа! Вставать со стула стало заметно легче.");
  mot(marc, "Belle régularité Marc, on augmente les charges la semaine prochaine.");
  mot(giulia, "Brava Giulia! Oggi 11 alzate dalla sedia: il tuo record.");

  // Exercices assignés par la coach
  const devoirs = (c, liste) => { c.devoirs = liste.map(([exo, niveau]) => ({ exo, niveau, depuis: ilYa(6) })); };
  devoirs(jeanne, [["unijambe", 2], ["lever-chaise", 2], ["marche-active", 1], ["mollets", 1]]);
  devoirs(peter, [["talon-pointe", 3], ["pompes-mur", 2], ["genoux", 2]]);
  devoirs(ludmila, [["lever-chaise", 1], ["unijambe", 1], ["epaules", 1]]);
  devoirs(marc, [["mur", 3], ["pompes-mur", 3], ["omoplates", 2], ["ischios", 2]]);
  devoirs(giulia, [["pointes", 1], ["bras-bouteilles", 1], ["marche-active", 2]]);

  // Quelques exercices déjà cochés : [client, jours en arrière, exercices]
  const coche = (c, jours, exos) => jours.forEach((j) => exos.forEach((exo) => etat.coches.push({ clientId: c.id, exo, date: ilYa(j) })));
  coche(jeanne, [0], ["unijambe"]);
  coche(jeanne, [1, 2, 3, 4, 5, 6, 7, 8], ["unijambe", "lever-chaise"]);
  coche(jeanne, [1, 3, 5, 9, 12, 15, 16, 20], ["marche-active"]);
  coche(peter, [1, 2, 4, 5, 8], ["talon-pointe", "genoux"]);
  coche(ludmila, [2, 6, 9], ["lever-chaise"]);
  coche(marc, [0, 1, 2, 3, 5, 6], ["mur", "pompes-mur", "omoplates"]);
  coche(giulia, [1, 2, 3], ["pointes", "bras-bouteilles"]);

  etat.cadeaux.push({ id: id(), date: ilYa(20), acheteur: "Sophie (fille de Jeanne)", beneficiaire: "Paulette, voisine de Jeanne", seances: 5, utilisees: 1 });
  etat.cadeaux.push({ id: id(), date: ilYa(60), acheteur: "Emma (daughter of Peter)", beneficiaire: "Peter et Helen, en duo", seances: 10, utilisees: 10 });
  return etat;
}

etat = charger();
