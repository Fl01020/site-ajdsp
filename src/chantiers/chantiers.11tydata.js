const slugify = require("@sindresorhus/slugify").default || require("@sindresorhus/slugify");
module.exports = {
  layout: "chantier.njk",
  tags: "chantiers",
  type_page: "chantier",
  permalink: (d) => `chantier-${slugify(d.page.fileSlug, { decamelize: false, customReplacements: [["'", "-"], ["’", "-"]] })}.html`,
};
