// Petite bibliothèque d'exercices à faire chez soi entre deux séances (« devoirs »).
// Chaque exercice : catégorie, pictogramme SVG, nom et consigne dans les 5 langues,
// et 3 niveaux exprimés par une « dose » neutre (séries × répétitions, secondes ou minutes).
// Le vocabulaire reste celui du sport et de la forme, jamais celui du médical.

export const CATEGORIES = {
  equilibre: { fr: "Équilibre", en: "Balance", ru: "Равновесие", it: "Equilibrio", es: "Equilibrio" },
  jambes: { fr: "Force des jambes", en: "Leg strength", ru: "Сила ног", it: "Forza delle gambe", es: "Fuerza de piernas" },
  haut: { fr: "Haut du corps", en: "Upper body", ru: "Верх тела", it: "Parte superiore", es: "Parte superior" },
  souplesse: { fr: "Souplesse", en: "Flexibility", ru: "Гибкость", it: "Flessibilità", es: "Flexibilidad" },
  marche: { fr: "Marche", en: "Walking", ru: "Ходьба", it: "Camminata", es: "Caminar" },
};

export const NIVEAUX = {
  fr: ["En douceur", "Tonique", "Dynamique"],
  en: ["Gentle", "Steady", "Strong"],
  ru: ["Мягко", "Уверенно", "Энергично"],
  it: ["Dolce", "Tonico", "Dinamico"],
  es: ["Suave", "Tónico", "Dinámico"],
};

// Pictogrammes 64 × 64. Classes : « fig » = la silhouette, « decor » = chaise, mur, sol,
// « geste » = flèche du mouvement (couleur d'accent).
const sol = '<path class="decor" d="M6 58h52"/>';
const PICTOS = {
  unijambe: `${sol}<path class="decor" d="M48 24v34M48 40h10v18"/><circle class="fig" cx="28" cy="11" r="5"/><path class="fig" d="M28 17v18M28 35l-1 22M28 35l8 8-3 8M28 21l19 5M28 21l-9 9"/>`,
  "talon-pointe": `<path class="decor" stroke-dasharray="3 4" d="M6 58h52"/><circle class="fig" cx="32" cy="10" r="5"/><path class="fig" d="M32 16v18M32 34l-6 22M32 34l6 22M21 57h6M37 57h6M32 20l-14 2M32 20l14 2"/>`,
  "pas-de-cote": `${sol}<circle class="fig" cx="32" cy="10" r="5"/><path class="fig" d="M32 16v18M32 34l-10 22M32 34l10 22M32 20l-8 12M32 20l8 12"/><path class="geste" d="M16 46H6M10 42l-4 4 4 4M48 46h10M54 42l4 4-4 4"/>`,
  "lever-chaise": `${sol}<path class="decor" d="M12 24v34M12 42h14v16"/><circle class="fig" cx="33" cy="13" r="5"/><path class="fig" d="M30 19l-8 18M22 37l12 5M34 42l-1 15M29 23l13 5"/><path class="geste" d="M50 44V24M45 29l5-5 5 5"/>`,
  pointes: `${sol}<path class="decor" d="M40 24h18M56 24v34"/><circle class="fig" cx="28" cy="10" r="5"/><path class="fig" d="M28 16v18M28 34l-2 18 2 5M28 34l3 18 2 5M28 20l-8 10M28 20l12 4"/><path class="geste" d="M46 54V38M41 43l5-5 5 5"/>`,
  mur: `${sol}<path class="decor" d="M12 4v54"/><circle class="fig" cx="20" cy="13" r="5"/><path class="fig" d="M18 19v17M18 36l16 2M34 38v19M18 23l12 7"/><path class="geste" d="M48 24v20M43 29l5-5 5 5M43 39l5 5 5-5"/>`,
  "pompes-mur": `${sol}<path class="decor" d="M54 4v54"/><circle class="fig" cx="36" cy="14" r="5"/><path class="fig" d="M34 20l-7 18M27 38l-7 19M33 23l9 9 11-6"/><path class="geste" d="M40 46h10M46 42l4 4-4 4"/>`,
  "bras-bouteilles": `${sol}<circle class="fig" cx="32" cy="22" r="5"/><path class="fig" d="M32 28v14M32 42l-6 15M32 42l6 15M32 31l-12-15M32 31l12-15"/><rect class="geste" x="16" y="4" width="7" height="11" rx="2"/><rect class="geste" x="41" y="4" width="7" height="11" rx="2"/>`,
  omoplates: `${sol}<path class="decor" d="M18 40h28M20 40v18M44 40v18"/><circle class="fig" cx="32" cy="10" r="5"/><path class="fig" d="M32 16v22M32 38l-8 4v15M32 38l8 4v15M32 22l-12 2-2-12M32 22l12 2 2-12"/>`,
  epaules: `${sol}<circle class="fig" cx="32" cy="14" r="5"/><path class="fig" d="M32 20v20M32 40l-6 17M32 40l6 17M32 24l-8 14M32 24l8 14"/><path class="geste" d="M19 24a6 6 0 1 1 5 4M21 30l3-2-2-3M45 24a6 6 0 1 0-5 4M43 30l-3-2 2-3"/>`,
  mollets: `${sol}<path class="decor" d="M54 4v54"/><circle class="fig" cx="40" cy="13" r="5"/><path class="fig" d="M39 19l-5 17M34 36l8 10v11M34 36l-16 21M38 22l15 3"/>`,
  ischios: `${sol}<path class="decor" d="M12 22v36M12 40h18v18"/><circle class="fig" cx="29" cy="17" r="5"/><path class="fig" d="M26 22l-8 16M18 38l16 2 16 14 2-5M26 25l14 15"/>`,
  "marche-active": `${sol}<circle class="fig" cx="34" cy="10" r="5"/><path class="fig" d="M33 16l-3 18M30 34l-8 22M30 34l8 11 2 12M32 20l-8 11M32 20l10 6 2-6"/><path class="geste" d="M6 24h8M4 32h10M8 40h8"/>`,
  genoux: `${sol}<circle class="fig" cx="32" cy="10" r="5"/><path class="fig" d="M32 16v18M32 34l-1 23M32 34l10 2v12M32 20l-8 10M32 20l8 8"/><path class="geste" d="M53 46V32M48 37l5-5 5 5"/>`,
  "marche-step": `<path class="decor" d="M6 58h28V48h22v10h2"/><circle class="fig" cx="26" cy="10" r="5"/><path class="fig" d="M26 16v18M26 34l11 4 3 9M26 34l-4 23M26 20l-8 10M26 20l8 8"/><path class="geste" d="M50 40V22M45 27l5-5 5 5"/>`,
};

