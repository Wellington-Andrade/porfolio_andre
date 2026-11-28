// Prepara a importação do conteúdo atual pro Sanity.
// Lê content/seed.json e gera .migration/import.ndjson, onde cada imagem vira um
// "_sanityAsset" apontando pro arquivo em public/ (o importador sobe as imagens sozinho).
//
// Uso (depois de configurar o .env com o projeto do Sanity e fazer `npx sanity login`):
//   npm run migrate
//   npx sanity dataset import .migration/import.ndjson --dataset production --replace
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const docs = JSON.parse(readFileSync(join(root, "content", "seed.json"), "utf8"));

let images = 0;
const convert = (v) => {
  if (Array.isArray(v)) return v.map(convert);
  if (v && typeof v === "object") {
    if (v._local) {
      images++;
      const { _local, _w, _h, ...rest } = v;
      return { ...rest, _sanityAsset: "image@" + pathToFileURL(join(root, "public", _local)).href };
    }
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, convert(x)]));
  }
  return v;
};

mkdirSync(join(root, ".migration"), { recursive: true });
const out = docs.map((d) => JSON.stringify(convert(d))).join("\n") + "\n";
writeFileSync(join(root, ".migration", "import.ndjson"), out);
console.log(`.migration/import.ndjson: ${docs.length} documentos, ${images} referências de imagem`);
console.log("Agora: npx sanity dataset import .migration/import.ndjson --dataset production --replace");
