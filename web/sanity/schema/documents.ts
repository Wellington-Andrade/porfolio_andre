import { defineField, defineType } from "sanity";
import { CogIcon } from "@sanity/icons/Cog";
import { TagIcon } from "@sanity/icons/Tag";
import { DocumentsIcon } from "@sanity/icons/Documents";
import { BookIcon } from "@sanity/icons/Book";
import { ColorWheelIcon } from "@sanity/icons/ColorWheel";
import { StackIcon } from "@sanity/icons/Stack";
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
    { name: "logos", title: "Logos de clientes" },
  ],
  fields: [
    defineField({ name: "name", title: "Nome", type: "string", group: "geral", validation: (r) => r.required() }),
    defineField({ name: "instagram", title: "Instagram (sem @)", type: "string", group: "geral" }),
    defineField({ name: "email", title: "E-mail", type: "string", group: "geral" }),
    defineField({ name: "about", title: "Sobre", type: "localeText", group: ["geral", "home"] }),
    defineField({ name: "heroLogo", title: "Logo da abertura", type: "picture", group: "home" }),
    defineField({ name: "tileMarcas", title: "Bloco Marcas", type: "homeTile", group: "home" }),
    defineField({ name: "tileProduto", title: "Bloco Produto", type: "homeTile", group: "home" }),
    defineField({ name: "tileDesign", title: "Bloco Design", type: "homeTile", group: "home" }),
    defineField({
      name: "clientLogos", title: "Já trabalhei com", type: "array", group: "logos",
      of: [{ type: "clientLogo" }], description: "Arraste pra mudar a ordem.",
    }),
  ],
  preview: { prepare: () => ({ title: "Geral e Home" }) },
});

/* Uma marca = uma página montada com seções (templates). */
export const brand = defineType({
  name: "brand",
  title: "Marca",
  type: "document",
  icon: ColorWheelIcon,
  groups: [
    { name: "card", title: "Card", default: true },
    { name: "page", title: "Página" },
  ],
  fields: [
    defineField({ name: "name", title: "Nome", type: "string", group: "card", validation: (r) => r.required() }),
    defineField({
      name: "slug", title: "Endereço", type: "slug", group: "card",
      options: { source: "name", maxLength: 48 },
      description: "Parte final do link: /marcas/endereco",
      validation: (r) => r.required(),
    }),
    defineField({ name: "cover", title: "Capa do card", type: "picture", group: "card", validation: (r) => r.required() }),
    defineField({ name: "tagline", title: "Resumo", type: "localeString", group: "card", description: "Uma linha sobre o trabalho (aparece no compartilhamento)." }),
    defineField({
      name: "sections", title: "Seções da página", type: "array", group: "page",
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
    }),
  ],
  preview: { select: { title: "name", media: "cover", subtitle: "tagline.pt" } },
});

export const brandsPage = defineType({
  name: "brandsPage",
  title: "Página Marcas",
  type: "document",
  icon: StackIcon,
  fields: [
    defineField({ name: "lead", title: "Texto de abertura", type: "localeText" }),
    defineField({
      name: "brands", title: "Marcas (ordem dos cards)", type: "array",
      of: [{ type: "reference", to: [{ type: "brand" }] }],
      description: "Só aparecem no site as marcas que estiverem nesta lista. Arraste pra mudar a ordem.",
    }),
  ],
  preview: { prepare: () => ({ title: "Página Marcas" }) },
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
    defineField({ name: "projects", title: "Projetos", type: "array", of: [{ type: "project" }], description: "Arraste pra mudar a ordem." }),
  ],
  preview: { prepare: () => ({ title: "Página Produto" }) },
});

export const designPage = defineType({
  name: "designPage",
  title: "Página Design",
  type: "document",
  icon: BookIcon,
  fields: [
    defineField({ name: "lead", title: "Texto de abertura", type: "localeText" }),
    defineField({ name: "projects", title: "Projetos", type: "array", of: [{ type: "project" }], description: "Arraste pra mudar a ordem." }),
  ],
  preview: { prepare: () => ({ title: "Página Design" }) },
});

export const tag = defineType({
  name: "tag",
  title: "Tag",
  type: "document",
  icon: TagIcon,
  fields: [defineField({ name: "name", title: "Nome", type: "localeString", validation: (r) => r.required() })],
  preview: { select: { title: "name.pt", subtitle: "name.en" } },
});

export const documents = [settings, brand, brandsPage, productPage, designPage, tag];
export const SINGLETONS = ["settings", "brandsPage", "productPage", "designPage"];
