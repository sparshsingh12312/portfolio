# Sparsh Singh — Portfolio

Personal portfolio of **Sparsh Singh**, Aspiring AI Engineer (Pune, Maharashtra, India).

Built with Vite, React, TypeScript and Tailwind CSS v4, with a liquid-glass UI, GSAP + ScrollTrigger animation, Lenis smooth scroll, Framer Motion and a react-three-fiber hero scene.

## Quick start

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # type-check + production build into dist/
npm run preview   # serve the production build locally
```

Requires Node.js 20 or newer.

## Editing content

Every piece of text on the site lives in **`src/data/content.ts`**: profile, about, skills, contributions, projects, education, achievements and contact details. Edit that file and every section updates.

Fields still marked `TODO(verify)` or `TODO(date)` are placeholders for information only you can confirm. They show on the page as small amber tags until you replace them.

### Files to add to `public/`

| File | Used by |
| --- | --- |
| `public/resume.pdf` | Resume buttons in the navbar and hero |
| `public/certificates/hacktoberfest-2026.png` | Hacktoberfest thumbnail and its Verify link |
| `public/certificates/portfolio-design-hackathon-2026.png` | Portfolio Design Hackathon thumbnail |
| `public/certificates/ragnarok-tantrafiesta-26.png` | RAGNAROK thumbnail |

If a certificate image is missing, the card shows a "Certificate image not added yet" panel instead of a broken image. If your files use other names or formats, update the paths in `achievements` in `content.ts`.

## Project structure

```
src/
  data/content.ts         all site content
  sections/               Navbar, Hero, About, Skills, Contributions, Projects, Education, Contact, Footer
  components/             Intro (animated character), Cursor, HeroScene (3D), ThemeToggle, effects, ui
  lib/                    motion helpers (GSAP/ScrollTrigger), Lenis setup, theme switching
  index.css               theme tokens + liquid-glass utilities (glass, well, card, chip, btn-*)
public/                   favicon, og-image.png, robots.txt, resume and certificates
```

## Accessibility and motion

- Every external link opens in a new tab with `rel="noopener noreferrer"`.
- Visible keyboard focus rings, a "Skip to content" link, alt text on images and labels on icon-only buttons.
- `prefers-reduced-motion` turns off smooth scroll, the custom cursor, the 3D scene and scroll animations; the intro becomes a simple fade.
- On phones the cursor, tilt, magnetic and parallax effects are off, and the glass blur and 3D scene are lighter.

## Deploy to Vercel

### Option A — from GitHub (recommended)

1. Push this folder to a GitHub repository:
   ```bash
   git init
   git add .
   git commit -m "Portfolio"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<repo-name>.git
   git push -u origin main
   ```
2. Go to [vercel.com/new](https://vercel.com/new), sign in with GitHub and **Import** the repository.
3. Vercel detects **Vite** automatically. Check the settings:
   - Framework Preset: **Vite**
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Install Command: `npm install`
4. Click **Deploy**. Your site will be live at `https://<project-name>.vercel.app`.
5. Set the public URL so the Open Graph preview image and canonical link are absolute:
   - Project → **Settings → Environment Variables** → add `VITE_SITE_URL` = `https://<project-name>.vercel.app` (no trailing slash).
   - Redeploy (Deployments → ⋯ → **Redeploy**).
6. Optional: add a custom domain under **Settings → Domains**, then update `VITE_SITE_URL` to it and redeploy.

Every later `git push` to `main` redeploys automatically; pull requests get preview URLs.

### Option B — Vercel CLI

```bash
npm i -g vercel
vercel            # first run links the project and makes a preview deploy
vercel --prod     # production deploy
```

Set `VITE_SITE_URL` with `vercel env add VITE_SITE_URL production`, then run `vercel --prod` again.

### Check the share preview

After deploying, paste your URL into a link-preview checker such as [opengraph.xyz](https://www.opengraph.xyz/) or LinkedIn's [Post Inspector](https://www.linkedin.com/post-inspector/) to confirm the title, description and image.
