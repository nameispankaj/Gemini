# Gemini Private Workspace

A lightweight, privacy-conscious launcher and troubleshooting dashboard for the **official Google Gemini website**. This project is independent and is not affiliated with or endorsed by Google.

It does not embed, proxy, or recreate Gemini. The **Open Gemini** link opens `https://gemini.google.com/` directly in a new browser tab, where Google handles sign-in and the Gemini experience. No API key, account credentials, backend, database, analytics, or application-side chat history is used.

## Features and architecture

- Static HTML, CSS, and JavaScript; no runtime dependencies or backend.
- Responsive light, dark, and system theme setting. Theme choice is kept in memory and resets when the page is reloaded.
- Manual, credential-free HTTPS reachability check against Gemini. The check sends a `HEAD` request with browser credentials omitted; it never reads or stores prompts, responses, cookies, or sign-in data.
- Browser support checks and office-network troubleshooting guidance.
- GitHub Actions workflow builds, tests, and deploys the static site to GitHub Pages when changes are pushed to `main`.

The GitHub Pages application is a launcher, not a way around network restrictions. A separate Chrome extension is intentionally not included: the static site meets the launcher requirement without asking users to install an extension or grant browser permissions.

### Embedding and authentication

The app does not use an iframe. Gemini is an independently hosted, authenticated Google service; its security policy may prohibit framing through CSP `frame-ancestors` or `X-Frame-Options`. This workspace could not resolve `gemini.google.com` during implementation, so its live response headers and iframe behavior were **not independently verified** here. No attempt is made to work around framing restrictions. Opening the official site directly leaves authentication to Google's native sign-in flow.

## Requirements

- Node.js 20 or newer and npm (for build, tests, and the optional local preview).
- Python 3 (optional; an alternate static preview server).
- A GitHub repository with GitHub Pages configured to use **GitHub Actions** (for deployment).

## Run locally

```sh
npm ci
npm test
npm run dev
```

Then open `http://localhost:4173`. The development command builds the site into `dist/` and serves it locally. To build without starting the preview:

```sh
npm run build
```

Alternatively, after building, use Python's static server:

```sh
python3 -m http.server 8000 --directory dist
```

Then open `http://localhost:8000`.

## GitHub Pages deployment

1. Push the project to the repository's `main` branch.
2. In **Settings → Pages**, set **Build and deployment → Source** to **GitHub Actions**.
3. The workflow at `.github/workflows/deploy.yml` runs tests, builds the site, and deploys `dist/`. Check the **Actions** tab for deployment status and the Pages URL.

The app uses relative asset paths, so it works at a repository Pages path such as `https://OWNER.github.io/REPOSITORY/` as well as a root or custom-domain Pages site. HTTPS is provided by GitHub Pages. No secrets or API keys are needed.

If deployment fails, check that Pages is set to **GitHub Actions**, the workflow has the `pages: write` and `id-token: write` permissions, and the latest workflow run completed successfully. The action logs show build and deployment errors.

## Network diagnostics and office access

Select **Run diagnostics** to check the loaded application, basic browser APIs, and whether the browser can obtain an HTTPS response from Gemini. The request is made only after you choose to run it.

Browser security intentionally limits what this dashboard can determine:

- A successful probe means a response was received; it does **not** prove Gemini is usable, identify the response, or confirm that sign-in is allowed.
- A timeout is reported as **Possibly blocked**. Other failures are **Connection failed**. Neither result identifies the cause: DNS filtering, routing, firewall rules, proxy authentication, TLS inspection, endpoint security, browser policy, and transient outages can look alike.
- Web pages do not have a general-purpose DNS lookup API. DNS status is therefore **Unable to determine**; the dashboard does not claim to diagnose DNS directly.
- The browser hides cross-origin response details. The app cannot reliably detect a proxy login page, Google account requirements, or a Workspace administrator restriction. Sign-in/access status is **Unable to determine**; check the official Gemini tab for Google-provided messages.
- `navigator.onLine` and a single failed request are not proof that Gemini is blocked.

### What to ask your IT administrator

Share the exact browser error, time, device, and whether the failure occurs before or after Google's sign-in page. Ask IT to check, using its approved tools and policies:

1. Whether the network permits `gemini.google.com` and `accounts.google.com` over HTTPS (port 443).
2. Whether DNS filtering, corporate firewall rules, proxy configuration or authentication, TLS inspection, endpoint security, or Chrome/Edge enterprise policies are preventing the connection.
3. Whether Gemini access is enabled for your organizational unit/account in Google Workspace and whether your account is eligible.
4. Which additional Google hosts and routes the current official Gemini firewall guidance requires. The list can change; IT should use Google's current documentation rather than relying on a copied static allowlist.

Official administrator references:

- [Gemini app firewall settings (Google Workspace)](https://knowledge.workspace.google.com/admin/generative-ai/gemini-app/gemini-app-firewall-settings)
- [Manage access to Gemini features in Workspace services (Google Workspace)](https://support.google.com/a/answer/15698295?hl=en)

Do not disable security controls, install an unapproved proxy/VPN, or route Gemini traffic through another service. Ask IT to make any required access change through approved channels.

## Privacy and browser limitations

- The app has no backend, database, analytics, tracking scripts, or application-side conversation history.
- It does not collect Google credentials, prompts, or Gemini responses. Google sign-in occurs only on Google's website.
- The manual reachability check sends a small `HEAD` request to Gemini without browser credentials. Google and network operators may still observe ordinary connection metadata under their own policies.
- The app does not use `localStorage`, `sessionStorage`, or app-created cookies. The theme selection is temporary and resets on reload.
- Browser history is controlled by Chrome, Edge, or the browser you use. This site cannot prevent or remove history entries.
- Google Account activity and Gemini conversation history are controlled by Google and the settings on your account. This project cannot view, disable, or delete them.
- Incognito/InPrivate can reduce what is saved in local browser history, but does not guarantee anonymity or prevent monitoring by an employer, network operator, Google, or other services.

Use Chrome or Microsoft Edge with JavaScript enabled. The site opens Gemini in a separate tab and does not create a chat UI. If Google requires sign-in, follow Google's native flow. If access is blocked by a managed browser or Workspace policy, contact the administrator; this app cannot override that policy.

## Tests

```sh
npm test
npm run build
```

Tests cover diagnostic outcomes and request privacy, the official launch URL, startup markup, responsive/theme styles, and static build output. They do not test real Google sign-in, Gemini availability, or access from an office network. Those require an authorized real browser and network.

## Project layout

```text
.
├── .github/workflows/deploy.yml
├── index.html
├── package.json
├── scripts/
│   ├── build.mjs
│   └── serve.mjs
├── src/
│   ├── app.js
│   └── diagnostics.js
├── styles.css
└── tests/
    ├── app.test.js
    └── diagnostics.test.js
```
