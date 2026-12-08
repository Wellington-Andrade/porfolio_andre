// Busca o conteúdo e entrega pronto pras páginas (texto já no idioma certo, imagens já com URL).
// Duas fontes, mesma forma de dados:
//   - Sanity (quando PUBLIC_SANITY_PROJECT_ID existe);
//   - content/seed.json (modo local: o conteúdo do site atual, antes de existir projeto no Sanity).
import { createClient } from "@sanity/client";
import { stegaClean } from "@sanity/client/stega";
import { createImageUrlBuilder } from "@sanity/image-url";
import seed from "../../content/seed.json";
import type { Lang } from "./i18n";

const env = import.meta.env;
const projectId: string | undefined = env.PUBLIC_SANITY_PROJECT_ID;
const dataset: string = env.PUBLIC_SANITY_DATASET || "production";
export const PREVIEW = env.PUBLIC_SANITY_VISUAL_EDITING_ENABLED === "true";
export const SOURCE = projectId ? "sanity" : "local";

const TYPES = ["settings", "brand", "work", "productPage", "designPage"];
const builder = projectId ? createImageUrlBuilder({ projectId, dataset }) : null;

let cached: Promise<any[]> | null = null;
function fetchDocs(): Promise<any[]> {
  if (!projectId) return Promise.resolve(seed as any[]);
  // no build estático busca uma vez só; na prévia busca a cada acesso (pra ver o rascunho na hora)
  if (cached && !PREVIEW) return cached;
  const token = env.SANITY_API_READ_TOKEN;
  if (PREVIEW && !token) throw new Error("A prévia precisa de SANITY_API_READ_TOKEN (token de leitura do Sanity).");
  const client = createClient({
    projectId, dataset, apiVersion: "2025-02-19", useCdn: false,
    perspective: PREVIEW ? "drafts" : "published",
    ...(PREVIEW ? { token, stega: { enabled: true, studioUrl: env.PUBLIC_SANITY_STUDIO_URL || "/admin" } } : {}),
  });
  cached = client.fetch(`*[_type in $types]`, { types: TYPES });
  return cached;
}

/* ---------- imagens ---------- */
export interface Img {
  src: string; srcset?: string; full: string; width?: number; height?: number; alt: string; pos?: string;
}
const WIDTHS = [640, 1080, 1600, 2400];
// dimensões: no Sanity vêm no próprio id do arquivo (image-<hash>-2105x1488-webp); no modo local, do seed
const dims = (p: any): [number, number] | [] => {
  const m = p?.asset?._ref?.match(/-(\d+)x(\d+)-\w+$/);
  return m ? [+m[1], +m[2]] : p?._w ? [p._w, p._h] : [];
};
export function img(p: any): Img | null {
  p = stegaClean(p);
  if (!p || (!p.asset && !p._local)) return null;
  const [w, h] = dims(p);
  const alt = p.alt || "";
  const pos = p.hotspot ? `${Math.round(p.hotspot.x * 100)}% ${Math.round(p.hotspot.y * 100)}%` : undefined;
  if (builder && p.asset) {
    const base = builder.image(p).auto("format").fit("max");
    const ws = WIDTHS.filter((x) => !w || x < w);
    if (w) ws.push(Math.min(w, 2400));
    return {
      src: base.width(ws[Math.min(1, ws.length - 1)]).url(),
      srcset: [...new Set(ws)].map((x) => `${base.width(x).url()} ${x}w`).join(", "),
      full: base.width(Math.min(w || 2400, 2400)).url(),
      width: w, height: h, alt, pos,
    };
  }
  // local: páginas do PDF têm miniatura (1053px) e versão grande (2105px)
  const m = p._local.match(/\/assets\/pages\/p(\d+)\.webp$/);
  if (m) {
    const thumb = `/assets/thumbs/p${m[1]}.webp`;
    return { src: thumb, srcset: `${thumb} 1053w, ${p._local} 2105w`, full: p._local, width: w, height: h, alt, pos };
  }
  return { src: p._local, full: p._local, width: w, height: h, alt, pos };
}
const imgs = (list: any[] | undefined) => (list || []).map(img).filter(Boolean) as Img[];

