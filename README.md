# Merit Singh Suwal — AI & ML Engineer Portfolio

Personal portfolio built with **React + Vite + Tailwind CSS + Framer Motion + WebGL** for [`meritsuwal.com.np`](https://meritsuwal.com.np).

## Architecture & Single Source of Truth
- **`src/`** is the primary source of truth for production deployment on **Cloudflare Pages** (Cloudflare runs `npm run build` automatically on every GitHub push — no local Node.js required).
- **`preview.html`** is a zero-install standalone browser preview for local review without Node.js. Once deployed via Cloudflare Pages, maintain `src/` directly so both never drift.

## Pre-Deployment Checklist (2 Quick Steps)
1. **Add Your Resume PDF:** Drop your latest resume at `public/resume.pdf` (all `Resume ↗` buttons in the Hero, Menu, and Footer automatically link to `/resume.pdf`).
2. **Activate Direct Contact Form:** The Contact modal posts directly to `https://formsubmit.co/ajax/meritssuwal@gmail.com` (with one-click **Copy Email** and **Open in Gmail ↗** fallbacks). Submit one test message after deploying and click FormSubmit's one-time confirmation email, or swap `PROFILE.contactEndpoint` in `src/data/profile.js` to a Web3Forms / Formspree / Cloudflare Pages Function endpoint.

## Deploying Free on Cloudflare Pages
1. Push the `portfolio/` folder to a GitHub repository.
2. In Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
3. Build settings:
   - **Framework preset:** `Vite`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. Attach your custom domain `meritsuwal.com.np` under **Custom domains**.

## Direct Project Share Links
Every Case Study has a shareable URL hash that works with browser Back/Forward navigation:
- `https://meritsuwal.com.np/#project/invigilate-aips`
- `https://meritsuwal.com.np/#project/icrt`
- `https://meritsuwal.com.np/#project/minigpt-scratch`
- `https://meritsuwal.com.np/#project/sasrec-recommender`
- `https://meritsuwal.com.np/#project/news-summarizer`
- `https://meritsuwal.com.np/#project/heart-disease-ml`
