/* « Composez votre programme » : met à jour en direct le programme, les coûts et le SMS pré-rempli.
   Toutes les données (prix, taux, textes) viennent du JSON #donnees-programme écrit par construire.py
   à partir de donnees/tarifs.json : aucun prix n'est écrit ici. Rien n'est envoyé ni enregistré :
   la configuration est seulement reprise dans l'adresse de la page (#…) pour pouvoir la partager. */
(function () {
  var src = document.getElementById('donnees-programme');
  var zone = document.querySelector('[data-choix]');
  if (!src || !zone) return;
  var D = JSON.parse(src.textContent);
  var K = D.k;
  var $ = function (s) { return document.querySelector(s); };

  function f(modele, v) {
    return modele.replace(/\{(\w+)\}/g, function (m, c) { return v[c] !== undefined ? v[c] : m; });
  }
  function eur(v, exact) {
    var n = exact ? v : Math.round(v);
    var s = String(n);
    if (D.lang !== 'en') s = s.replace('.', ',');
    return D.lang === 'en' ? '€' + s : s + ' €';
  }
  function lire() {
    var c = {};
    ['pour', 'objectif', 'frequence', 'format', 'duree'].forEach(function (n) {
      var r = zone.querySelector('input[name="' + n + '"]:checked');
      c[n] = r ? r.value : null;
    });
    c.frequence = +c.frequence; c.duree = +c.duree;
    return c;
  }
  function calcul(c) {
    var n = c.frequence * c.duree, pers = c.format === 'duo' ? 2 : 1, P = D.prix;
    var lignes = [['ligne_bilan', pers, P.bilan * pers]];
    if (c.format === 'duo') lignes.push(['ligne_duo', n, P.duo * n]);
    else {
      var nc = Math.floor(n / 10), reste = n % 10;
      if (nc) lignes.push(['ligne_carnet', nc, P.carnet * nc]);
      if (reste) lignes.push(['ligne_seance', reste, P.seance * reste]);
    }
    var total = lignes.reduce(function (a, l) { return a + l[2]; }, 0);
    var mois = (total - P.bilan * pers) / (c.duree / 4);
    return { n: n, pers: pers, lignes: lignes, total: total, reel: total * (1 - D.taux),
             mois: mois, moisReel: mois * (1 - D.taux) };
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (x) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[x]; }); }

  var ICO_TEST = (document.querySelector('.frise-legende .badge-test') || {}).innerHTML || '';
  var ICO_CHECK = (document.querySelector('.phase-tests .ico') || {}).outerHTML || '';

  function frise(c) {
    var obj = D.objectifs[c.objectif], h = '';
    for (var s = 1; s <= 12; s++) {
      var hors = s > c.duree, ph = Math.floor((s - 1) / 4), test = D.tests[String(s)];
      var pts = ''; for (var i = 0; i < c.frequence; i++) pts += '<i class="pt"></i>';
      var sr = f(K.semaine, { n: s }) + ' : ' + obj.phases[ph].nom + (test ? ', ' + K[test] : '') + (hors ? ' (' + K.frise_legende_hors + ')' : '');
      h += '<li class="sem p' + ph + (hors ? ' hors' : '') + (test ? ' a-test' : '') + '"><span class="visually-hidden">' + esc(sr) + '</span>' +
        '<span aria-hidden="true" class="sem-num">' + f(K.semaine_court, { n: s }) + '</span>' +
        '<span aria-hidden="true" class="sem-pts">' + pts + '</span>' + (test ? '<span class="badge-test" aria-hidden="true">' + ICO_TEST + '</span>' : '') + '</li>';
    }
    return h;
  }
  function phases(c) {
    var obj = D.objectifs[c.objectif], h = '';
    obj.phases.forEach(function (ph, i) {
      var a = i * 4 + 1, b = i * 4 + 4, hors = a > c.duree, tests = '';
      Object.keys(D.tests).forEach(function (s) {
        if (+s >= a && +s <= b) tests += '<li>' + ICO_CHECK + '<span><b>' + f(K.semaine, { n: s }) + '</b> · ' + K[D.tests[s]] + '</span></li>';
      });
      h += '<li class="phase p' + i + (hors ? ' hors' : '') + '"><div class="phase-tete"><span class="phase-sem">' + f(K.semaines_ab, { a: a, b: b }) +
        '</span><span class="phase-nb">' + (hors ? K.frise_legende_hors : f(K.seances, { n: 4 * c.frequence })) + '</span></div>' +
        '<h3>' + ph.nom + '</h3><p>' + ph.p + '</p>' + (tests ? '<ul class="phase-tests">' + tests + '</ul>' : '') + '</li>';
    });
    return h;
  }
  function texteSms(c, r) {
    return f(K.sms, {
      objectif: D.objectifs[c.objectif].nom, frequence: K['par_semaine_' + c.frequence], format: K[c.format].toLowerCase(),
      duree: f(K.semaines, { n: c.duree }), n: r.n, total: eur(r.total), reel: eur(r.reel),
      pourqui: c.pour === 'parent' ? K.sms_parent : K.sms_moi
    });
  }

  var dernierMoisReel = 0;
  function maj(majAdresse) {
    var c = lire(), r = calcul(c);
    $('[data-resume]').textContent = D.objectifs[c.objectif].nom + ' · ' + K['court_' + c.frequence] + ' · ' + K[c.format] + ' · ' + f(K.semaines, { n: c.duree });
    $('[data-nb]').textContent = f(K.seances, { n: r.n });
    $('[data-total]').textContent = eur(r.total);
    $('[data-total2]').textContent = eur(r.total, true);
    $('[data-mois]').textContent = eur(r.mois);
    $('[data-reel]').textContent = eur(r.reel);
    $('[data-mini-reel]').textContent = eur(r.reel);
    $('[data-reel-mois]').textContent = f(K.soit_par_mois, { m: eur(r.moisReel) });
    $('[data-pers]').textContent = r.pers === 2 ? f(K.par_personne, { p: eur(r.reel / 2) }) : '';
    $('[data-lignes]').innerHTML = r.lignes.map(function (l) {
      return '<tr><th scope="row">' + f(K[l[0]], { n: l[1] }) + '</th><td>' + eur(l[2], true) + '</td></tr>';
    }).join('');
    $('[data-frise]').innerHTML = frise(c);
    $('[data-phases]').innerHTML = phases(c);
    var s = texteSms(c, r);
    $('[data-sms]').href = 'sms:' + D.tel + '?&body=' + encodeURIComponent(s);
    $('[data-wa]').href = 'https://wa.me/' + D.wa + '?text=' + encodeURIComponent(s);
    $('[data-parent-note]').hidden = c.pour !== 'parent';
    dernierMoisReel = r.moisReel;
    salle();
    if (majAdresse && history.replaceState) {
      history.replaceState(null, '', '#' + [c.objectif, c.frequence, c.format, c.duree, c.pour].join('-'));
    }
  }

  // Comparaison avec l'abonnement de salle saisi par la personne (aucun chiffre de référence inventé).
  var champ = $('[data-salle]'), sortie = $('[data-salle-resultat]');
  function salle() {
    var v = parseFloat(String(champ.value).replace(',', '.'));
    if (!(v > 0)) { sortie.textContent = ''; return; }
    var e = Math.round(dernierMoisReel) - Math.round(v);
    var ecart = e === 0 ? K.salle_ecart_egal : f(e > 0 ? K.salle_ecart_plus : K.salle_ecart_moins, { e: eur(Math.abs(e)) });
    sortie.textContent = f(K.salle_resultat, { s: eur(v), m: eur(dernierMoisReel) }) + ' ' + ecart;
  }
  champ.addEventListener('input', salle);

  // Reprise d'une configuration partagée : #equilibre-1-seul-12-moi
  var h = location.hash.slice(1).split('-');
  if (h.length === 5) {
    ['objectif', 'frequence', 'format', 'duree', 'pour'].forEach(function (n, i) {
      var r = zone.querySelector('input[name="' + n + '"][value="' + h[i] + '"]');
      if (r) r.checked = true;
    });
  }
  zone.addEventListener('change', function () { maj(true); });
  maj(false);

  // Téléphone : petite barre « prix + Voir » quand le résultat n'est pas à l'écran.
  var mini = $('[data-mini]'), res = $('[data-resultat]');
  if (mini && 'IntersectionObserver' in window && window.matchMedia('(max-width: 899px)').matches) {
    var vu = true, auDessus = true;
    new IntersectionObserver(function (e) {
      vu = e[0].isIntersecting;
      auDessus = e[0].boundingClientRect.top > 0;
      mini.hidden = vu || !auDessus;
    }).observe(res);
    mini.querySelector('a').addEventListener('click', function (e) {
      e.preventDefault();
      var calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      res.scrollIntoView({ behavior: calme ? 'auto' : 'smooth', block: 'start' });
    });
  }
})();
