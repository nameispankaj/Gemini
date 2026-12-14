import test from "node:test";
import assert from "node:assert/strict";
import { checkGeminiReachability, GEMINI_URL } from "../src/diagnostics.js";

test("the connectivity check targets the official Gemini website", async () => {
  let requestedUrl;
  let requestOptions;
  const result = await checkGeminiReachability({
    fetchImpl: async (url, options) => {
      requestedUrl = url;
      requestOptions = options;
      return { type: "opaque" };
    },
  });

  assert.equal(GEMINI_URL, "https://gemini.google.com/");
  assert.equal(requestedUrl, GEMINI_URL);
  assert.equal(requestOptions.method, "HEAD");
  assert.equal(requestOptions.mode, "no-cors");
  assert.equal(requestOptions.credentials, "omit");
  assert.equal(result.status, "available");
});

test("a request timeout is described as possibly blocked, not definitive proof", async () => {
  const result = await checkGeminiReachability({
    timeoutMs: 1,
    fetchImpl: (_url, { signal }) =>
      new Promise((_, reject) => {
        signal.addEventListener(
          "abort",
          () => reject(new DOMException("Request aborted", "AbortError")),
          { once: true },
        );
      }),
  });

  assert.equal(result.status, "possibly-blocked");
  assert.match(result.detail, /temporary delay/i);
});

test("a network error does not claim to identify its cause", async () => {
  const result = await checkGeminiReachability({
    fetchImpl: async () => {
      throw new TypeError("Failed to fetch");
    },
  });

  assert.equal(result.status, "connection-failed");
  assert.match(result.detail, /may be responsible/i);
});

test("unsupported browsers do not attempt a request", async () => {
  const result = await checkGeminiReachability({ fetchImpl: null });
  assert.equal(result.status, "unable-to-determine");
});
