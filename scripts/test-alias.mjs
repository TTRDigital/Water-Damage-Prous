// `npm test`: lets Node load the app's "@/..." imports (tsconfig paths) when a test imports app code directly.
import { register } from "node:module";
import { pathToFileURL } from "node:url";

const root = pathToFileURL(process.cwd() + "/").href;
const hook = `
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
const root = ${JSON.stringify(root)};
export async function resolve(spec, ctx, next) {
  if (spec.startsWith("@/")) {
    for (const ext of [".ts", ".tsx", "/index.ts"]) {
      const url = new URL(spec.slice(2) + ext, root).href;
      if (existsSync(fileURLToPath(url))) return next(url, ctx);
    }
  }
  return next(spec, ctx);
}`;
register("data:text/javascript," + encodeURIComponent(hook));
