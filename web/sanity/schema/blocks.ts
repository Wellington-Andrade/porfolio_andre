import { defineField, defineType } from "sanity";
import { BlockContentIcon } from "@sanity/icons/BlockContent";
import { ImageIcon } from "@sanity/icons/Image";
import { ImagesIcon } from "@sanity/icons/Images";
import { TextIcon } from "@sanity/icons/Text";
import { ThLargeIcon } from "@sanity/icons/ThLarge";
import { SplitHorizontalIcon } from "@sanity/icons/SplitHorizontal";
import { UsersIcon } from "@sanity/icons/Users";
import { StarIcon } from "@sanity/icons/Star";

/*
 * Templates de seção das páginas de marca.
 * Cada um tem poucas opções de propósito: qualquer combinação continua com a cara do site.
 * Os nomes e descrições aparecem no botão "Adicionar seção" do admin.
 */

const eyebrow = defineField({ name: "eyebrow", title: "Linha de cima (pequena)", type: "localeString", description: "Ex.: Farmers League · SS/FW25" });
const lead = defineField({ name: "text", title: "Texto", type: "localeText" });
const pt = (v?: { pt?: string }) => v?.pt || "";

export const heroLogo = defineType({
  name: "heroLogo",
  title: "Abertura com logo",
  description: "Logo recortado (PNG transparente) no lugar do título, sobre uma foto. Sem foto, fica centralizado no preto.",
  type: "object",
  icon: StarIcon,
  fields: [
    defineField({
      name: "logo", title: "Logo (PNG transparente)", type: "picture", validation: (r) => r.required(),
      description: "Aparece grande no lugar do título. Use PNG com fundo transparente — uma foto comum aparece como um retângulo. Funciona melhor com logo largo e baixo (tipo o PIET). Largura máxima 760px; altura máxima de meia tela.",
    }),
    defineField({ name: "background", title: "Foto de fundo", type: "picture", description: "Opcional. Fica escurecida atrás do logo, ocupando a tela toda. Sem foto, o logo fica centralizado no preto." }),
    eyebrow,
    lead,
  ],
  preview: {
    // miniatura: a foto de fundo (o logo cortado num quadradinho fica irreconhecível)
    select: { bg: "background", logo: "logo", e: "eyebrow" },
    prepare: ({ bg, logo, e }) => ({ title: "Abertura com logo", subtitle: pt(e) || "Logo como título", media: bg || logo }),
  },
});

export const heroTitle = defineType({
  name: "heroTitle",
  title: "Abertura com título",
  description: "Título grande em texto. Com foto: alinhado à esquerda sobre ela. Sem foto: centralizado no preto.",
  type: "object",
  icon: BlockContentIcon,
  fields: [
    defineField({ name: "title", title: "Título", type: "localeString", description: "Se ficar vazio, usa o nome da marca." }),
    defineField({ name: "background", title: "Foto de fundo", type: "picture", description: "Opcional." }),
    eyebrow,
    lead,
  ],
  preview: {
    select: { t: "title", media: "background" },
    prepare: ({ t, media }) => ({ title: "Abertura com título", subtitle: pt(t), media }),
  },
});

export const heroImage = defineType({
  name: "heroImage",
  title: "Abertura só com imagem",
  description: "Uma imagem inteira no topo, sem texto por cima (bom pra páginas já diagramadas).",
  type: "object",
  icon: ImageIcon,
  fields: [defineField({ name: "image", title: "Imagem", type: "picture", validation: (r) => r.required() })],
  preview: { select: { media: "image" }, prepare: ({ media }) => ({ title: "Abertura só com imagem", media }) },
});

export const textBlock = defineType({
  name: "textBlock",
  title: "Texto",
  description: "Título + parágrafo. Pode ser alinhado à esquerda ou centralizado.",
  type: "object",
  icon: TextIcon,
  fields: [
    defineField({
      name: "align", title: "Alinhamento", type: "string", initialValue: "left",
      options: { list: [{ title: "Esquerda", value: "left" }, { title: "Centralizado", value: "center" }], layout: "radio", direction: "horizontal" },
    }),
    eyebrow,
    defineField({ name: "title", title: "Título", type: "localeString" }),
    lead,
  ],
  preview: {
    select: { t: "title", a: "align" },
    prepare: ({ t, a }) => ({ title: pt(t) || "Texto", subtitle: a === "center" ? "Texto · centralizado" : "Texto" }),
  },
});

export const fullImage = defineType({
  name: "fullImage",
  title: "Imagem inteira",
  description: "Uma imagem de ponta a ponta da tela, com legenda opcional.",
  type: "object",
  icon: ImageIcon,
  fields: [
    defineField({ name: "image", title: "Imagem", type: "picture", validation: (r) => r.required() }),
    defineField({ name: "caption", title: "Legenda", type: "localeString" }),
  ],
  preview: {
    select: { media: "image", c: "caption" },
    prepare: ({ media, c }) => ({ title: pt(c) || "Imagem inteira", subtitle: pt(c) ? "Imagem inteira" : "", media }),
  },
});

