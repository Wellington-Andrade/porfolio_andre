import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { presentationTool, defineLocations } from "sanity/presentation";
import { objects } from "./sanity/schema/objects";
import { blocks } from "./sanity/schema/blocks";
import { documents, SINGLETONS } from "./sanity/schema/documents";
import { structure } from "./sanity/structure";
import { helpTool } from "./sanity/help-tool";

// no site (Astro/Vite) as variáveis vêm de import.meta.env; nos comandos `npx sanity`, de process.env
const env: Record<string, string | undefined> =
  (import.meta as any).env ?? (typeof process !== "undefined" ? process.env : {});
const projectId = env.PUBLIC_SANITY_PROJECT_ID || "";
const dataset = env.PUBLIC_SANITY_DATASET || "production";
// endereço do site que aparece na prévia (local: o próprio servidor de dev; depois: o deploy de prévia)
const previewUrl = env.PUBLIC_SANITY_PREVIEW_URL || "http://localhost:4321";

export default defineConfig({
  name: "andre-alves",
  title: "André Alves — Portfólio",
  projectId,
  dataset,
  plugins: [
    structureTool({ title: "Conteúdo", structure }),
    presentationTool({
      title: "Prévia",
      previewUrl: { initial: previewUrl },
      resolve: {
        // "onde esse documento aparece no site" (botão de abrir na prévia)
        locations: {
          settings: defineLocations({ message: "Home e rodapé de todas as páginas", locations: [{ title: "Home", href: "/" }] }),
          designPage: defineLocations({ locations: [{ title: "Design", href: "/design/" }] }),
          productPage: defineLocations({ locations: [{ title: "Produto", href: "/produto/" }] }),
          brand: defineLocations({
            select: { name: "name", slug: "slug.current" },
            resolve: (doc) => ({
              locations: [
                { title: `${doc?.name || "Marca"} em Design`, href: `/design/${doc?.slug}/` },
                { title: `${doc?.name || "Marca"} em Produto`, href: `/produto/${doc?.slug}/` },
              ],
            }),
          }),
          work: defineLocations({
            select: { name: "name.pt", slug: "slug.current" },
            resolve: (doc) => ({
              locations: [
                { title: `${doc?.name || "Página"} (desfile em Produto)`, href: `/produto/${doc?.slug}/` },
                { title: `${doc?.name || "Página"} (projeto em Design)`, href: `/design/${doc?.slug}/` },
              ],
            }),
          }),
        },
        // ao navegar na prévia, abre o documento certo ao lado
        mainDocuments: [
          { route: "/", filter: `_id == "settings"` },
          { route: "/en/", filter: `_id == "settings"` },
          { route: "/design/", filter: `_id == "designPage"` },
          { route: "/en/design/", filter: `_id == "designPage"` },
          { route: "/produto/", filter: `_id == "productPage"` },
          { route: "/en/produto/", filter: `_id == "productPage"` },
          { route: "/design/:slug/", filter: `_type in ["brand", "work"] && slug.current == $slug` },
          { route: "/en/design/:slug/", filter: `_type in ["brand", "work"] && slug.current == $slug` },
          { route: "/produto/:slug/", filter: `_type in ["brand", "work"] && slug.current == $slug` },
          { route: "/en/produto/:slug/", filter: `_type in ["brand", "work"] && slug.current == $slug` },
        ],
      },
    }),
  ],
  // aba "Ajuda" (guia com passo a passo) ao lado de Conteúdo e Prévia
  tools: (prev) => [...prev, helpTool],
  schema: {
    types: [...objects, ...blocks, ...documents],
    // documentos únicos não aparecem no "criar novo"
    templates: (t) => t.filter(({ schemaType }) => !SINGLETONS.includes(schemaType)),
  },
  document: {
    // documentos únicos: sem duplicar nem apagar
    actions: (input, ctx) =>
      SINGLETONS.includes(ctx.schemaType)
        ? input.filter(({ action }) => action && ["publish", "discardChanges", "restore"].includes(action))
        : input,
  },
});
