// La page Réalisations n'apparaît qu'à partir de 3 vrais chantiers : les photos d'illustration ne sont jamais présentées comme des réalisations.
const fs = require("node:fs");
module.exports = () => {
  const photos = (JSON.parse(fs.readFileSync("src/_data/realisations.json", "utf8")).photos || []).filter((p) => p.image && !p.illustration);
  const chantiers = fs.readdirSync("src/chantiers").filter((f) => f.endsWith(".md")).length;
  return { photos, visible: photos.length + chantiers >= 3 };
};
