# NeuroNest — Cognitive Companion Prototype

A mobile-first (393 × 852 px) interactive web prototype for **NeuroNest**, an AI-powered cognitive companion for knowledge workers. Built with zero build dependencies using semantic HTML, CSS, and vanilla JavaScript.

> **Prototype Note:** All biometric, calendar, and cognitive rhythm values are realistic sample data for interactive demonstration only.

## Screens Included

1. **Onboarding Welcome** — Brand identity, tagline, and setup entry.
2. **Permissions Setup** — Simulated Wearable (required), Calendar, and Notifications connections with loading states and gated `Continue` button.
3. **Cognitive Dashboard** — Score gauge (`72 · DRIFT`), daily rhythm sparkline, AI recommendation card with 3 interventions, upcoming calendar event, and post-session completion banner.
4. **Box Breathing Intervention** — Full-screen animated 4s inhale / 4s hold / 4s exhale circle, phase countdown, cycle progress, pause/resume, and End Session flow.
5. **Weekly Insights** — 3 summary cards, interactive 7×4 cognitive heatmap with live tooltips, AI narrative insight, 3 recommendations, and confirmation modal.

## Preview & Test Locally

```powershell
python -m http.server 4173 --directory .
```

Then open `http://localhost:4173/` in your browser (or use DevTools Device Toolbar set to **iPhone 14 Pro — 393 × 852**).

## Publish as a Shareable URL

Because this prototype is static (`index.html`, `styles.css`, `app.js`), you can publish it in under a minute without any build step:

- **Netlify Drop:** Drag and drop the `neuronest` folder onto https://app.netlify.com/drop to get an instant `https://...netlify.app` link.
- **GitHub Pages:** Push this folder to a GitHub repository and enable **Settings → Pages → Deploy from a branch (`main` / root)**.
- **Cloudflare Pages / Vercel:** Connect the repository or upload the folder with **no build command** and output directory `.`.
