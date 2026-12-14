export const GEMINI_URL = "https://gemini.google.com/";

export async function checkGeminiReachability({
  fetchImpl = globalThis.fetch,
  timeoutMs = 8000,
} = {}) {
  if (typeof fetchImpl !== "function" || typeof AbortController === "undefined") {
    return {
      status: "unable-to-determine",
      detail: "This browser does not support the features needed for a safe connection check.",
    };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    await fetchImpl(GEMINI_URL, {
      method: "HEAD",
      mode: "no-cors",
      credentials: "omit",
      cache: "no-store",
      redirect: "follow",
      signal: controller.signal,
    });

    return {
      status: "available",
      detail:
        "The browser received a response. Its contents are hidden, so this does not confirm Gemini or sign-in access.",
    };
  } catch (error) {
    if (error?.name === "AbortError") {
      return {
        status: "possibly-blocked",
        detail:
          "The request timed out. A network restriction is possible, but a temporary delay can look the same.",
      };
    }

    return {
      status: "connection-failed",
      detail:
        "The browser could not complete the request. DNS, firewall, proxy, TLS, browser policy, or a temporary outage may be responsible.",
    };
  } finally {
    clearTimeout(timeout);
  }
}
