import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const workflow = await readFile(new URL("../.github/workflows/deploy.yml", import.meta.url), "utf8");
const packageJson = JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8"));
const html = await readFile(new URL("../index.html", import.meta.url), "utf8");

test("Pages workflow tests and builds on main before deploying the dist artifact", () => {
  assert.match(workflow, /branches:\s*\n\s+- main/);
  assert.match(workflow, /run: npm test/);
  assert.match(workflow, /run: npm run build/);
  assert.match(workflow, /actions\/upload-pages-artifact@v4[\s\S]*?path: dist/);
  assert.match(workflow, /actions\/deploy-pages@v4/);
  assert.equal(packageJson.scripts.build, "node scripts/build.mjs");
});

test("Pages assets use relative URLs for repository subpaths", () => {
  assert.match(html, /href="\.\/styles\.css"/);
  assert.match(html, /src="\.\/src\/app\.js"/);
});
