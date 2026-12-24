// Réglages lus par le formulaire de devis (envoi-devis.php). Le base64 empêche un texte saisi dans le CMS de devenir du code.
const fs = require("node:fs");
module.exports = () => {
  const r = JSON.parse(fs.readFileSync("src/_data/reglages.json", "utf8"));
  const hote = String(r.adresse_site || "").replace(/^https:\/\//, "").replace(/\/.*$/, "");
  const domaine = hote.replace(/^www\./, "");
  const c = {
    destinataire: r.email_devis || "",
    expediteur: r.email_expediteur || (domaine ? `site@${domaine}` : ""),
    telephone: r.telephone || "",
    nom: `${r.nom_court} ${r.nom_complement}`.trim(),
    hote,
  };
  return Buffer.from(JSON.stringify(c)).toString("base64");
};
