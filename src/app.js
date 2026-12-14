import { checkGeminiReachability } from "./diagnostics.js";

const themeButtons = [...document.querySelectorAll("[data-theme-choice]")];
const diagnosticButton = document.querySelector("[data-run-diagnostics]");
let selectedTheme = "system";

function systemTheme() {
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function applyTheme(theme) {
  selectedTheme = theme;
  document.documentElement.dataset.theme = theme === "system" ? systemTheme() : theme;

  for (const button of themeButtons) {
    button.setAttribute("aria-pressed", String(button.dataset.themeChoice === theme));
  }
}

function setStatus(name, status, label, detail) {
  const statusElement = document.querySelector(`[data-status="${name}"]`);
  statusElement.textContent = label;
  statusElement.dataset.state = status;

  const detailElement = document.querySelector(`[data-detail="${name}"]`);
  if (detailElement && detail) {
    detailElement.textContent = detail;
  }
}

function checkBrowserSupport() {
  const supported =
    typeof window.fetch === "function" &&
    typeof window.AbortController === "function" &&
    typeof window.open === "function";

  setStatus(
    "browser",
    supported ? "available" : "unable-to-determine",
    supported ? "Compatible" : "Limited support",
    supported
      ? "Required browser features are available. Chrome and Edge are supported."
      : "Use a current version of Chrome or Microsoft Edge.",
  );
}

async function runDiagnostics() {
  diagnosticButton.disabled = true;
  diagnosticButton.textContent = "Checking…";
  setStatus("gemini", "checking", "Checking", "Sending a credential-free HTTPS request.");

  try {
    const result = await checkGeminiReachability();
    const labels = {
      available: "Available",
      "connection-failed": "Connection failed",
      "possibly-blocked": "Possibly blocked",
      "unable-to-determine": "Unable to determine",
    };
    setStatus("gemini", result.status, labels[result.status], result.detail);
  } finally {
    diagnosticButton.disabled = false;
    diagnosticButton.textContent = "Run diagnostics";
  }
}

for (const button of themeButtons) {
  button.addEventListener("click", () => applyTheme(button.dataset.themeChoice));
}

window.matchMedia?.("(prefers-color-scheme: dark)").addEventListener("change", () => {
  if (selectedTheme === "system") {
    applyTheme("system");
  }
});

diagnosticButton.addEventListener("click", runDiagnostics);
applyTheme("system");
checkBrowserSupport();
