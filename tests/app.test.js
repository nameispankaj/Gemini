import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
const app = await readFile(new URL("../src/app.js", import.meta.url), "utf8");
const diagnostics = await readFile(new URL("../src/diagnostics.js", import.meta.url), "utf8");
const styles = await readFile(new URL("../styles.css", import.meta.url), "utf8");

test("the application starts with a working official Gemini launch link", () => {
  assert.match(html, /<title>Gemini Private Workspace<\/title>/);
  assert.match(html, /href="https:\/\/gemini\.google\.com\/"/);
  assert.match(html, /target="_blank"[\s\S]*rel="noopener noreferrer"/);
  assert.match(html, /data-run-diagnostics/);
});

test("the app does not embed Gemini or implement a chat form", () => {
  assert.doesNotMatch(html, /<iframe\b|<form\b|<textarea\b/i);
  assert.doesNotMatch(`${app}\n${diagnostics}`, /localStorage|sessionStorage|document\.cookie/i);
  assert.doesNotMatch(`${html}\n${app}`, /google-analytics|googletagmanager|<input\b/i);
});

test("privacy information describes browser and Google history limitations", () => {
  assert.match(html, /Browser history is controlled by your browser/);
  assert.match(html, /Google Account activity and Gemini history are controlled by Google/);
  assert.match(html, /does not guarantee anonymity/i);
  assert.match(html, /not an official Google product/i);
});

test("the interface includes responsive layouts, themes, and reduced-motion support", () => {
  assert.match(styles, /@media\s*\(max-width:\s*720px\)/);
  assert.match(styles, /@media\s*\(max-width:\s*460px\)/);
  assert.match(styles, /data-theme="dark"/);
  assert.match(styles, /prefers-reduced-motion:\s*reduce/);
  assert.match(html, /data-theme-choice="light"/);
  assert.match(html, /data-theme-choice="dark"/);
});
