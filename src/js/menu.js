// Menu du téléphone : se ferme avec Échap ou en touchant à côté. Sans ce fichier, le menu marche quand même.
(function () {
  var menu = document.querySelector("details.menu");
  if (!menu) return;
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && menu.open) {
      menu.open = false;
      menu.querySelector("summary").focus();
    }
  });
  document.addEventListener("click", function (e) {
    if (menu.open && !menu.contains(e.target)) menu.open = false;
  });
})();
