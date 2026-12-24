const slugify = require("@sindresorhus/slugify").default || require("@sindresorhus/slugify");
module.exports = {
  layout: "conseil.njk",
  tags: "conseils",
  type_page: "conseil",
  permalink: (d) => `${slugify(d.page.fileSlug, { decamelize: false, customReplacements: [["'", "-"], ["’", "-"]] })}.html`,
};
