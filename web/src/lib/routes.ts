// Rotas nos dois idiomas: "/" (português) e "/en/" (inglês), via parâmetro [...lang]
import type { Lang } from "./i18n";
import { getSite } from "./content";

export const langFrom = (p: string | undefined): Lang | null => (p === undefined ? "pt" : p === "en" ? "en" : null);
export const langPaths = () => [{ params: { lang: undefined } }, { params: { lang: "en" } }];
export async function brandPaths() {
  const { brands } = await getSite("pt");
  return langPaths().flatMap((l) => brands.map((b) => ({ params: { ...l.params, slug: b.slug } })));
}
export const notFound = () => new Response("Não encontrado", { status: 404 });
