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

const TYPES = ["settings", "brandsPage", "brand", "productPage", "designPage", "tag"];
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

  const project = (p: any) => {
    const tags = (p.tags || []).map(ref).filter(Boolean).map((t: any) => ({ id: t._id, name: L(t.name) }));
    return { key: p._key, title: L(p.title), description: L(p.description), tags, images: imgs(p.images) };
  };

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

  const brand = (b: any) => ({
    id: b._id,
    name: b.name || "",
    slug: stegaClean(b.slug?.current) || "",
    tagline: L(b.tagline),
    cover: img(b.cover),
    sections: (b.sections || []).map(section).filter(Boolean),
  });

  const s = get("settings");
  const tile = (t: any) => ({ text: L(t?.text), images: imgs(t?.images) });
  const brandsPage = get("brandsPage");
  const brands = (brandsPage.brands || []).map(ref).filter((b: any) => b?.slug?.current).map(brand);
  const product = get("productPage");
  const design = get("designPage");

  return {
    settings: {
      name: s.name || "André Alves",
      instagram: s.instagram || "",
      email: s.email || "",
      about: L(s.about),
      heroLogo: img(s.heroLogo),
      tiles: { marcas: tile(s.tileMarcas), produto: tile(s.tileProduto), design: tile(s.tileDesign) },
      logos: (s.clientLogos || []).map((l: any) => ({ name: l.name || "", img: img(l.logo) })).filter((l: any) => l.img),
    },
    brandsLead: L(brandsPage.lead),
    brands,
    product: {
      eyebrow: L(product.eyebrow), years: product.years || "", text: L(product.text),
      stats: (product.stats || []).map((x: any) => ({ value: x.value || "", label: L(x.label) })),
      projects: (product.projects || []).map(project),
    },
    design: { lead: L(design.lead), projects: (design.projects || []).map(project) },
  };
}

export type Site = Awaited<ReturnType<typeof getSite>>;
export type Brand = Site["brands"][number];
export type Section = NonNullable<Brand["sections"][number]>;
export type Project = Site["product"]["projects"][number];
export const clean = (s: string) => stegaClean(s);
