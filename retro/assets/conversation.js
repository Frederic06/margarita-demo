/* « La conversation » : joue l'arbre de dialogue de la page comme une discussion avec Margarita.
   - Les nœuds sont lus dans la page elle-même ([data-noeud]) : sans JavaScript, ils restent une FAQ dépliable.
   - Réponses toutes prêtes uniquement (boutons), pas de saisie libre, rien n'est envoyé nulle part.
   - Le SMS et le WhatsApp sont pré-remplis selon ce qui a été abordé.
   - Le fil est gardé le temps de l'onglet (sessionStorage) pour survivre à un rechargement ; rien d'autre n'est stocké.
   - Bouton « Aa » (texte agrandi, mémorisé) et bouton « Imprimer » repris du site original. */
(function () {
  'use strict';
  var racine = document.documentElement;

  // Texte agrandi
  var aa = document.querySelector('[data-texte]');
  if (aa) {
    aa.hidden = false;
    aa.setAttribute('aria-pressed', racine.classList.contains('texte-grand') ? 'true' : 'false');
    aa.addEventListener('click', function () {
      var grand = racine.classList.toggle('texte-grand');
      aa.setAttribute('aria-pressed', grand ? 'true' : 'false');
      try { if (grand) localStorage.setItem('mb-texte', 'grand'); else localStorage.removeItem('mb-texte'); } catch (e) {}
    });
  }
  var imp = document.querySelector('[data-imprimer]');
  if (imp) { imp.hidden = false; imp.addEventListener('click', function () { window.print(); }); }

  var conv = document.querySelector('[data-conversation]');
  var donnees = document.getElementById('textes-conv');
  if (!conv || !donnees) return;
  var T = JSON.parse(donnees.textContent);

  // Lecture de l'arbre de dialogue dans la page
  var N = {};
  function liste(s) { return s ? s.split(' ') : []; }
  Array.prototype.forEach.call(document.querySelectorAll('[data-noeud]'), function (el) {
    var bl = el.querySelector('.bulles');
    N[el.getAttribute('data-noeud')] = {
      q: el.getAttribute('data-q') || '',
      choix: liste(el.getAttribute('data-choix')),
      choix2: liste(el.getAttribute('data-choix2')),
      profil: el.getAttribute('data-profil') || '',
      sujet: el.getAttribute('data-sujet') || '',
      bulles: bl ? Array.prototype.map.call(bl.children, function (b) { return b.outerHTML; }) : []
    };
  });
  if (!N.accueil) return;

  var fil = conv.querySelector('.fil');
  var zone = conv.querySelector('.choix-zone');
  conv.querySelector('.sans-js').hidden = true;
  conv.querySelector('.fil-js').hidden = false;
  var btnRecommencer = document.querySelector('[data-recommencer]');
  var blocHisto = document.querySelector('[data-historique-bloc]');
  var histo = document.querySelector('[data-historique]');
  if (blocHisto) blocHisto.hidden = false;

  var reduit = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var CLE = 'mb-conversation-' + T.lang;
  var chemin = [];
  var presse = false;   // un clic dans le fil affiche tout de suite les bulles restantes
  var compteur = 0;

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function sauver() { try { sessionStorage.setItem(CLE, JSON.stringify(chemin)); } catch (e) {} }

  // ----- Message pré-rempli selon la conversation -----
  function enumerer(a) {
    if (a.length < 2) return a.join('');
    return a.slice(0, -1).join(', ') + ' ' + T.msg_et + ' ' + a[a.length - 1];
  }
  function message() {
    var profils = [], sujets = [];
    chemin.forEach(function (id) {
      var n = N[id];
      if (!n) return;
      if (n.profil && profils.indexOf(n.profil) < 0) profils.push(n.profil);
      if (n.sujet && sujets.indexOf(n.sujet) < 0) sujets.push(n.sujet);
    });
    var m = T.msg_debut;
    if (profils.length) m += ' ' + profils.join(' ');
    if (sujets.length) m += ' ' + T.msg_sujets + ' ' + enumerer(sujets.slice(-3)) + '.';
    return m + ' ' + T.msg_fin;
  }
  function majMessages() {
    var m = message(), enc = encodeURIComponent(m);
    Array.prototype.forEach.call(document.querySelectorAll('[data-sms]'), function (a) { a.href = 'sms:' + T.tel + '?&body=' + enc; });
    Array.prototype.forEach.call(document.querySelectorAll('[data-wa]'), function (a) { a.href = 'https://wa.me/' + T.wa + '?text=' + enc; });
    Array.prototype.forEach.call(document.querySelectorAll('[data-message]'), function (q) { q.textContent = m; });
  }

  // ----- Historique (colonne de gauche) -----
  function majHistorique() {
    if (btnRecommencer) btnRecommencer.hidden = chemin.length === 0;
    if (!histo) return;
    if (!chemin.length) { histo.innerHTML = '<li class="vide">' + esc(T.rien_encore) + '</li>'; return; }
    histo.innerHTML = chemin.map(function (id, i) {
      return '<li><a href="#m-' + (i + 1) + '">' + T.ico_check + '<span>' + esc(N[id].q) + '</span></a></li>';
    }).join('');
  }

  // ----- Affichage -----
  function delai(html) {
    var long = html.replace(/<[^>]+>/g, '').length;
    return 380 + Math.min(long * 4, 520);
  }
  function groupeElle() {
    var li = document.createElement('li');
    li.className = 'groupe elle';
    li.innerHTML = '<span class="avatar" aria-hidden="true">MB</span><span class="visually-hidden">' + esc(T.margarita) + ' :</span><div class="bulles"></div>';
    fil.appendChild(li);
    return li.querySelector('.bulles');
  }
  function jouer(id, instant, fin) {
    var n = N[id], cont = groupeElle(), i = 0;
    function suivante() {
      if (i >= n.bulles.length) { majMessages(); fin(); return; }
      var h = n.bulles[i++];
      if (instant || reduit || presse) { cont.insertAdjacentHTML('beforeend', h); suivante(); return; }
      var ecrit = document.createElement('div');
      ecrit.className = 'bulle ecrit';
      ecrit.setAttribute('aria-hidden', 'true');
      ecrit.innerHTML = '<i></i><i></i><i></i>';
      cont.appendChild(ecrit);
      var attente = delai(h), debut = Date.now();
      (function attendre() {
        if (presse || Date.now() - debut >= attente) {
          cont.removeChild(ecrit);
          cont.insertAdjacentHTML('beforeend', h);
          suivante();
        } else { setTimeout(attendre, 60); }
      })();
    }
    suivante();
  }

  function bouton(id, cls) {
    var n = N[id];
    if (!n) return '';
    var vu = chemin.indexOf(id) >= 0 && id !== 'autre' && id !== 'appel';
    var icone = id === 'appel' ? T.ico_tel : (vu ? T.ico_check : T.ico_fleche);
    return '<button type="button" class="' + cls + (vu ? ' vu' : '') + (id === 'appel' ? ' appel' : '') + '" data-va="' + id + '">' +
      (id === 'appel' ? icone : '') + '<span>' + esc(n.q) + (vu ? '<span class="visually-hidden"> (' + esc(T.deja_vu) + ')</span>' : '') + '</span>' +
      (id === 'appel' ? '' : icone) + '</button>';
  }
  function afficherChoix(id) {
    var n = N[id];
    var grands = n.choix.slice(), petits = n.choix2.slice();
    var h = '<p class="aide-choix">' + esc(T.aide_choix) + '</p>';
    if (grands.length) h += '<div class="choix-grands">' + grands.map(function (c) { return bouton(c, 'choix'); }).join('') + '</div>';
    if (id !== 'appel') h += '<div class="choix-appel">' + bouton('appel', 'choix') + '</div>';
    if (petits.length) h += '<div class="choix-petits">' + petits.map(function (c) { return bouton(c, 'petit'); }).join('') + '</div>';
    if (id === 'appel') h += '<div class="choix-petits"><button type="button" class="petit" data-va="__recommencer">' + T.ico_recommencer + '<span>' + esc(T.recommencer) + '</span></button></div>';
    zone.innerHTML = h;
  }

  function choisir(id, instant) {
    var n = N[id];
    if (!n) return;
    chemin.push(id);
    sauver();
    majHistorique();
    zone.innerHTML = '';
    presse = false;
    compteur = chemin.length;
    var moi = document.createElement('li');
    moi.className = 'groupe moi';
    moi.id = 'm-' + compteur;
    moi.tabIndex = -1;
    moi.innerHTML = '<span class="visually-hidden">' + esc(T.vous) + ' :</span><div class="bulles"><div class="bulle">' + esc(n.q) + '</div></div>';
    fil.appendChild(moi);
    if (!instant) {
      moi.scrollIntoView({ block: 'start' });
      try { moi.focus({ preventScroll: true }); } catch (e) { moi.focus(); }
    }
    jouer(id, instant, function () { afficherChoix(id); });
  }

  function demarrer() {
    fil.innerHTML = '';
    chemin = [];
    jouer('accueil', true, function () { afficherChoix('accueil'); });
    majHistorique();
  }

  zone.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-va]');
    if (!b) return;
    var id = b.getAttribute('data-va');
    if (id === '__recommencer') { recommencer(); return; }
    choisir(id, false);
  });
  fil.addEventListener('click', function () { presse = true; });

  function recommencer() {
    try { sessionStorage.removeItem(CLE); } catch (e) {}
    demarrer();
    window.scrollTo(0, 0);
    var premier = zone.querySelector('button');
    if (premier) premier.focus({ preventScroll: true });
  }
  if (btnRecommencer) btnRecommencer.addEventListener('click', recommencer);

  // Démarrage : lien direct (#n-prix, depuis « Tout lire »), sinon reprise de l'onglet, sinon accueil.
  demarrer();
  var cible = (location.hash.match(/^#n-(\w+)$/) || [])[1];
  var repris = [];
  try { repris = JSON.parse(sessionStorage.getItem(CLE) || '[]'); } catch (e) {}
  if (cible && N[cible] && cible !== 'accueil') {
    choisir(cible, true);
    if (history.replaceState) history.replaceState(null, '', location.pathname);
    var dernier = document.getElementById('m-' + chemin.length);
    if (dernier) dernier.scrollIntoView({ block: 'start' });
  } else if (repris.length) {
    repris.forEach(function (id) { if (N[id]) choisir(id, true); });
    var der = document.getElementById('m-' + chemin.length);
    if (der) der.scrollIntoView({ block: 'start' });
  }
  majMessages();

  // Impression : la conversation telle qu'elle est (les boutons de choix sont masqués par la feuille de style).
})();
