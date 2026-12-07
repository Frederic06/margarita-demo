// Réglages de la coach. À compléter quand la ligne pro et le domaine existeront.
export const COACH = {
  nom: "Margarita Blanc",
  prenom: "Margarita",
  metier: { fr: "coach sport-santé", en: "fitness coach", ru: "фитнес-тренер", it: "coach sportiva", es: "entrenadora deportiva" },
  telephone: "06 00 00 00 00",
  telephoneIntl: "+33600000000",
  whatsapp: "33600000000", // numéro international sans « + » ni espaces, pour wa.me
  site: "https://margarita-coach.fr",
  ficheGoogle: "https://g.page/r/A-COMPLETER/review", // lien « laisser un avis », après création de la fiche
  seancesAvantAvis: 5, // on propose de demander un avis Google après ce nombre de séances
  joursAvantRetest: 80, // on propose de refaire les 3 tests après ce délai
  tarifs: { individuelle: 50, duo: 60 }, // en euros par séance, pour le chiffre d'affaires estimé
};
