// Publicação na Cloudflare (Workers) com o OpenNext. A Vercel ignora este arquivo.
import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

export default {
  ...defineCloudflareConfig({ incrementalCache: staticAssetsIncrementalCache }),
  // De propósito sem "npm run build": aquele comando também altera as tabelas do banco (db:setup).
  buildCommand: "npx prisma generate && npx next build",
};
