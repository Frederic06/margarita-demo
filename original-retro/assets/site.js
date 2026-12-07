/* Petit script facultatif : le site fonctionne sans lui.
   - bouton « Aa » : agrandit le texte, préférence mémorisée (localStorage, dans un try/catch) ;
   - bouton « Imprimer les tarifs » ;
   - menus déroulants : un seul ouvert à la fois, fermeture par Échap ou clic à côté. */
(function () {
  var racine = document.documentElement;
  var CLE = 'mb-texte';

  var aa = document.querySelector('[data-texte]');
  if (aa) {
    aa.hidden = false;
    aa.setAttribute('aria-pressed', racine.classList.contains('texte-grand') ? 'true' : 'false');
    aa.addEventListener('click', function () {
      var grand = racine.classList.toggle('texte-grand');
      aa.setAttribute('aria-pressed', grand ? 'true' : 'false');
      try { if (grand) localStorage.setItem(CLE, 'grand'); else localStorage.removeItem(CLE); } catch (e) {}
    });
  }

  var imp = document.querySelector('[data-imprimer]');
  if (imp) {
    imp.hidden = false;
    imp.addEventListener('click', function () { window.print(); });
  }

  var deroulants = Array.prototype.slice.call(document.querySelectorAll('details.deroulant'));
  deroulants.forEach(function (d) {
    d.addEventListener('toggle', function () {
      if (d.open) deroulants.forEach(function (autre) { if (autre !== d) autre.open = false; });
    });
  });
  document.addEventListener('click', function (e) {
    deroulants.forEach(function (d) { if (d.open && !d.contains(e.target)) d.open = false; });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    deroulants.forEach(function (d) {
      if (d.open) { d.open = false; d.querySelector('summary').focus(); }
    });
  });
})();
