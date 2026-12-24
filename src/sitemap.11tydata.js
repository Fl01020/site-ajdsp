module.exports = { eleventyComputed: { permalink: (d) => (d.reglages.adresse_site ? "sitemap.xml" : false) } };
