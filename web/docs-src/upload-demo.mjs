// Sobe as imagens da marca fictícia MAREZ pra biblioteca do Sanity (usa o login do `npx sanity login`)
import { getCliClient } from "sanity/cli";
import { createReadStream, readdirSync } from "node:fs";
import { join } from "node:path";
const client = getCliClient({ apiVersion: "2025-02-19" });
const dir = join(process.cwd(), "docs-src", "demo");
for (const f of readdirSync(dir).sort().reverse()) {
  const a = await client.assets.upload("image", createReadStream(join(dir, f)), { filename: f, title: "Exemplo do guia — MAREZ (marca fictícia)" });
  console.log(f, "->", a._id);
}
