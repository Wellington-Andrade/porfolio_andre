import { defineField, defineType, type SlugValidationContext } from "sanity";
import { CogIcon } from "@sanity/icons/Cog";
import { DocumentsIcon } from "@sanity/icons/Documents";
import { BookIcon } from "@sanity/icons/Book";
import { ColorWheelIcon } from "@sanity/icons/ColorWheel";
import { ProjectsIcon } from "@sanity/icons/Projects";
import { blockTypes } from "./blocks";

/* Configurações gerais + home (documento único). */
export const settings = defineType({
  name: "settings",
  title: "Geral e Home",
  type: "document",
  icon: CogIcon,
  groups: [
    { name: "geral", title: "Geral", default: true },
    { name: "home", title: "Home" },
  ],
  fields: [
    defineField({ name: "name", title: "Nome", type: "string", group: "geral", validation: (r) => r.required() }),
    defineField({ name: "instagram", title: "Instagram (sem @)", type: "string", group: "geral" }),
    defineField({ name: "email", title: "E-mail", type: "string", group: "geral" }),
    defineField({ name: "about", title: "Sobre", type: "localeText", group: ["geral", "home"] }),
    defineField({ name: "heroLogo", title: "Logo da abertura", type: "picture", group: "home" }),
    defineField({ name: "tileDesign", title: "Bloco Design", type: "homeTile", group: "home" }),
    defineField({ name: "tileProduto", title: "Bloco Produto", type: "homeTile", group: "home" }),
  ],
  preview: { prepare: () => ({ title: "Geral e Home" }) },
});

// o endereço (/design/x/ ou /produto/x/) não pode repetir entre marcas, desfiles e projetos
async function slugUnique(slug: string, ctx: SlugValidationContext) {
  const id = ctx.document?._id.replace(/^drafts\./, "");
  const client = ctx.getClient({ apiVersion: "2025-02-19" });
  return !(await client.fetch(
    `count(*[_type in ["brand", "work"] && slug.current == $slug && !(_id in [$id, "drafts." + $id])])`,
    { slug, id },
  ));
}
const slugField = (group?: string) =>
  defineField({
    name: "slug", title: "Endereço", type: "slug", group,
    options: { source: (doc: any) => doc?.name?.pt ?? doc?.name, maxLength: 48, isUnique: slugUnique },
    description: "Parte final do link: /design/endereco ou /produto/endereco",
    validation: (r) => r.required(),
  });
const sectionsField = (name: string, title: string, group?: string) =>
  defineField({
    name, title, type: "array", group,
    of: blockTypes,
    // menu "Add item" com miniatura de cada template (imagens em public/modelos-admin/)
    options: {
      insertMenu: {
        views: [
          { name: "grid", previewImageUrl: (type: string) => `/modelos-admin/${type}.webp` },
          { name: "list" },
        ],
      },
    },
    description: "Monte a página empilhando seções. Arraste pra reordenar.",
  });

/* Marca: logo na faixa e, em cada aba (Design / Produto), um card com a sua página. */
export const brand = defineType({
  name: "brand",
  title: "Marca",
  type: "document",
  icon: ColorWheelIcon,
  groups: [
    { name: "geral", title: "Geral", default: true },
    { name: "design", title: "Design" },
    { name: "produto", title: "Produto" },
  ],
  fields: [
    defineField({ name: "name", title: "Nome", type: "string", group: "geral", validation: (r) => r.required() }),
    slugField("geral"),
    defineField({
      name: "logo", title: "Logo (faixa)", type: "picture", group: "geral",
      description: "PNG ou WebP branco com fundo transparente. Aparece na faixa de logos e no card enquanto não tiver capa.",
    }),
    defineField({ name: "tagline", title: "Resumo", type: "localeString", group: "geral", description: "Uma linha sobre o trabalho (aparece no compartilhamento)." }),
    defineField({
      name: "hasPage", title: "Tem card e página", type: "boolean", group: "geral", initialValue: true,
      description: "Desligado: a marca aparece só na faixa de logos, sem card (ex.: Havaianas, que já está no desfile Piet x Havaianas).",
    }),
    defineField({ name: "designCover", title: "Capa do card (Design)", type: "picture", group: "design" }),
    sectionsField("designSections", "Página em Design", "design"),
    defineField({ name: "productCover", title: "Capa do card (Produto)", type: "picture", group: "produto" }),
    sectionsField("productSections", "Página em Produto", "produto"),
  ],
  preview: {
    select: { title: "name", logo: "logo", d: "designCover", p: "productCover" },
    prepare: ({ title, logo, d, p }) => ({ title, media: d || p || logo }),
  },
});

/* Desfile (Produto) ou projeto autoral (Design): um card que abre a sua página. */
export const work = defineType({
  name: "work",
  title: "Desfile / Projeto",
  type: "document",
  icon: ProjectsIcon,
  fields: [
    defineField({ name: "name", title: "Nome", type: "localeString", validation: (r) => r.required() }),
    slugField(),
    defineField({ name: "cover", title: "Capa do card", type: "picture" }),
    defineField({ name: "tagline", title: "Resumo", type: "localeString", description: "Uma linha sobre o trabalho (aparece no compartilhamento)." }),
    sectionsField("sections", "Seções da página"),
  ],
  preview: { select: { title: "name.pt", media: "cover" } },
});

const refs = (name: string, title: string, to: string, description: string) =>
  defineField({ name, title, type: "array", of: [{ type: "reference", to: [{ type: to }] }], description });

export const designPage = defineType({
  name: "designPage",
  title: "Página Design",
  type: "document",
  icon: BookIcon,
  fields: [
    defineField({ name: "lead", title: "Texto de abertura", type: "localeText" }),
    refs("brands", "Marcas (cards e faixa de logos)", "brand", "Só aparecem em Design as marcas desta lista. Arraste pra mudar a ordem."),
    refs("projects", "Projetos autorais", "work", "Cards depois das marcas. Arraste pra mudar a ordem."),
  ],
  preview: { prepare: () => ({ title: "Página Design" }) },
});

export const productPage = defineType({
  name: "productPage",
  title: "Página Produto",
  type: "document",
  icon: DocumentsIcon,
  fields: [
    defineField({ name: "eyebrow", title: "Linha de cima", type: "localeString" }),
    defineField({ name: "years", title: "Anos", type: "string" }),
    defineField({ name: "text", title: "Texto de abertura", type: "localeText" }),
    defineField({ name: "stats", title: "Números", type: "array", of: [{ type: "stat" }] }),
    refs("shows", "Desfiles", "work", "Primeiros cards da página. Arraste pra mudar a ordem."),
    refs("brands", "Marcas (cards e faixa de logos)", "brand", "Só aparecem em Produto as marcas desta lista. Arraste pra mudar a ordem."),
  ],
  preview: { prepare: () => ({ title: "Página Produto" }) },
});

export const documents = [settings, designPage, productPage, brand, work];
export const SINGLETONS = ["settings", "designPage", "productPage"];
