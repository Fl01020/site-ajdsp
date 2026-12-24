// Reprend le choix fait sur la page précédente (devis.html?demande=rappel&travaux=Peinture) et ouvre les détails pour un devis.
(function () {
  var q = new URLSearchParams(location.search), plus = document.querySelector("details.plus"), travaux = document.getElementById("travaux");
  var choix = Array.prototype.slice.call(document.querySelectorAll("input[name=demande]"));
  choix.forEach(function (c) {
    if (c.dataset.cle === q.get("demande")) c.checked = true;
    c.addEventListener("change", function () { if (c.checked && c.dataset.cle === "devis") plus.open = true; });
  });
  var voulu = q.get("travaux");
  if (voulu && Array.prototype.some.call(travaux.options, function (o) { return o.value === voulu; })) travaux.value = voulu;
  // Un champ refusé par le navigateur doit être visible.
  plus.addEventListener("invalid", function () { plus.open = true; }, true);
})();
// Formulaire de devis : réduit les photos du téléphone avant l'envoi. Sans ce fichier, le formulaire marche quand même.
(function () {
  var champ = document.getElementById("photos");
  if (!champ || !window.DataTransfer || !window.createImageBitmap) return;
  var form = champ.form, aide = document.getElementById("photos-aide"), bouton = form.querySelector("button[type=submit]");
  var texte = aide.textContent, bloque = bouton.disabled;
  function reduire(f) {
    return createImageBitmap(f, { imageOrientation: "from-image" }).then(function (img) {
      var k = Math.min(1, 1600 / Math.max(img.width, img.height)), c = document.createElement("canvas");
      c.width = Math.round(img.width * k);
      c.height = Math.round(img.height * k);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      return new Promise(function (ok) {
        c.toBlob(function (b) { ok(b ? new File([b], "photo.jpg", { type: "image/jpeg" }) : f); }, "image/jpeg", 0.8);
      });
    }).catch(function () { return f; });
  }
  champ.addEventListener("change", function () {
    var choix = Array.prototype.slice.call(champ.files);
    if (!choix.length) { aide.textContent = texte; return; }
    bouton.disabled = true;
    aide.textContent = "Préparation des photos…";
    Promise.all(choix.slice(0, 3).map(reduire)).then(function (pretes) {
      var d = new DataTransfer();
      pretes.forEach(function (f) { d.items.add(f); });
      champ.files = d.files;
      aide.textContent = pretes.length + (pretes.length > 1 ? " photos prêtes." : " photo prête.") + (choix.length > 3 ? " Seules les 3 premières sont gardées." : "");
    }).catch(function () { aide.textContent = texte; }).then(function () { bouton.disabled = bloque; });
  });
})();
