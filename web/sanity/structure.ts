import type { StructureResolver } from "sanity/structure";
import { CogIcon } from "@sanity/icons/Cog";
import { DocumentsIcon } from "@sanity/icons/Documents";
import { BookIcon } from "@sanity/icons/Book";
import { ColorWheelIcon } from "@sanity/icons/ColorWheel";
import { ProjectsIcon } from "@sanity/icons/Projects";

// Menu lateral do admin, na ordem em que o site aparece
const single = (S: Parameters<StructureResolver>[0], id: string, title: string, icon: any) =>
  S.listItem().title(title).icon(icon).id(id).child(S.document().schemaType(id).documentId(id).title(title));

export const structure: StructureResolver = (S) =>
  S.list()
    .title("Conteúdo")
    .items([
      single(S, "settings", "Geral e Home", CogIcon),
      S.divider(),
      single(S, "designPage", "Página Design", BookIcon),
      single(S, "productPage", "Página Produto", DocumentsIcon),
      S.divider(),
      S.documentTypeListItem("brand").title("Marcas").icon(ColorWheelIcon)
        .child(S.documentTypeList("brand").title("Marcas").defaultOrdering([{ field: "name", direction: "asc" }])),
      S.documentTypeListItem("work").title("Desfiles e projetos").icon(ProjectsIcon)
        .child(S.documentTypeList("work").title("Desfiles e projetos").defaultOrdering([{ field: "name.pt", direction: "asc" }])),
    ]);
