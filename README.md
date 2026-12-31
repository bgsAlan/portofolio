# Bagas Alan Nugroho - Portfolio

Personal portfolio website built with **Next.js 15**, **React 19**, **TypeScript**, and **Tailwind CSS**.

Halo, saya tertarik ke dunia backend & cloud. Sekarang lagi fokus mendalami Go, Linux, Docker, backend, dan DevOps.

- **Live:** [bgsalan.my.id](https://bgsalan.my.id)
- **Location:** Sukoharjo, Jawa Tengah, Indonesia
- **Education:** D3 Teknik Informatika, Universitas Sebelas Maret (2025 - 2028, Expected Graduate)
- **Links:** [GitHub](https://github.com/bgsAlan) | [LinkedIn](https://www.linkedin.com/in/balan911) | [Instagram](https://www.instagram.com/b.alan911/) | [Email](mailto:bagasalan09@gmail.com)

## Running Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

### Optional Environment Variables

Copy `.env.example` to `.env.local` if you want the live GitHub **Activity** heatmap:

```env
GITHUB_TOKEN=your_github_personal_access_token
GITHUB_USERNAME=your_github_username
```

The Spotify player card uses a free `open.spotify.com` embed configured via `spotifyEmbedUrl` in `src/data/data.tsx` (no API key or Spotify Premium required).

### Build & Lint

```bash
npm run build
npm run lint
```

## Updating Content

- Profile bio, projects, experience, tools, links, and Spotify embed: `src/data/data.tsx`
- Hero text, photo (`public/profile.jpg`), and timezone (`Asia/Jakarta`): `src/components/home/hero.tsx`
- Education section and UNS logo (`public/experience/uns-logo.png`): `src/components/home/experience.tsx`
- Site URL: configured as `https://bgsalan.my.id` in `src/app/layout.tsx`, `src/app/robots.ts`, `src/app/sitemap.ts`, `next-sitemap.config.js`, and `src/app/opengraph-image.tsx`

## Attribution & License

This website's source code is based on [`shivy02/portfolio-website`](https://github.com/shivy02/portfolio-website) by **Shivam Patel**, licensed under the **Apache License 2.0**.

- [`LICENSE`](./LICENSE) and [`NOTICE`](./NOTICE) are preserved unmodified as required by Apache 2.0.
- All original personal content, photography, videos, branding, logos, blog posts, and project write-ups from the upstream repository have been removed and replaced with Bagas Alan Nugroho's own content and assets.

### Summary of Modifications (Apache 2.0 Section 4b)

- Replaced theme palette and visual effects with a blue-and-black scheme (`src/app/globals.css`, `src/components/ui/glowing-effect.tsx`, `src/components/ui/spotlight-glow.tsx`, `src/components/ui/background-gradient.tsx`, `src/components/ui/tracing-beam.tsx`, `public/layout/background-ellipse3.svg`).
- Updated hero, profile photo handling, bio, metadata, OG image, navigation, footer, and command palette for Bagas Alan Nugroho (`src/components/home/hero.tsx`, `src/components/layout/navbar.tsx`, `src/components/layout/footer.tsx`, `src/components/command-palette/command-palette.tsx`, `src/app/layout.tsx`, `src/app/opengraph-image.tsx`, `src/components/ui/logo-animation.tsx`).
- Updated dashboard grid, location/globe coordinates to Sukoharjo, tools list to 23 Tabler-icon chips, favorite tool to Golang, GitHub heatmap styling, and switched Spotify card to a static `open.spotify.com` iframe embed (`src/components/home/dashboard.tsx`, `src/components/home/dashboard.module.css`, `src/components/ui/globe.tsx`, `src/components/home/github-heatmap.tsx`, `src/data/data.tsx`).
- Removed the upstream Blog/RSS feature, personal asset folders, Coffees Drank/Hours Coding cards, GitHub star buttons, `animated-name.tsx`, `github-stars` API/hook, and static `public/robots.txt` / `public/sitemap.xml`.
