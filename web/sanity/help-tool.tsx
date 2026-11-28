import { HelpCircleIcon } from "@sanity/icons/HelpCircle";
import type { Tool } from "sanity";

// Aba "Ajuda" no topo do admin: abre o guia (/ajuda/) sem sair do admin
function HelpView() {
  return (
    <iframe
      src="/ajuda/"
      title="Guia do admin"
      style={{ border: 0, width: "100%", height: "100%", display: "block" }}
    />
  );
}

export const helpTool: Tool = {
  name: "ajuda",
  title: "Ajuda",
  icon: HelpCircleIcon,
  component: HelpView,
};
