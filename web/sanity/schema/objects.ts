import { defineField, defineType } from "sanity";

/* Texto bilíngue: português e inglês lado a lado, na mesma tela. */
export const localeString = defineType({
  name: "localeString",
  title: "Texto (PT / EN)",
  type: "object",
  options: { columns: 2 },
  fields: [
    defineField({ name: "pt", title: "Português", type: "string", description: "Texto principal do site." }),
    defineField({ name: "en", title: "English", type: "string", description: "Se ficar vazio, usa o português." }),
  ],
});

export const localeText = defineType({
  name: "localeText",
  title: "Parágrafo (PT / EN)",
  type: "object",
  options: { columns: 2 },
  fields: [
    defineField({ name: "pt", title: "Português", type: "text", rows: 5, description: "Texto principal do site." }),
    defineField({ name: "en", title: "English", type: "text", rows: 5, description: "Se ficar vazio, usa o português." }),
  ],
});

/* Imagem com ponto de interesse (hotspot): o recorte em cards e grades respeita o que importa na foto. */
export const picture = defineType({
  name: "picture",
  title: "Imagem",
  type: "image",
  options: { hotspot: true },
  fields: [
    defineField({
      name: "alt",
      title: "Descrição da imagem",
      type: "string",
      description: "O que aparece na foto, em poucas palavras. Ajuda acessibilidade e Google.",
    }),
  ],
});

export const clientLogo = defineType({
  name: "clientLogo",
  title: "Logo de cliente",
  type: "object",
  fields: [
    defineField({ name: "name", title: "Nome da marca", type: "string", validation: (r) => r.required() }),
    defineField({
      name: "logo",
      title: "Logo",
      type: "picture",
      description: "PNG ou WebP branco com fundo transparente.",
      validation: (r) => r.required(),
    }),
  ],
  preview: { select: { title: "name", media: "logo" } },
});

export const homeTile = defineType({
  name: "homeTile",
  title: "Bloco da home",
  type: "object",
  fields: [
    defineField({ name: "text", title: "Frase curta", type: "localeString" }),
    defineField({
      name: "images",
      title: "Fotos (se alternam sozinhas)",
      type: "array",
      of: [{ type: "picture" }],
      options: { layout: "grid" },
      validation: (r) => r.min(1),
    }),
  ],
});

export const stat = defineType({
  name: "stat",
  title: "Número",
  type: "object",
  fields: [
    defineField({ name: "value", title: "Número", type: "string", description: "Ex.: 600+ (o número sobe animado)", validation: (r) => r.required() }),
    defineField({ name: "label", title: "Legenda", type: "localeString" }),
  ],
  preview: { select: { title: "value", subtitle: "label.pt" } },
});

/* Projeto das páginas Produto e Design: título, texto, tags (viram os filtros) e galeria. */
export const project = defineType({
  name: "project",
  title: "Projeto",
  type: "object",
  fields: [
    defineField({ name: "title", title: "Título", type: "localeString", validation: (r) => r.required() }),
    defineField({ name: "description", title: "Descrição", type: "localeText" }),
    defineField({
      name: "tags",
      title: "Tags (filtros)",
      type: "array",
      of: [{ type: "reference", to: [{ type: "tag" }] }],
    }),
    defineField({
      name: "images",
      title: "Imagens",
      type: "array",
      of: [{ type: "picture" }],
      options: { layout: "grid" },
      description: "1 imagem = largura toda. Várias = grade de 2 colunas.",
      validation: (r) => r.min(1),
    }),
  ],
  preview: {
    select: { title: "title.pt", media: "images.0", tag: "tags.0.name.pt" },
    prepare: ({ title, media, tag }) => ({ title, media, subtitle: tag ? `Projeto · ${tag}` : "Projeto" }),
  },
});

export const objects = [localeString, localeText, picture, clientLogo, homeTile, stat, project];
