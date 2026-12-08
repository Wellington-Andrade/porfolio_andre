// Rotas nos dois idiomas: "/" (português) e "/en/" (inglês), via parâmetro [...lang]
import type { Lang } from "./i18n";
import { getSite, areaOf, type Area } from "./content";

export const langFrom = (p: string | undefined): Lang | null => (p === undefined ? "pt" : p === "en" ? "en" : null);
export const langPaths = () => [{ params: { lang: undefined } }, { params: { lang: "en" } }];
// páginas de marca, desfile e projeto de uma aba: /design/piet/, /en/produto/swarovski/ ...
export const itemPaths = (area: Area) => async () => {
  const site = await getSite("pt");
  return langPaths().flatMap((l) => areaOf(site, area).items.map((it) => ({ params: { ...l.params, slug: it.slug } })));
};
export const notFound = () => new Response("Não encontrado", { status: 404 });
