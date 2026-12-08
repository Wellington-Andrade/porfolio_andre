// Textos fixos da interface (não ficam no admin: são rótulos do próprio site).
export type Lang = "pt" | "en";
export const LANGS: Lang[] = ["pt", "en"];

type Str = string | { pt: string; en: string };
export const UI = {
  nav: { design: "Design", produto: { pt: "Produto", en: "Product" } },
  workedWith: { pt: "Já trabalhei com", en: "Worked with" },
  prev: { pt: "Anterior", en: "Previous" },
  next: { pt: "Próxima", en: "Next" },
  all: { pt: "Todos", en: "All" },
  copy: { pt: "Copiar e-mail", en: "Copy email" },
  copied: { pt: "Copiado", en: "Copied" },
  copyFail: { pt: "Não deu pra copiar", en: "Couldn't copy" },
  zoomIn: { pt: "Ampliar", en: "Zoom in" },
  zoomOut: { pt: "Reduzir", en: "Zoom out" },
  close: { pt: "Fechar", en: "Close" },
  lbHint: { pt: "Clique na foto pra dar zoom · arraste pra mover", en: "Click the photo to zoom · drag to move" },
  modeMarquee: { pt: "Passando", en: "Scrolling" },
  modeStatic: { pt: "Estático", en: "Static" },
  enlarge: { pt: "Ampliar imagem", en: "Enlarge image" },
  langLabel: { pt: "Read in English", en: "Ler em português" },
  scroll: { pt: "Role", en: "Scroll" },
  about: { pt: "Sobre", en: "About" },
  sections: { pt: "Seções", en: "Sections" },
  logosLabel: { pt: "Marcas com quem já trabalhei", en: "Brands I've worked with" },
  jumpTo: { pt: "Ir para a marca", en: "Go to brand" },
  brandsTitle: { pt: "Marcas", en: "Brands" },
  showsTitle: { pt: "Desfiles", en: "Runway shows" },
  projectsTitle: { pt: "Projetos autorais", en: "Personal projects" },
  soon: { pt: "Em breve", en: "Coming soon" },
  productTitle: { pt: "Desenvolvimento<br>de Produto", en: "Product<br>Development" },
  description: {
    pt: "Portfólio de André Alves — design gráfico, design e desenvolvimento de produto para marcas de moda.",
    en: "André Alves's portfolio — graphic design, product design and development for fashion brands.",
  },
  titleHome: { pt: "Portfólio", en: "Portfolio" },
  titleProduct: { pt: "Desenvolvimento de Produto", en: "Product Development" },
} satisfies Record<string, Str | Record<string, Str>>;

export const t = (v: Str | undefined, lang: Lang) => (v == null ? "" : typeof v === "string" ? v : v[lang] ?? v.pt);

// endereço de uma página no idioma pedido: "/marcas/" -> "/en/marcas/"
export const href = (lang: Lang, path = "/") => (lang === "en" ? "/en" + path : path);
// a mesma página no outro idioma
export const swapLang = (pathname: string, lang: Lang) =>
  lang === "en" ? pathname.replace(/^\/en(\/|$)/, "/") : "/en" + pathname;
