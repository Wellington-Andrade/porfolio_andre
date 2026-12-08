// Reorganização de dez/2026: sai a aba Marcas; Design e Produto passam a ter cards de marca,
// desfiles e projetos, cada um com a sua página. Também atualiza o Sobre e os números de Produto.
//
// Lê os documentos no formato antigo e grava no formato novo. Funciona com o content/seed.json
// (imagens locais) e com uma exportação do Sanity (imagens já enviadas), porque só move as imagens.
//
//   node scripts/reorg-design-produto.mjs content/seed.json content/seed.json
//   node scripts/reorg-design-produto.mjs exportado.json novo.ndjson   (.ndjson: uma linha por documento)
import { readFileSync, writeFileSync } from "node:fs";

const [input, output] = process.argv.slice(2);
if (!input || !output) throw new Error("uso: node scripts/reorg-design-produto.mjs entrada.json saida.json|.ndjson");
const old = JSON.parse(readFileSync(input, "utf8"));
const get = (id) => {
  const d = old.find((x) => x._id === id);
  if (!d) throw new Error("documento não encontrado: " + id);
  return d;
};

let k = 0;
const key = () => `r${(++k).toString(36).padStart(4, "0")}`;
const loc = (pt, en = pt) => ({ _type: "localeString", pt, en });
const text = (pt, en = pt) => ({ _type: "localeText", pt, en });
const ref = (id) => ({ _type: "reference", _ref: id, _key: key() });
const pic = (p) => {
  if (!p) return undefined;
  const { _key, ...rest } = p;
  return { ...rest, _type: "picture" };
};

// projeto antigo (título, descrição, imagens) -> seções: texto + imagens (duplas lado a lado)
function projectSections(p) {
  const out = [{ _type: "textBlock", _key: key(), align: "left", title: p.title, text: p.description }];
  const ims = p.images || [];
  for (let i = 0; i < ims.length; i += 2) {
    if (ims[i + 1]) out.push({ _type: "imagePair", _key: key(), left: pic(ims[i]), right: pic(ims[i + 1]) });
    else out.push({ _type: "fullImage", _key: key(), image: pic(ims[i]) });
  }
  return out;
}

/* ---------- projetos antigos de Produto e Design (achados pelo título) ---------- */
const product = get("productPage");
const design = get("designPage");
const proj = (page, start) => {
  const p = (page.projects || []).find((x) => x.title?.pt?.startsWith(start));
  if (!p) throw new Error("projeto não encontrado: " + start);
  return p;
};
const P = {
  spfw: proj(product, "Desfile Piet"),
  colecoes: proj(product, "Piet — coleções"),
  swarovski: proj(product, "Piet × Swarovski"),
  asics: proj(product, "P_Andrade × Asics"),
  oakley: proj(product, "Piet × Oakley"),
  kidsuper: proj(product, "Piet × KidSuper"),
  desenhos: proj(product, "Desenhos técnicos"),
};
const D = {
  canhamo: proj(design, "Cânhamo"),
  exposicao: proj(design, "Exposição"),
  pintura: proj(design, "Pintura"),
};
const firstImage = (...ps) => pic(ps.flatMap((p) => p.images || [])[0]);

/* ---------- logos (antes ficavam numa lista em Geral e Home) ---------- */
const settings = get("settings");
const logo = (name) => {
  const l = (settings.clientLogos || []).find((x) => x.name === name);
  if (!l) throw new Error("logo não encontrado: " + name);
  return pic(l.logo);
};

