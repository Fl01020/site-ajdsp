// Contrôle le site généré avant l'envoi. Usage : node outils/verifier.js test|definitif
const fs = require("node:fs");
const path = require("node:path");
const mode = process.argv[2];
if (!["test", "definitif"].includes(mode)) { console.error("Mode attendu : test ou definitif"); process.exit(2); }
const S = "_site";
const r = JSON.parse(fs.readFileSync("src/_data/reglages.json", "utf8"));
const pages = fs.readdirSync(S).filter((f) => f.endsWith(".html"));
const erreurs = [];
if (pages.length < 5) { console.error(`Seulement ${pages.length} page(s) dans _site : la génération a échoué.`); process.exit(1); }
const dit = (ok, m) => { if (!ok) erreurs.push(m); };
const html = Object.fromEntries(pages.map((p) => [p, fs.readFileSync(path.join(S, p), "utf8")]));
for (const p of pages) {
  const h = html[p];
  const noindex = /name="robots" content="noindex/.test(h);
  if (!["404.html", "merci.html"].includes(p)) dit(mode === "test" ? noindex : !noindex, `${p} : noindex ${noindex ? "présent" : "absent"} en mode ${mode}`);
  dit((h.match(/<h1[ >]/g) || []).length === 1, `${p} : il faut un seul grand titre`);
  dit(!/href=""|src=""|undefined|\[object/.test(h), `${p} : lien vide ou valeur manquante`);
  for (const b of ["section", "div", "figure"]) dit((h.match(new RegExp(`<${b}[ >]`, "g")) || []).length === (h.match(new RegExp(`</${b}>`, "g")) || []).length, `${p} : balises ${b} mal fermées`);
  for (const m of h.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const u = m[1].replace(/&amp;/g, "&");
    if (/^(https?:|tel:|mailto:|#|\/)/.test(u)) continue;
    const [f, ancre] = u.replace(/\?[^#]*/, "").split("#");
    if (!fs.existsSync(path.join(S, decodeURIComponent(f)))) erreurs.push(`${p} : fichier introuvable ${u}`);
    else if (ancre && html[f] && !html[f].includes(`id="${ancre}"`)) erreurs.push(`${p} : ancre introuvable ${u}`);
  }
}
if (mode === "definitif") {
  dit(r.adresse_site, "Réglages : l'adresse du site en ligne est vide");
  dit(r.email_devis, "Réglages : l'e-mail qui reçoit les devis est vide, le formulaire n'arriverait nulle part");
  for (const [k, m] of [["telephone", "téléphone"], ["assurance", "assurance décennale"], ["mediateur", "médiateur de la consommation"]])
    if (!r[k]) console.warn(`::warning::Réglages : ${m} non renseigné`);
  for (const f of ["sitemap.xml", "robots.txt", ".htaccess", "404.html", "envoi-devis.php", "img/partage.jpg"]) dit(fs.existsSync(path.join(S, f)), `${f} manquant`);
  if (fs.existsSync(path.join(S, "sitemap.xml"))) {
    const n = (fs.readFileSync(path.join(S, "sitemap.xml"), "utf8").match(/<loc>/g) || []).length;
    dit(n === pages.length - 2, `Plan du site : ${n} pages au lieu de ${pages.length - 2}`);
  }
}
if (erreurs.length) { console.error("À CORRIGER\n- " + erreurs.join("\n- ")); process.exit(1); }
console.log(`${pages.length} pages contrôlées (${mode}) : tout est bon.`);
