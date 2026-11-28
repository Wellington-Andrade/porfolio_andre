import { defineConfig } from "astro/config";
import { loadEnv } from "vite";
import sanity from "@sanity/astro";
import react from "@astrojs/react";
import vercel from "@astrojs/vercel";

const env = loadEnv(process.env.NODE_ENV || "development", process.cwd(), "");
const projectId = env.PUBLIC_SANITY_PROJECT_ID;
const dataset = env.PUBLIC_SANITY_DATASET || "production";
// Deploy de prévia (usado pela aba "Prévia" do admin): renderiza a cada acesso, com rascunhos.
// Produção: HTML estático, reconstruído quando algo é publicado.
const preview = env.PUBLIC_SANITY_VISUAL_EDITING_ENABLED === "true";

export default defineConfig({
  site: env.SITE_URL || "https://andre-alves-portfolio.vercel.app",
  output: preview ? "server" : "static",
  adapter: vercel(),
  // "ignore": o admin usa endereços sem barra no fim (/admin/structure/brand;piet) e precisa
  // sobreviver a um F5; as páginas do site continuam com links terminando em "/"
  trailingSlash: "ignore",
  // a ponte da prévia (visual editing) importa react/compiler-runtime, que é CommonJS:
  // sem pré-empacotar, o navegador recebe o arquivo cru e o script quebra no servidor de dev
  vite: { optimizeDeps: { include: ["react/compiler-runtime"] } },
  // Sem projeto do Sanity configurado o site roda em "modo local" (lê content/seed.json) e sem /admin.
  integrations: projectId
    ? [
        sanity({ projectId, dataset, useCdn: false, studioBasePath: "/admin", stega: { studioUrl: "/admin" } }),
        react(),
      ]
    : [],
});