export const imageGrid = defineType({
  name: "imageGrid",
  title: "Grade de imagens",
  description: "Cards em 2, 3 ou 4 colunas. Pode ter foto de fundo (como os pôsteres da Piet) ou fundo claro (bom pra logos).",
  type: "object",
  icon: ThLargeIcon,
  fields: [
    defineField({ name: "title", title: "Título", type: "localeString", description: "Opcional." }),
    defineField({
      name: "images", title: "Imagens", type: "array", of: [{ type: "picture" }],
      options: { layout: "grid" }, validation: (r) => r.min(1),
    }),
    defineField({
      name: "columns", title: "Colunas", type: "number", initialValue: 3,
      options: { list: [2, 3, 4], layout: "radio", direction: "horizontal" },
      description: "No celular vira no máximo 2.",
    }),
    defineField({
      name: "ratio", title: "Formato dos cards", type: "string", initialValue: "portrait",
      options: {
        list: [
          { title: "Retrato (4:5)", value: "portrait" },
          { title: "Quadrado", value: "square" },
          { title: "Paisagem (16:10)", value: "landscape" },
          { title: "Alto (lookbook)", value: "tall" },
        ],
        layout: "radio",
      },
    }),
    defineField({ name: "background", title: "Foto de fundo", type: "picture", description: "Opcional. Fica escurecida atrás dos cards." }),
    defineField({ name: "light", title: "Fundo claro", type: "boolean", initialValue: false, description: "Cards brancos com a imagem inteira (sem cortar). Bom pra logos." }),
  ],
  preview: {
    // (a miniatura não consegue contar itens de uma lista, então mostra só as colunas)
    select: { t: "title", media: "images.0", c: "columns", light: "light" },
    prepare: ({ t, media, c, light }) => ({ title: pt(t) || "Grade de imagens", subtitle: `Grade · ${c || 3} colunas${light ? " · fundo claro" : ""}`, media }),
  },
});

export const imagePair = defineType({
  name: "imagePair",
  title: "Dupla de imagens",
  description: "Duas imagens lado a lado (no celular, uma embaixo da outra).",
  type: "object",
  icon: ImagesIcon,
  fields: [
    defineField({ name: "left", title: "Imagem da esquerda", type: "picture", validation: (r) => r.required() }),
    defineField({ name: "right", title: "Imagem da direita", type: "picture", validation: (r) => r.required() }),
    defineField({ name: "caption", title: "Legenda", type: "localeString" }),
  ],
  preview: {
    select: { media: "left", c: "caption" },
    prepare: ({ media, c }) => ({ title: pt(c) || "Dupla de imagens", subtitle: "Dupla", media }),
  },
});

export const imageText = defineType({
  name: "imageText",
  title: "Imagem + texto",
  description: "Imagem de um lado, texto do outro.",
  type: "object",
  icon: SplitHorizontalIcon,
  fields: [
    defineField({ name: "image", title: "Imagem", type: "picture", validation: (r) => r.required() }),
    defineField({
      name: "side", title: "Imagem de que lado?", type: "string", initialValue: "left",
      options: { list: [{ title: "Esquerda", value: "left" }, { title: "Direita", value: "right" }], layout: "radio", direction: "horizontal" },
    }),
    eyebrow,
    defineField({ name: "title", title: "Título", type: "localeString" }),
    lead,
  ],
  preview: {
    select: { t: "title", media: "image" },
    prepare: ({ t, media }) => ({ title: pt(t) || "Imagem + texto", subtitle: "Imagem + texto", media }),
  },
});

export const credits = defineType({
  name: "credits",
  title: "Créditos",
  description: "Lista de função e nome (ex.: Direção criativa — Fulano).",
  type: "object",
  icon: UsersIcon,
  fields: [
    defineField({ name: "title", title: "Título", type: "localeString", description: "Opcional. Ex.: Créditos" }),
    defineField({
      name: "items", title: "Linhas", type: "array",
      of: [{
        type: "object", name: "credit",
        fields: [
          defineField({ name: "role", title: "Função", type: "localeString" }),
          defineField({ name: "name", title: "Nome", type: "string" }),
        ],
        preview: { select: { title: "name", subtitle: "role.pt" } },
      }],
    }),
  ],
  preview: {
    select: { t: "title", first: "items.0.name" },
    prepare: ({ t, first }) => ({ title: pt(t) || "Créditos", subtitle: first ? `Créditos · ${first}…` : "Créditos" }),
  },
});

export const blocks = [heroLogo, heroTitle, heroImage, textBlock, fullImage, imageGrid, imagePair, imageText, credits];
export const blockTypes = blocks.map((b) => ({ type: b.name }));