// d : { s: séries, r: répétitions, t: secondes, min: minutes, u: unité, cote: de chaque côté }
const L = (fr, en, ru, it, es) => ({ fr, en, ru, it, es });
export const EXERCICES = [
  { id: "unijambe", cat: "equilibre", doses: [{ s: 2, t: 10, cote: 1 }, { s: 3, t: 20, cote: 1 }, { s: 3, t: 30, cote: 1 }],
    nom: L("Tenir sur une jambe", "Stand on one leg", "Стоять на одной ноге", "Stare su una gamba", "Sostenerse sobre una pierna"),
    consigne: L("Une main sur le dossier d'une chaise, levez un pied et tenez. Changez de jambe.",
      "One hand on the back of a chair, lift one foot and hold. Switch legs.",
      "Держась рукой за спинку стула, поднимите одну ногу и удерживайте. Смените ногу.",
      "Una mano sullo schienale di una sedia, sollevi un piede e resti in equilibrio. Cambi gamba.",
      "Con una mano en el respaldo de una silla, levante un pie y aguante. Cambie de pierna.") },
  { id: "talon-pointe", cat: "equilibre", doses: [{ s: 2, r: 10, u: "pas" }, { s: 3, r: 15, u: "pas" }, { s: 3, r: 20, u: "pas" }],
    nom: L("Marcher talon-pointe", "Heel-to-toe walk", "Ходьба «пятка к носку»", "Camminare tacco-punta", "Caminar talón-punta"),
    consigne: L("Posez le talon juste devant les orteils de l'autre pied, comme sur un fil. Restez près d'un mur.",
      "Place your heel right in front of the other foot's toes, as on a tightrope. Stay close to a wall.",
      "Ставьте пятку прямо перед носком другой ноги, как по канату. Держитесь рядом со стеной.",
      "Metta il tallone proprio davanti alle dita dell'altro piede, come su un filo. Resti vicino a un muro.",
      "Ponga el talón justo delante de los dedos del otro pie, como en una cuerda floja. Quédese cerca de una pared.") },
  { id: "pas-de-cote", cat: "equilibre", doses: [{ s: 2, r: 3, u: "ar" }, { s: 2, r: 5, u: "ar" }, { s: 3, r: 6, u: "ar" }],
    nom: L("Pas chassés de côté", "Side steps", "Приставные шаги", "Passi laterali", "Pasos laterales"),
    consigne: L("Face au plan de travail, faites de petits pas sur le côté, aller et retour, le buste bien droit.",
      "Facing the kitchen counter, take small steps sideways, there and back, keeping your chest upright.",
      "Лицом к столешнице делайте небольшие шаги в сторону, туда и обратно, держа спину прямо.",
      "Davanti al piano della cucina, faccia piccoli passi di lato, andata e ritorno, con il busto dritto.",
      "Frente a la encimera, dé pequeños pasos de lado, ida y vuelta, con la espalda recta.") },
  { id: "lever-chaise", cat: "jambes", doses: [{ s: 2, r: 6 }, { s: 3, r: 8 }, { s: 3, r: 12 }],
    nom: L("Se lever de la chaise", "Sit to stand", "Вставать со стула", "Alzarsi dalla sedia", "Levantarse de la silla"),
    consigne: L("Au bord de la chaise, pieds à plat, levez-vous puis rasseyez-vous doucement. Bras croisés si c'est facile.",
      "On the edge of a chair, feet flat, stand up then sit back down slowly. Cross your arms if it feels easy.",
      "На краю стула, стопы на полу: встаньте и медленно сядьте. Если легко, скрестите руки.",
      "Sul bordo della sedia, piedi ben appoggiati, si alzi e si risieda piano. Braccia incrociate se è facile.",
      "En el borde de la silla, con los pies apoyados, levántese y vuelva a sentarse despacio. Brazos cruzados si es fácil.") },
  { id: "pointes", cat: "jambes", doses: [{ s: 2, r: 10 }, { s: 3, r: 12 }, { s: 3, r: 15 }],
    nom: L("Monter sur la pointe des pieds", "Heel raises", "Подъёмы на носки", "Salire sulle punte", "Ponerse de puntillas"),
    consigne: L("Mains sur le plan de travail, montez sur la pointe des pieds, tenez une seconde, redescendez lentement.",
      "Hands on the kitchen counter, rise onto your toes, hold for a second, lower slowly.",
      "Руки на столешнице: поднимитесь на носки, задержитесь на секунду и медленно опуститесь.",
      "Mani sul piano della cucina, salga sulle punte, resti un secondo e scenda piano.",
      "Con las manos en la encimera, póngase de puntillas, aguante un segundo y baje despacio.") },
  { id: "mur", cat: "jambes", doses: [{ s: 2, r: 6 }, { s: 3, r: 10 }, { s: 3, t: 30 }],
    nom: L("Glisser le long du mur", "Wall slide", "Скольжение по стене", "Scivolare lungo il muro", "Deslizarse por la pared"),
    consigne: L("Dos contre le mur, pieds un peu en avant, pliez les genoux comme pour vous asseoir, puis remontez.",
      "Back against the wall, feet slightly forward, bend your knees as if to sit, then come back up.",
      "Спиной к стене, стопы чуть впереди: согните колени, будто садитесь, затем поднимитесь.",
      "Schiena al muro, piedi un po' in avanti, pieghi le ginocchia come per sedersi, poi risalga.",
      "Con la espalda en la pared y los pies algo adelantados, doble las rodillas como para sentarse y vuelva a subir.") },
  { id: "pompes-mur", cat: "haut", doses: [{ s: 2, r: 8 }, { s: 3, r: 10 }, { s: 3, r: 15 }],
    nom: L("Pompes contre le mur", "Wall push-ups", "Отжимания от стены", "Piegamenti al muro", "Flexiones en la pared"),
    consigne: L("Mains au mur à hauteur d'épaules, approchez la poitrine en pliant les bras, puis repoussez.",
      "Hands on the wall at shoulder height, bring your chest closer by bending your arms, then push back.",
      "Руки на стене на уровне плеч: согните руки, приблизив грудь к стене, затем оттолкнитесь.",
      "Mani al muro all'altezza delle spalle, avvicini il petto piegando le braccia, poi si spinga indietro.",
      "Con las manos en la pared a la altura de los hombros, acerque el pecho doblando los brazos y empuje.") },
  { id: "bras-bouteilles", cat: "haut", doses: [{ s: 2, r: 8 }, { s: 3, r: 10 }, { s: 3, r: 12 }],
    nom: L("Lever les bras avec deux bouteilles", "Overhead press with bottles", "Подъём рук с бутылками", "Braccia in alto con due bottiglie", "Subir los brazos con dos botellas"),
    consigne: L("Une petite bouteille d'eau dans chaque main, levez les bras au-dessus de la tête, puis redescendez lentement.",
      "A small water bottle in each hand, raise your arms above your head, then lower them slowly.",
      "С небольшой бутылкой воды в каждой руке поднимите руки над головой и медленно опустите.",
      "Una piccola bottiglia d'acqua in ogni mano, alzi le braccia sopra la testa, poi le abbassi piano.",
      "Con una botellita de agua en cada mano, suba los brazos por encima de la cabeza y bájelos despacio.") },
  { id: "omoplates", cat: "haut", doses: [{ s: 2, r: 8 }, { s: 3, r: 10 }, { s: 3, r: 15 }],
    nom: L("Ouvrir la poitrine", "Open the chest", "Раскрыть грудь", "Aprire il petto", "Abrir el pecho"),
    consigne: L("Sur une chaise, dos droit, bras pliés en W : rapprochez les omoplates, tenez 3 secondes, relâchez.",
      "On a chair, back straight, arms bent in a W: squeeze your shoulder blades, hold 3 seconds, relax.",
      "На стуле, спина прямая, руки буквой W: сведите лопатки, задержитесь на 3 секунды, расслабьтесь.",
      "Sulla sedia, schiena dritta, braccia a W: avvicini le scapole, tenga 3 secondi, rilassi.",
      "En una silla, espalda recta, brazos en W: junte los omóplatos, aguante 3 segundos y relaje.") },
  { id: "epaules", cat: "souplesse", doses: [{ s: 1, r: 10 }, { s: 2, r: 10 }, { s: 2, r: 15 }],
    nom: L("Cercles des épaules", "Shoulder circles", "Круги плечами", "Cerchi con le spalle", "Círculos con los hombros"),
    consigne: L("Debout ou sur une chaise, faites de grands cercles lents avec les épaules, vers l'arrière puis vers l'avant.",
      "Standing or seated, make big slow circles with your shoulders, backwards then forwards.",
      "Стоя или сидя, делайте большие медленные круги плечами назад, затем вперёд.",
      "In piedi o sulla sedia, faccia grandi cerchi lenti con le spalle, all'indietro e poi in avanti.",
      "De pie o en una silla, haga círculos grandes y lentos con los hombros, hacia atrás y luego hacia delante.") },
  { id: "mollets", cat: "souplesse", doses: [{ s: 2, t: 20, cote: 1 }, { s: 2, t: 30, cote: 1 }, { s: 3, t: 30, cote: 1 }],
    nom: L("Étirer les mollets", "Calf stretch", "Растяжка икр", "Allungare i polpacci", "Estirar los gemelos"),
    consigne: L("Mains au mur, une jambe tendue en arrière, talon au sol. Penchez-vous doucement vers le mur et respirez.",
      "Hands on the wall, one leg straight behind you, heel down. Lean gently towards the wall and breathe.",
      "Руки на стене, одна нога выпрямлена сзади, пятка на полу. Мягко наклонитесь к стене и дышите.",
      "Mani al muro, una gamba tesa dietro, tallone a terra. Si inclini piano verso il muro e respiri.",
      "Manos en la pared, una pierna estirada atrás, talón en el suelo. Inclínese suavemente y respire.") },
  { id: "ischios", cat: "souplesse", doses: [{ s: 2, t: 20, cote: 1 }, { s: 2, t: 30, cote: 1 }, { s: 3, t: 30, cote: 1 }],
    nom: L("Étirer l'arrière des cuisses", "Hamstring stretch", "Растяжка задней поверхности бедра", "Allungare il retro delle cosce", "Estirar la parte trasera del muslo"),
    consigne: L("Au bord d'une chaise, une jambe tendue talon au sol, penchez le buste en avant, dos droit, sans forcer.",
      "On the edge of a chair, one leg straight with the heel down, lean forward with a straight back, gently.",
      "На краю стула, одна нога выпрямлена, пятка на полу. Наклонитесь вперёд с прямой спиной, без усилия.",
      "Sul bordo della sedia, una gamba tesa con il tallone a terra, si pieghi in avanti a schiena dritta, senza forzare.",
      "En el borde de una silla, una pierna estirada con el talón en el suelo, inclínese con la espalda recta, sin forzar.") },
  { id: "marche-active", cat: "marche", doses: [{ min: 10 }, { min: 20 }, { min: 30 }],
    nom: L("Marche d'un bon pas", "Brisk walk", "Бодрая прогулка", "Camminata a passo svelto", "Caminar a buen paso"),
    consigne: L("Dehors, marchez un peu plus vite que d'habitude en balançant les bras. Vous devez pouvoir parler.",
      "Outside, walk a little faster than usual, swinging your arms. You should still be able to talk.",
      "На улице идите чуть быстрее обычного, работая руками. Вы должны свободно разговаривать.",
      "All'aperto, cammini un po' più veloce del solito muovendo le braccia. Deve riuscire a parlare.",
      "Al aire libre, camine algo más rápido de lo habitual moviendo los brazos. Debe poder hablar.") },
  { id: "genoux", cat: "marche", doses: [{ s: 2, t: 30 }, { s: 3, t: 45 }, { s: 3, t: 60 }],
    nom: L("Monter les genoux", "Knee lifts", "Подъём коленей", "Alzare le ginocchia", "Subir las rodillas"),
    consigne: L("Sur place, près d'un appui, levez un genou puis l'autre, comme une marche lente et haute.",
      "On the spot, near something to hold, lift one knee then the other, like a slow high march.",
      "На месте, рядом с опорой, поднимайте колени по очереди, как при медленном высоком шаге.",
      "Sul posto, vicino a un appoggio, alzi un ginocchio e poi l'altro, come una marcia lenta e alta.",
      "En el sitio, cerca de un apoyo, suba una rodilla y luego la otra, como una marcha lenta y alta.") },
  { id: "marche-step", cat: "marche", doses: [{ s: 2, r: 6, cote: 1 }, { s: 3, r: 8, cote: 1 }, { s: 3, r: 12, cote: 1 }],
    nom: L("Monter une marche", "Step-ups", "Шаг на ступеньку", "Salire un gradino", "Subir un escalón"),
    consigne: L("Sur la première marche, la main sur la rampe : montez, redescendez, changez de pied de départ.",
      "On the bottom stair, holding the handrail: step up, step down, then switch the leading foot.",
      "На нижней ступеньке, держась за перила: поднимитесь, спуститесь, смените ногу.",
      "Sul primo gradino, con la mano sul corrimano: salga, scenda, cambi il piede di partenza.",
      "En el primer escalón, con la mano en la barandilla: suba, baje y cambie el pie de salida.") },
];

