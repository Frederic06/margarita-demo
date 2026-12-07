/* Déclinaison « Magazine · le récit ». Facultatif : sans lui, le sommaire reste une liste de liens
   et la barre de chapitres du téléphone s'ouvre quand même (élément <details>).
   - bouton « Aa » (texte agrandi, mémorisé) ;
   - barre de progression de lecture ;
   - chapitre courant surligné dans le sommaire (ordinateur) et affiché dans la barre (téléphone) ;
   - la liste des chapitres du téléphone se referme après un choix, ou avec Échap. */
(function () {
  var racine = document.documentElement;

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

  var chapitres = Array.prototype.slice.call(document.querySelectorAll('.chapitre'));
  if (!chapitres.length) return;

  var barres = Array.prototype.slice.call(document.querySelectorAll('.progres'));
  barres.forEach(function (b) { b.hidden = false; });
  var liens = Array.prototype.slice.call(document.querySelectorAll('[data-cible]'));
  var numMobile = document.querySelector('[data-courant-num]');
  var titreMobile = document.querySelector('[data-courant-titre]');
  var titreDepart = titreMobile ? titreMobile.textContent : '';
  var numDepart = numMobile ? numMobile.textContent : '';
  var details = document.querySelector('.chapitres-mobile');
  var courant = null;

  function maj() {
    var h = document.documentElement.scrollHeight - window.innerHeight;
    var pct = h > 0 ? Math.min(100, Math.max(0, Math.round(window.scrollY / h * 100))) : 0;
    barres.forEach(function (b) {
      b.firstElementChild.style.transform = 'scaleX(' + pct / 100 + ')';
      if (b.getAttribute('role')) b.setAttribute('aria-valuenow', pct);
    });
    // Chapitre courant : le dernier dont le haut a dépassé le tiers de l'écran.
    var ligne = window.innerHeight * 0.35, actif = null;
    chapitres.forEach(function (c) { if (c.getBoundingClientRect().top <= ligne) actif = c; });
    if (actif === courant) return;
    courant = actif;
    liens.forEach(function (a) {
      var oui = actif && a.getAttribute('data-cible') === actif.id;
      if (oui) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
    if (numMobile && titreMobile) {
      if (actif) {
        var n = actif.getAttribute('data-chapitre');
        numMobile.textContent = numMobile.getAttribute('data-prefixe') + ' ' + n + ' / ' + chapitres.length;
        var t = actif.querySelector('h2');
        titreMobile.textContent = t ? t.textContent : '';
      } else {
        numMobile.textContent = numDepart;
        titreMobile.textContent = titreDepart;
      }
    }
  }

  var attente = false;
  window.addEventListener('scroll', function () {
    if (attente) return;
    attente = true;
    window.requestAnimationFrame(function () { attente = false; maj(); });
  }, { passive: true });
  window.addEventListener('resize', maj);
  maj();

  if (details) {
    details.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('a') : null;
      if (a) details.open = false;
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && details.open) { details.open = false; details.querySelector('summary').focus(); }
    });
    document.addEventListener('click', function (e) {
      if (details.open && !details.contains(e.target)) details.open = false;
    });
  }

  // Après un saut vers un chapitre, on place le focus sur son titre (lecteurs d'écran, clavier).
  liens.forEach(function (a) {
    a.addEventListener('click', function () {
      var cible = document.getElementById(a.getAttribute('data-cible'));
      var h = cible && cible.querySelector('h2');
      if (h) { h.setAttribute('tabindex', '-1'); setTimeout(function () { h.focus({ preventScroll: true }); }, 0); }
    });
  });
})();
