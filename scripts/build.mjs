import { cp, mkdir, rm } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outputDirectory = resolve(projectRoot, "dist");

await rm(outputDirectory, { recursive: true, force: true });
await mkdir(outputDirectory, { recursive: true });
await cp(resolve(projectRoot, "index.html"), resolve(outputDirectory, "index.html"));
await cp(resolve(projectRoot, "favicon.svg"), resolve(outputDirectory, "favicon.svg"));
await cp(resolve(projectRoot, "styles.css"), resolve(outputDirectory, "styles.css"));
await cp(resolve(projectRoot, "src"), resolve(outputDirectory, "src"), { recursive: true });

console.log("Built static site in dist/.");
