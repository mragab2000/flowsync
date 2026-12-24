# FlowSync

A frontend-only project management product. Every project is drawn as a line with stops, so a team can see what is moving, what is stuck and what comes next.

FlowSync is a design and frontend concept by Mahmoud Ragab. It has no backend, no accounts and no payments. People, companies and figures are sample data, and every change is saved in the visitor's browser with Local Storage.

## What is inside

- **Website:** home, features, pricing, about, contact, blog with six articles, FAQ and a 404 page
- **App:** overview, projects, tasks, board, calendar, team, analytics, activity, notifications and settings
- **Projects:** create, edit, duplicate, delete with undo, search, filter, status, deadlines, team, stops and progress
- **Tasks:** drag and drop by mouse, touch or keyboard, priorities, due dates, tags, comments and shareable links
- **Everywhere:** light and dark themes, search with `/`, new task with `N`, responsive from 360 px

## Built with

Next.js (static export), React, TypeScript, Tailwind CSS, Framer Motion, Lucide icons, Zustand for Local Storage state and dnd-kit for accessible dragging.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # static site in ./out
```

## Deploy

The site is static, so any host works. On Vercel or Netlify, import the repository and deploy. No settings or environment variables are needed.

Optional variables for other hosts:

| Variable | Use |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Full address of the site, used in the sitemap and share images |
| `NEXT_PUBLIC_BASE_PATH` | Sub-path, for example `/flowsync` on GitHub Pages |

The live site on GitHub Pages is the built version on the `gh-pages` branch, made with:

```bash
NEXT_PUBLIC_BASE_PATH=/flowsync NEXT_PUBLIC_SITE_URL=https://mragab2000.github.io npm run build
```

## Structure

```
src/app/(site)      public pages
src/app/app         app pages
src/components/app  app screens, forms and shell
src/components/site website sections and live previews
src/lib             types, sample data, store, theme and content
```
