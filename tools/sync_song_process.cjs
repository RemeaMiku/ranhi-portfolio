// Both static pages also work without JavaScript. Edit the plates in works/index.html,
// then run this script to update the matching anniversary disclosures.
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const works = fs.readFileSync(path.join(root, "works/index.html"), "utf8");
const destination = path.join(root, "10-years-with-miku/index.html");
const page = fs.readFileSync(destination, "utf8");
const sections = new Map();
for (const article of works.matchAll(/<article\b[^>]*\bid="([^"]+)"[^>]*>([\s\S]*?)<\/article>/g)) {
  const section = article[2].match(/^        <section class="work-process"[\s\S]*?^        <\/section>/m);
  if (section) sections.set(article[1], section[0]);
}
const updated = page.replace(
  /(<details class="song-process" data-process-work="([^"]+)">\r?\n[^\n]*<\/summary>)[\s\S]*?^          <\/details>/gm,
  (_, heading, id) => {
    if (!sections.has(id)) throw new Error("Missing drawing process for " + id);
    return heading + "\n" + sections.get(id).replace(/^/gm, "    ") + "\n          </details>";
  },
);
if (updated !== page) fs.writeFileSync(destination, updated);