/* ---------- conteúdo por idioma ---------- */
export async function getSite(lang: Lang) {
  const docs = await fetchDocs();
  const byId = new Map(docs.map((d) => [d._id.replace(/^drafts\./, ""), d]));
  const get = (id: string) => byId.get(id) || {};
  // texto bilíngue -> idioma pedido (vazio em inglês cai pro português)
  const L = (v: any): string => (v == null ? "" : typeof v === "string" ? v : (lang === "en" && v.en) || v.pt || "");
  const ref = (r: any) => (r?._ref ? byId.get(r._ref) : null);

  const section = (s: any) => {
    const type = s._type;
    const base = { type, key: s._key, eyebrow: L(s.eyebrow), title: L(s.title), text: L(s.text), caption: L(s.caption) };
    switch (type) {
      case "heroLogo": return { ...base, logo: img(s.logo), background: img(s.background) };
      case "heroTitle": return { ...base, background: img(s.background) };
      case "heroImage": return { ...base, image: img(s.image) };
      case "textBlock": return { ...base, align: stegaClean(s.align) || "left" };
      case "fullImage": return { ...base, image: img(s.image) };
      case "imageGrid":
        return {
          ...base, images: imgs(s.images), columns: stegaClean(s.columns) || 3,
          ratio: stegaClean(s.ratio) || "portrait", background: img(s.background), light: !!s.light,
        };
      case "imagePair": return { ...base, left: img(s.left), right: img(s.right) };
      case "imageText": return { ...base, image: img(s.image), side: stegaClean(s.side) || "left" };
      case "credits": return { ...base, items: (s.items || []).map((c: any) => ({ role: L(c.role), name: c.name || "" })) };
    }
    return null;
  };

  const sections = (list: any[] | undefined) => (list || []).map(section).filter(Boolean);

  // um card de Design ou Produto e a página que ele abre (marca, desfile ou projeto)
  const brandItem = (b: any, area: Area): Item => ({
    id: b._id,
    kind: "brand",
    name: b.name || "",
    slug: stegaClean(b.slug?.current) || "",
    tagline: L(b.tagline),
    logo: img(b.logo),
    cover: img(area === "design" ? b.designCover : b.productCover),
    sections: sections(area === "design" ? b.designSections : b.productSections),
  });
  const workItem = (w: any): Item => ({
    id: w._id,
    kind: "work",
    name: L(w.name),
    slug: stegaClean(w.slug?.current) || "",
    tagline: L(w.tagline),
    logo: null,
    cover: img(w.cover),
    sections: sections(w.sections),
  });
  const withSlug = (d: any) => d?.slug?.current;
  const brandsOf = (page: any) => (page.brands || []).map(ref).filter(withSlug);
  const worksOf = (list: any[] | undefined) => (list || []).map(ref).filter(withSlug).map(workItem);
  // marcas com "Tem card e página" desligado só entram na faixa de logos
  const cards = (list: any[], area: Area) => list.filter((b) => b.hasPage !== false).map((b) => brandItem(b, area));
  const logosOf = (list: any[]) =>
    list.map((b) => ({ name: b.name || "", img: img(b.logo) })).filter((l) => l.img) as Logo[];

  const s = get("settings");
  const tile = (t: any) => ({ text: L(t?.text), images: imgs(t?.images) });
  const product = get("productPage");
  const design = get("designPage");
  const productBrands = brandsOf(product);
  const designBrands = brandsOf(design);
  // faixa da home: as marcas de Produto e depois as que só estão em Design
  const allBrands = [...new Map([...productBrands, ...designBrands].map((b: any) => [b._id, b])).values()];

  const designArea = {
    lead: L(design.lead),
    logos: logosOf(designBrands),
    brands: cards(designBrands, "design"),
    works: worksOf(design.projects),
  };
  const productArea = {
    eyebrow: L(product.eyebrow), years: product.years || "", text: L(product.text),
    stats: (product.stats || []).map((x: any) => ({ value: x.value || "", label: L(x.label) })),
    logos: logosOf(productBrands),
    works: worksOf(product.shows),
    brands: cards(productBrands, "produto"),
  };

  return {
    settings: {
      name: s.name || "André Alves",
      instagram: s.instagram || "",
      email: s.email || "",
      about: L(s.about),
      heroLogo: img(s.heroLogo),
      tiles: { design: tile(s.tileDesign), produto: tile(s.tileProduto) },
      logos: logosOf(allBrands),
    },
    design: { ...designArea, items: [...designArea.brands, ...designArea.works] },
    product: { ...productArea, items: [...productArea.works, ...productArea.brands] },
  };
}

export type Area = "design" | "produto";
export interface Logo { name: string; img: Img }
export interface Item {
  id: string; kind: "brand" | "work"; name: string; slug: string; tagline: string;
  logo: Img | null; cover: Img | null; sections: any[];
}
export type Site = Awaited<ReturnType<typeof getSite>>;
export const areaOf = (site: Site, area: Area) => (area === "design" ? site.design : site.product);
export const clean = (s: string) => stegaClean(s);
