import type { StructureResolver } from "sanity/structure";
import { CogIcon } from "@sanity/icons/Cog";
import { StackIcon } from "@sanity/icons/Stack";
import { DocumentsIcon } from "@sanity/icons/Documents";
import { BookIcon } from "@sanity/icons/Book";
import { ColorWheelIcon } from "@sanity/icons/ColorWheel";
import { TagIcon } from "@sanity/icons/Tag";

// Menu lateral do admin, na ordem em que o site aparece
const single = (S: Parameters<StructureResolver>[0], id: string, title: string, icon: any) =>
  S.listItem().title(title).icon(icon).id(id).child(S.document().schemaType(id).documentId(id).title(title));

export const structure: StructureResolver = (S) =>
  S.list()
    .title("Conteúdo")
    .items([
      single(S, "settings", "Geral e Home", CogIcon),
      S.divider(),
      single(S, "brandsPage", "Página Marcas", StackIcon),
      S.documentTypeListItem("brand").title("Marcas").icon(ColorWheelIcon),
      S.divider(),
      single(S, "productPage", "Produto", DocumentsIcon),
      single(S, "designPage", "Design", BookIcon),
      S.divider(),
      S.documentTypeListItem("tag").title("Tags (filtros)").icon(TagIcon),
    ]);