/* ---------- marcas (ordem e abas conforme a lista do André) ---------- */
const piet = get("brand-piet");
const amen = get("brand-amen");
const exclusivist = get("brand-exclusivist");
const fance = get("brand-fance");
const B = [
  // id, nome, logo antigo, extras
  ["piet", "Piet", "Piet", {
    tagline: piet.tagline,
    designCover: pic(piet.cover), designSections: piet.sections,
    productCover: firstImage(P.colecoes), productSections: projectSections(P.colecoes),
  }],
  ["heineken", "Heineken", "Heineken"],
  ["swarovski", "Swarovski", "Swarovski", { productCover: firstImage(P.swarovski), productSections: projectSections(P.swarovski) }],
  ["asics", "Asics", "Asics", { productCover: firstImage(P.asics), productSections: projectSections(P.asics) }],
  ["oakley", "Oakley", "Oakley", { productCover: firstImage(P.oakley), productSections: projectSections(P.oakley) }],
  ["p-andrade", "P_Andrade", "P_Andrade", {
    productCover: firstImage(P.asics),
    productSections: [...projectSections(P.asics), ...projectSections(P.desenhos)],
  }],
  ["puma", "Puma", "Puma"],
  ["kidsuper", "KidSuper", "KidSuper Studios", { productCover: firstImage(P.kidsuper), productSections: projectSections(P.kidsuper) }],
  ["peugeot", "Peugeot", "Peugeot"],
  ["levis", "Levi's", "Levi's"],
  ["petrobras", "Petrobras", "Petrobras"],
  ["zero-world", "Zero World", "0.0.0.0"],
  ["reborn-studio", "Reborn Studio", "Reborn Studios"],
  ["sight-studios", "Sight Studios", "Sight Studios"],
  ["halt-fever", "Halt Fever", "Halt Fever"],
  ["soleil-passionnes", "Soleil Passionnés", "Soleil Passionnés"],
  ["amen", "Amen", "Amen", { tagline: amen.tagline, designCover: pic(amen.cover), designSections: amen.sections }],
  // logos que o André ainda vai mandar
  ["mata-sao-paulo", "Mata São Paulo"],
  ["matalab", "Matalab"],
  ["mata-citta", "Mata Città"],
  ["bachour", "Bachour"],
  ["havaianas", "Havaianas", null, { hasPage: false }],
  ["a-mar", "A.Mar"],
  // não estão na lista do André: ficam em Design até ele confirmar
  ["exclusivist", "Exclusivist", null, { tagline: exclusivist.tagline, designCover: pic(exclusivist.cover), designSections: exclusivist.sections }],
  ["fance", "Fance", null, { tagline: fance.tagline, designCover: pic(fance.cover), designSections: fance.sections }],
];
const brands = B.map(([id, name, logoName, extra = {}]) => ({
  _id: `brand-${id}`,
  _type: "brand",
  name,
  slug: { _type: "slug", current: id },
  ...(logoName ? { logo: logo(logoName) } : {}),
  hasPage: true,
  ...extra,
}));

const PRODUCT_BRANDS = ["piet", "heineken", "swarovski", "asics", "oakley", "p-andrade", "kidsuper", "peugeot", "levis", "petrobras",
  "zero-world", "reborn-studio", "sight-studios", "halt-fever", "soleil-passionnes", "mata-sao-paulo", "matalab", "mata-citta",
  "havaianas", "a-mar"];
const DESIGN_BRANDS = ["piet", "puma", "kidsuper", "peugeot", "halt-fever", "amen", "mata-sao-paulo", "matalab", "mata-citta",
  "bachour", "exclusivist", "fance"];

/* ---------- desfiles (Produto) e projetos autorais (Design) ---------- */
const kp = get("brand-kidsuper-piet");
const work = (id, name, extra = {}) => ({ _id: `work-${id}`, _type: "work", name, slug: { _type: "slug", current: id }, ...extra });
const shows = [
  work("piet-spfw-ss25", loc("Piet – São Paulo Fashion Week SS25"), {
    cover: firstImage(P.spfw), sections: projectSections(P.spfw),
  }),
  work("kidsuper-piet-pfw-ss25", loc("KidSuper x Piet – Paris Fashion Week SS25"), {
    tagline: kp.tagline, cover: pic(kp.cover), sections: kp.sections,
  }),
  work("p-andrade-pfw-ss26", loc("P_Andrade – Paris Fashion Week SS26")),
  work("piet-havaianas-2026", loc("Piet x Havaianas 2026")),
  work("piet-rio-fashion-week-2026", loc("Piet – Rio Fashion Week 2026")),
];
const projects = [
  work("canhamo", loc("Cânhamo", "Hemp"), { cover: firstImage(D.canhamo), sections: projectSections(D.canhamo) }),
  work("universo-em-desencontro", loc("Universo em Desencontro"), { cover: firstImage(D.exposicao), sections: projectSections(D.exposicao) }),
  work("pintura-digital", loc("Pintura digital", "Digital painting"), { cover: firstImage(D.pintura), sections: projectSections(D.pintura) }),
];

