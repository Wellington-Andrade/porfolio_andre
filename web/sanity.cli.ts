import { defineCliConfig } from "sanity/cli";

// Usado pelos comandos `npx sanity ...` (login, dataset import, schema validate)
export default defineCliConfig({
  api: {
    projectId: process.env.PUBLIC_SANITY_PROJECT_ID,
    dataset: process.env.PUBLIC_SANITY_DATASET || "production",
  },
});
