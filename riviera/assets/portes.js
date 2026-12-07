/* Riviera « Deux portes » : petit script facultatif, le site fonctionne sans lui.
   Porte famille : compose le message WhatsApp (père / mère / parents + commune).
   Rien n'est envoyé ni enregistré : on modifie seulement le lien wa.me. */
(function () {
  var bloc = document.querySelector('[data-composeur]');
  var lien = document.querySelector('[data-wa]');
  if (!bloc || !lien) return;
  var modeles;
  try { modeles = JSON.parse(bloc.getAttribute('data-modeles')); } catch (e) { return; }
  bloc.hidden = false;
  var apercu = bloc.querySelector('[data-apercu]');
  var select = bloc.querySelector('select');
  var base = lien.href.split('?')[0];
  function maj() {
    var coche = bloc.querySelector('input[name="qui"]:checked');
    var modele = modeles[coche ? coche.value : 'defaut'] || modeles.defaut;
    var ville = select.value && select.value !== '__autre' ? select.value : '';
    var texte = ville ? modele.replace('{ville}', ville) : modele.replace('{ville}.', '').replace('{ville}', '');
    apercu.textContent = texte;
    lien.href = base + '?text=' + encodeURIComponent(texte);
  }
  bloc.addEventListener('change', maj);
  maj();
})();