export const exo = (exoId) => EXERCICES.find((e) => e.id === exoId);

export function picto(exoId, taille = 64) {
  return `<svg class="picto cat-${exo(exoId)?.cat || ""}" width="${taille}" height="${taille}" viewBox="0 0 64 64" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${PICTOS[exoId] || ""}</svg>`;
}

// Mise en forme de la dose dans la langue du client : « 3 × 10 », « 2 × 20 s de chaque côté », « 20 min ».
const MOTS = {
  s: L("s", "s", "с", "s", "s"), min: L("min", "min", "мин", "min", "min"),
  pas: L("pas", "steps", "шагов", "passi", "pasos"),
  ar: L("allers-retours", "round trips", "раз туда и обратно", "andata e ritorno", "idas y vueltas"),
  cote: L("de chaque côté", "each side", "на каждую сторону", "per lato", "por lado"),
};
export function dose(d, lang = "fr") {
  if (!d) return "";
  if (d.min) return `${d.min} ${MOTS.min[lang]}`;
  const quantite = d.t ? `${d.t} ${MOTS.s[lang]}` : `${d.r}${d.u ? " " + MOTS[d.u][lang] : ""}`;
  return `${d.s} × ${quantite}${d.cote ? " " + MOTS.cote[lang] : ""}`;
}
