// Converte o conteúdo do site atual (../site/assets/js/data.js) em documentos no formato do Sanity.
// Gera content/seed.json, que serve pra duas coisas:
//   1. o site Astro roda em "modo local" lendo esse arquivo (antes de existir projeto no Sanity);
//   2. scripts/migrate.mjs transforma ele no .ndjson que o `sanity dataset import` sobe, com as imagens.
// Imagens ficam como { _type: "picture", _local: "/assets/..." } (caminho dentro de public/).
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import vm from "node:vm";
import { imageSize } from "./image-size.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = readFileSync(join(root, "..", "site", "assets", "js", "data.js"), "utf8");
const D = vm.runInNewContext(
  src + "\n;({ PROFILE, CLIENT_LOGOS, BRANDS, TAG, COLLAB, PRODUCT, DESIGN, HOME_SLIDES, UI })"
);

let k = 0;
const key = () => `k${(++k).toString(36).padStart(4, "0")}`;
// texto bilíngue sempre como { pt, en } (string simples vale pros dois)
const loc = (v, type = "localeString") =>
  v == null ? undefined : { _type: type, ...(typeof v === "string" ? { pt: v, en: v } : { pt: v.pt, en: v.en ?? v.pt }) };
const text = (v) => loc(v, "localeText");
const pub = (p) => "/" + p.replace(/^\/?/, ""); // "assets/img/x.webp" -> "/assets/img/x.webp"
const pic = (path, alt = "") => {
  const local = pub(path);
  const { width, height } = imageSize(join(root, "public", local));
  return { _type: "picture", _local: local, _w: width, _h: height, ...(alt ? { alt } : {}) };
};
const page = (n) => pic(`assets/pages/p${String(n).padStart(2, "0")}.webp`, `Página ${n} do portfólio`);
const item = (v) => (typeof v === "number" ? page(v) : pic(v));
const clean = (o) => JSON.parse(JSON.stringify(o)); // tira undefined

const docs = [];

/* ---------- tags (filtros de Produto e Design) ---------- */
const tagId = (label) =>
  "tag-" + String(typeof label === "string" ? label : label.pt)
    .normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const tags = new Map();
const tagRef = (label) => {
  const id = tagId(label);
  if (!tags.has(id)) tags.set(id, { _id: id, _type: "tag", name: loc(label) });
  return { _type: "reference", _ref: id, _key: key() };
};

/* ---------- configurações gerais + home ---------- */
const tile = (id) => ({
  _type: "homeTile",
  text: loc(D.UI.pages[`home.${id}.text`]),
  images: D.HOME_SLIDES[id].map((n) => ({ ...pic(`assets/img/home/${n}.webp`), _key: key() })),
});
docs.push({
  _id: "settings",
  _type: "settings",
  name: D.PROFILE.name,
  instagram: D.PROFILE.instagram,
  email: D.PROFILE.email,
  about: text(D.PROFILE.about),
  heroLogo: pic("assets/img/logo-hero.webp", "Logo de André Alves"),
  clientLogos: D.CLIENT_LOGOS.map((l) => ({ _type: "clientLogo", _key: key(), name: l.name, logo: pic(l.src, l.name) })),
  tileMarcas: tile("marcas"),
  tileProduto: tile("produto"),
  tileDesign: tile("design"),
});

/* ---------- marcas ---------- */
const RATIO = { "4 / 5": "portrait", "1 / 2.75": "tall", "16 / 10": "landscape", "1 / 1": "square" };
function section(bl) {
  const base = { _key: key() };
  switch (bl.type) {
    case "hero":
      if (bl.plain) return { ...base, _type: "heroImage", image: item(bl.bg) };
      if (bl.logo)
        return {
          ...base, _type: "heroLogo",
          background: bl.bg ? pic(bl.bg) : undefined,
          logo: pic(bl.logo), eyebrow: loc(bl.eyebrow), text: text(bl.text),
        };
      return {
        ...base, _type: "heroTitle",
        title: loc(bl.title), background: bl.bg ? pic(bl.bg) : undefined,
        eyebrow: loc(bl.eyebrow), text: text(bl.text),
      };
    case "grid":
      return {
        ...base, _type: "imageGrid",
        title: loc(bl.title), columns: bl.cols || 3, ratio: RATIO[bl.ratio] || "portrait",
        background: bl.bg ? pic(bl.bg) : undefined, light: !!bl.light,
        images: bl.items.map((v) => ({ ...item(v), _key: key() })),
      };
    case "full":
      return { ...base, _type: "fullImage", image: item(bl.src), caption: loc(bl.caption) };
    case "text":
      return { ...base, _type: "textBlock", align: "left", eyebrow: loc(bl.eyebrow), title: loc(bl.title), text: text(bl.text) };
  }
  throw new Error("bloco desconhecido: " + bl.type);
}
for (const b of D.BRANDS) {
  docs.push({
    _id: `brand-${b.id}`,
    _type: "brand",
    name: b.name,
    slug: { _type: "slug", current: b.id },
    tagline: loc(b.tagline),
    cover: page(b.cover),
    sections: b.layout.map(section),
  });
}
docs.push({
  _id: "brandsPage",
  _type: "brandsPage",
  lead: text(D.UI.pages["marcas.lead"]),
  brands: D.BRANDS.map((b) => ({ _type: "reference", _ref: `brand-${b.id}`, _key: key() })),
});

/* ---------- produto e design ---------- */
const project = (p) => ({
  _type: "project", _key: key(),
  title: loc(p.title), description: text(p.desc),
  tags: (p.tags || []).map(tagRef),
  images: p.pages.map((v) => ({ ...item(v), _key: key() })),
});
const { intro } = D.PRODUCT;
docs.push({
  _id: "productPage",
  _type: "productPage",
  eyebrow: loc(intro.title),
  years: intro.years,
  text: text(intro.text),
  stats: intro.stats.map((s) => ({ _type: "stat", _key: key(), value: s.n, label: loc(s.label) })),
  projects: D.PRODUCT.projects.map(project),
});
docs.push({
  _id: "designPage",
  _type: "designPage",
  lead: text(D.UI.pages["design.lead"]),
  projects: D.DESIGN.projects.map(project),
});
docs.push(...tags.values());

mkdirSync(join(root, "content"), { recursive: true });
writeFileSync(join(root, "content", "seed.json"), JSON.stringify(clean(docs), null, 2) + "\n");
console.log(`content/seed.json: ${docs.length} documentos (${tags.size} tags, ${D.BRANDS.length} marcas)`);
