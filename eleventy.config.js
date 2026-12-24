// Génération du site AJDSP Bâti Rénov.
// Les textes et photos se modifient dans Pages CMS (fichiers src/_data/*.json et src/prestations/*.md).
// La mise en page est dans src/_includes/ : elle n'est pas modifiable depuis Pages CMS.
const fs = require("node:fs");
const path = require("node:path");
const { default: Image, generateHTML } = require("@11ty/eleventy-img");

module.exports = function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy({ "src/css": "css" });
  eleventyConfig.addPassthroughCopy({ "src/fonts": "fonts" });
  eleventyConfig.addPassthroughCopy({ "src/js": "js" });
  // Seule l'icône est publiée telle quelle : les photos passent par la version réduite.
  eleventyConfig.addPassthroughCopy({ "src/img/favicon.svg": "img/favicon.svg" });
  eleventyConfig.addPassthroughCopy({ "src/.nojekyll": ".nojekyll" });

  // "06 14 67 93 82" -> "+33614679382"
  eleventyConfig.addFilter("tel", (n) => {
    const d = String(n || "").replace(/\D/g, "");
    return d.startsWith("0") ? "+33" + d.slice(1) : "+" + d;
  });
  // Texte pour <title> et les balises meta : décode puis ré-échappe une seule fois.
  eleventyConfig.addFilter("attr", (s) => {
    let t = String(s || ""), prev;
    do { prev = t; t = t.replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">"); } while (t !== prev);
    return t.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  });
  eleventyConfig.addFilter("trier", (list) =>
    [...(list || [])].sort((a, b) => (a.data.ordre || 99) - (b.data.ordre || 99))
  );
  eleventyConfig.addFilter("debut", (list, n) => (list || []).slice(0, n));
  // Photos de chantier de la même catégorie que la prestation ("Carrelage" pour "Carrelage de sol").
  eleventyConfig.addFilter("deCategorie", (list, nom) => (list || []).filter((p) => p.categorie && nom.includes(p.categorie)));
  eleventyConfig.addFilter("pourPrestation", (list, nom) => (list || []).filter((p) => p.data.prestation === nom));

  // Données lues par Google : l'entreprise sur chaque page, plus la prestation, l'article et le fil d'Ariane.
  eleventyConfig.addFilter("donnees", ({ r, base, nom, ici, type, titre, resume, court, date, zone, prestations }) => {
    const adresse = (u) => (base ? `${base}/${u}` : undefined);
    const lien = adresse(ici === "index.html" ? "" : ici);
    const ref = { "@id": (base || "") + "/#entreprise" };
    const communes = (zone.groupes || []).flatMap((g) => g.communes || []);
    const entreprise = {
      "@type": "HomeAndConstructionBusiness", ...ref, name: nom, legalName: r.raison_sociale, description: r.metier,
      url: adresse(""), image: adresse("img/partage.jpg"),
      telephone: r.telephone ? "+33" + r.telephone.replace(/\D/g, "").slice(1) : undefined,
      email: r.email_devis || undefined, vatID: r.tva || undefined,
      address: { "@type": "PostalAddress", streetAddress: r.afficher_adresse ? r.adresse : undefined, postalCode: r.code_postal, addressLocality: r.ville, addressRegion: "Île-de-France", addressCountry: "FR" },
      areaServed: [...(r.zones || []).filter((z) => !/en partie/.test(z)).map((z) => ({ "@type": "AdministrativeArea", name: z.replace(/ \(.*/, "") })), ...communes.map((c) => ({ "@type": "City", name: c }))],
      hasOfferCatalog: { "@type": "OfferCatalog", name: "Prestations", itemListElement: (prestations || []).map((p) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: p.data.nom_court, url: adresse(p.url.replace("/", "")) } })) },
      sameAs: [r.instagram, r.facebook, r.google].filter(Boolean),
    };
    const graphe = [entreprise];
    if (ici === "index.html") graphe.push({ "@type": "WebSite", name: nom, url: adresse(""), inLanguage: "fr", publisher: ref });
    if (type === "prestation") graphe.push({ "@type": "Service", name: titre, serviceType: court, description: resume, url: lien, areaServed: entreprise.areaServed, provider: ref });
    if (type === "conseil") graphe.push({ "@type": "Article", headline: titre, description: resume, url: lien, inLanguage: "fr", datePublished: new Date(date).toISOString().slice(0, 10), image: adresse("img/partage.jpg"), author: ref, publisher: ref });
    if (ici !== "index.html") {
      const parent = { prestation: ["Prestations", "prestations.html"], conseil: ["Conseils", "conseils.html"], chantier: ["Réalisations", "realisations.html"] }[type];
      graphe.push({ "@type": "BreadcrumbList", itemListElement: [["Accueil", ""], ...(parent ? [parent] : []), [court || titre, ici]].map(([n, u], i) => ({ "@type": "ListItem", position: i + 1, name: n, item: adresse(u) })) });
    }
    return JSON.stringify({ "@context": "https://schema.org", "@graph": graphe }).replace(/</g, "\\u003c");
  });

  // Contrôles avant publication : un message clair vaut mieux qu'un bouton mort en ligne.
  eleventyConfig.on("eleventy.before", () => {
    const r = JSON.parse(fs.readFileSync("src/_data/reglages.json", "utf8"));
    const erreurs = [];
    // Téléphone et e-mail peuvent rester vides : les boutons concernés n'apparaissent pas.
    if (r.telephone && !/^0\d{9}$/.test(r.telephone.replace(/\D/g, ""))) erreurs.push("Réglages : le téléphone doit avoir 10 chiffres.");
    for (const k of ["email_devis", "email_expediteur"]) if (r[k] && !/^[^\s@<>,]+@[^\s@<>,]+\.[^\s@<>,]+$/.test(r[k])) erreurs.push(`Réglages : l'adresse ${k === "email_devis" ? "qui reçoit les devis" : "d'envoi"} est incorrecte.`);
    for (const k of ["instagram", "facebook", "google"]) if (r[k] && !/^https:\/\//.test(r[k])) erreurs.push(`Réglages : le lien ${k} doit commencer par https://`);
    if (r.adresse_site && !/^https:\/\//.test(r.adresse_site)) erreurs.push("Réglages : l'adresse du site doit commencer par https://");
    if (erreurs.length) throw new Error("PUBLICATION ARRÊTÉE\n- " + erreurs.join("\n- "));
  });

  // Espaces insécables : ni « ? » seul en début de ligne, ni numéro de téléphone coupé en deux.
  eleventyConfig.addTransform("espaces", function (html) {
    if (!(this.page.outputPath || "").endsWith(".html")) return html;
    return html.replace(/(<(?:script|style)[\s\S]*?<\/(?:script|style)>|<[^>]+>)|([^<]+)/g, (tout, balise, texte) =>
      balise || texte
        .replace(/ ([?!:;»€%])/g, "\u00a0$1")
        .replace(/« /g, "«\u00a0")
        .replace(/\b0\d(?: \d\d){4}\b/g, (n) => n.replace(/ /g, "\u00a0"))
        .replace(/(\d) (h|min|heures?|minutes|ans|mois|semaines|jours)\b/g, "$1\u00a0$2"));
  });

  const fichierPhoto = (src) => {
    const rel = String(src).replace(/^\/+/, "");
    return path.join("src", rel.startsWith("img/") ? rel : "img/" + rel);
  };

  // Image montrée quand on partage un lien du site.
  eleventyConfig.addAsyncShortcode("partage", async function (src) {
    const file = src && fs.existsSync(fichierPhoto(src)) ? fichierPhoto(src) : "src/img/hero.jpg";
    await Image(file, { widths: [1200], formats: ["jpeg"], outputDir: "_site/img/", urlPath: "img/", filenameFormat: () => "partage.jpg" });
    return "img/partage.jpg";
  });

  // Photo responsive : WebP + JPEG en plusieurs largeurs, générés à chaque publication.
  // Le chemin vient de Pages CMS ("/img/photo.jpg" ou "img/photo.jpg").
  eleventyConfig.addAsyncShortcode("photo", async function (src, alt, sizes, opts = {}) {
    if (!src) return "";
    const file = fichierPhoto(src);
    if (!fs.existsSync(file)) {
      // Photo supprimée dans Pages CMS mais encore citée : la page se publie sans elle.
      console.warn(`::warning::Photo introuvable, ignorée : ${src}`);
      return "";
    }
    if (opts.logo) {
      const m = await Image(file, { widths: [400], formats: ["png"], outputDir: "_site/img/gen/", urlPath: "img/gen/" });
      return generateHTML(m, { alt: alt || "", sizes: "200px", decoding: "async" });
    }
    const meta = await Image(file, {
      widths: opts.widths || [600, 1100, 1600],
      formats: ["webp", "jpeg"],
      outputDir: "_site/img/gen/",
      urlPath: "img/gen/",
      sharpJpegOptions: { quality: 82, progressive: true },
      sharpWebpOptions: { quality: 78 },
    });
    const attrs = {
      alt: alt || "",
      sizes: sizes || "100vw",
      decoding: "async",
    };
    if (opts.priority) attrs.fetchpriority = "high";
    else attrs.loading = "lazy";
    return generateHTML(meta, attrs);
  });

  return {
    dir: { input: "src", includes: "_includes", data: "_data", output: "_site" },
    templateFormats: ["njk", "md"],
    markdownTemplateEngine: false,
    htmlTemplateEngine: "njk",
  };
};
