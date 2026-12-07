/* Sélecteur de variantes, ajouté seulement dans la démo (DEMO=1 sh construire.sh).
   Une barre fine en haut de l'écran : variante précédente / suivante, liste de toutes les variantes. */
(function () {
  var BASE = "/margarita-demo";
  var V = [
    ["original", "Original", "Le site actuel"],
    ["repere", "1 · Parcours guidé", "3 questions, puis une proposition sur mesure"],
    ["magazine", "2 · Le récit", "Tout le site en une seule histoire à lire"],
    ["riviera", "3 · Deux portes", "Une entrée pour soi, une pour son parent"],
    ["retro", "4 · La conversation", "On discute avec Margarita"],
    ["energie", "5 · Votre programme", "On compose son programme et son prix"]
  ];
  var chemin = location.pathname.slice(BASE.length).split("/")[1] || "";
  var i = 0;
  for (var k = 0; k < V.length; k++) if (V[k][0] === chemin) i = k;
  var url = function (n) { return BASE + "/" + V[n][0] + "/"; };
  var prec = (i + V.length - 1) % V.length, suiv = (i + 1) % V.length;

  var css = document.createElement("style");
  css.textContent =
    "#mv-barre{position:fixed;top:0;left:50%;transform:translateX(-50%);z-index:2147483647;display:flex;align-items:stretch;" +
    "font:600 16px/1.2 system-ui,-apple-system,sans-serif;background:#111;color:#fff;border-radius:0 0 14px 14px;" +
    "box-shadow:0 4px 18px rgba(0,0,0,.35);max-width:calc(100vw - 16px)}" +
    "#mv-barre a,#mv-barre button{all:unset;cursor:pointer;display:flex;align-items:center;justify-content:center;min-height:44px;padding:0 14px;color:#fff;box-sizing:border-box}" +
    "#mv-barre a:hover,#mv-barre button:hover{background:#333}" +
    "#mv-barre :focus-visible{outline:3px solid #ffd54a;outline-offset:-3px}" +
    "#mv-barre #mv-nom{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;gap:6px;padding:0 8px}" +
    "#mv-nom small{font-weight:400;opacity:.75;font-size:13px}" +
    "@media (max-width:420px){#mv-nom small{display:none}#mv-barre a{padding:0 12px}}" +
    "#mv-liste{position:fixed;top:48px;left:50%;transform:translateX(-50%);z-index:2147483647;background:#111;color:#fff;" +
    "border-radius:14px;padding:6px;width:min(420px,calc(100vw - 16px));box-shadow:0 8px 30px rgba(0,0,0,.4);font:16px/1.3 system-ui,sans-serif}" +
    "#mv-liste a{display:block;padding:12px 14px;border-radius:10px;color:#fff;text-decoration:none}" +
    "#mv-liste a:hover,#mv-liste a:focus-visible{background:#333;outline:none}" +
    "#mv-liste a[aria-current]{background:#ffd54a;color:#111}" +
    "#mv-liste span{display:block;font-size:14px;opacity:.75}" +
    "#mv-liste .mv-sep{border-top:1px solid #444;margin:6px 4px}" +
    "@media print{#mv-barre,#mv-liste{display:none!important}}";
  document.head.appendChild(css);

  var barre = document.createElement("nav");
  barre.id = "mv-barre";
  barre.setAttribute("aria-label", "Changer de variante du site");
  barre.innerHTML =
    '<a href="' + url(prec) + '" title="Variante précédente : ' + V[prec][1] + '" aria-label="Variante précédente">‹</a>' +
    '<button type="button" id="mv-nom" aria-expanded="false" aria-controls="mv-liste">' + V[i][1] + ' <small>▾ changer</small></button>' +
    '<a href="' + url(suiv) + '" title="Variante suivante : ' + V[suiv][1] + '" aria-label="Variante suivante">›</a>';

  var liste = document.createElement("div");
  liste.id = "mv-liste";
  liste.hidden = true;
  var h = "";
  for (var n = 0; n < V.length; n++)
    h += '<a href="' + url(n) + '"' + (n === i ? ' aria-current="true"' : "") + ">" + V[n][1] + "<span>" + V[n][2] + "</span></a>";
  h += '<div class="mv-sep"></div><a href="' + BASE + '/">Accueil de la démo<span>Toutes les variantes et l\'appli</span></a>';
  liste.innerHTML = h;

  document.body.appendChild(barre);
  document.body.appendChild(liste);
  var bouton = barre.querySelector("#mv-nom");
  bouton.addEventListener("click", function () {
    liste.hidden = !liste.hidden;
    bouton.setAttribute("aria-expanded", String(!liste.hidden));
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !liste.hidden) { liste.hidden = true; bouton.setAttribute("aria-expanded", "false"); bouton.focus(); }
  });
  document.addEventListener("click", function (e) {
    if (!liste.hidden && !liste.contains(e.target) && !barre.contains(e.target)) { liste.hidden = true; bouton.setAttribute("aria-expanded", "false"); }
  });
})();