/* ---------- Geral e Home ---------- */
const ABOUT_PT = `Meu nome é André Alves, designer com 7 anos de experiência no mercado de moda. Ao longo da minha trajetória, participei do desenvolvimento de mais de 20 coleções e cápsulas, totalizando mais de 600 peças desenvolvidas e lançadas.

Atuo como Designer Gráfico e de Produto, Estilista e Desenvolvedor de Produto para marcas de moda, com foco na criação e viabilização de peças, do conceito à produção. Minha experiência abrange tanto a área criativa, incluindo criação de coleções, estampas, assets e desenvolvimento de identidades visuais, quanto as etapas técnicas do processo, como desenhos e fichas técnicas, conhecimento em processos têxteis, materiais e ajustes de modelagem.

Busco integrar criatividade, conhecimento técnico e identidade de marca, garantindo consistência visual, viabilidade produtiva e resultados alinhados aos objetivos comerciais.`;
const ABOUT_EN = `My name is André Alves, a designer with 7 years of experience in the fashion industry. Throughout my career, I have taken part in developing more than 20 collections and capsules, totaling over 600 pieces developed and released.

I work as a Graphic and Product Designer, Stylist and Product Developer for fashion brands, focused on creating garments and making them production-ready, from concept to production. My experience covers both the creative side, including collections, prints, assets and visual identity development, and the technical stages of the process, such as technical drawings and tech packs, knowledge of textile processes, materials and pattern adjustments.

I aim to bring together creativity, technical knowledge and brand identity, ensuring visual consistency, production feasibility and results aligned with business goals.`;

// fotos do bloco Design da home: as de Marcas e as de Design, alternadas
const mix = (a = [], b = []) => Array.from({ length: Math.max(a.length, b.length) }, (_, i) => [a[i], b[i]]).flat().filter(Boolean);
const { clientLogos, tileMarcas, tileDesign, tileProduto, ...settingsRest } = settings;
const newSettings = {
  ...settingsRest,
  about: text(ABOUT_PT, ABOUT_EN),
  tileDesign: {
    _type: "homeTile",
    text: loc(
      "Identidade, assets gráficos e manuais para marcas de moda, e projetos autorais.",
      "Identity, graphic assets and manuals for fashion brands, plus personal projects.",
    ),
    images: mix(tileMarcas?.images, tileDesign?.images),
  },
  tileProduto: {
    ...tileProduto,
    text: loc("Desenvolvimento de produto e fichas técnicas: 700+ peças lançadas.", "Product development and tech packs: 700+ pieces released."),
  },
};

/* ---------- páginas Design e Produto ---------- */
const STATS = {
  "600+": "700+", // peças desenvolvidas e lançadas
  "350+": "700+", // fichas técnicas
};
const { projects: _p, ...productRest } = product;
const newProduct = {
  ...productRest,
  stats: (product.stats || []).map((s) => ({ ...s, value: STATS[s.value] || s.value })),
  shows: shows.map((w) => ref(w._id)),
  brands: PRODUCT_BRANDS.map((id) => ref(`brand-${id}`)),
};
const { projects: _d, ...designRest } = design;
const newDesign = {
  ...designRest,
  lead: text(
    "Identidade visual, assets gráficos e manuais para marcas de moda, e projetos autorais.",
    "Visual identity, graphic assets and manuals for fashion brands, plus personal projects.",
  ),
  brands: DESIGN_BRANDS.map((id) => ref(`brand-${id}`)),
  projects: projects.map((w) => ref(w._id)),
};

const docs = [newSettings, newDesign, newProduct, ...brands, ...shows, ...projects];
const clean = (o) => JSON.parse(JSON.stringify(o));
// documentos antigos que deixam de existir (o Sanity precisa apagar à parte)
const removed = old.map((d) => d._id).filter((id) => !docs.some((d) => d._id === id));

if (output.endsWith(".ndjson")) {
  // sem _rev/_updatedAt etc.: o import do Sanity cria as revisões novas
  const strip = ({ _rev, _createdAt, _updatedAt, ...d }) => d;
  writeFileSync(output, docs.map((d) => JSON.stringify(clean(strip(d)))).join("\n") + "\n");
} else {
  writeFileSync(output, JSON.stringify(clean(docs), null, 2) + "\n");
}
console.log(`${output}: ${docs.length} documentos (${brands.length} marcas, ${shows.length} desfiles, ${projects.length} projetos)`);
console.log("apagar:", removed.join(" ") || "nenhum");
