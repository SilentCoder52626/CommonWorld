# CommonWorld

My personal portfolio website, with **DevPrep** (an interview preparation app) included at `/devprep`.

| Path | App | Stack |
|---|---|---|
| `/` | Portfolio | Vue 3, Bootstrap, Vite 8 |
| `/devprep/` | DevPrep: read and practise Senior .NET, React, SQL and JS/TS interview questions | React 19, TypeScript, Tailwind CSS, Vite 8 |

Both apps are in this one repository and deploy together as a single Netlify site. Visitors open DevPrep from the **DevPrep** item in the portfolio menu, and return with the **Portfolio** link in DevPrep's top bar.

## Getting started

Requires **Node 20.19+** (Node 22 recommended).

```sh
npm install        # also installs DevPrep's dependencies (devprep/)
npm run dev        # one dev server for both apps
```

- Portfolio: http://localhost:5173/
- DevPrep: http://localhost:5173/devprep/

Both apps hot-reload. Each time `npm run dev` starts, it regenerates DevPrep's content from its Markdown files.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Starts the dev server for the portfolio and DevPrep together |
| `npm run build` | Builds the portfolio into `dist/` and DevPrep into `dist/devprep/` |
| `npm run build:devprep` | Rebuilds only DevPrep into `dist/devprep/` |
| `npm run preview` | Serves `dist/` locally (deep links under `/devprep` only work on Netlify, see below) |

## Project structure

```
CommonWorld/
├── config.json          Portfolio content: name, services, skills, experience, links
├── index.html           Portfolio entry page
├── src/                 Portfolio (Vue) source
│   ├── views/Themes/    HomeView.vue (Theme1, includes the nav menu) and Theme2.vue
│   └── assets/          CSS, fonts, images, scripts
├── devprep/             DevPrep app, a separate React project with its own package.json
│   ├── content/         Interview question and answer Markdown files
│   ├── scripts/         Markdown to JSON content builder
│   ├── src/             React source
│   └── README.md        DevPrep details (content format, architecture)
├── vite.config.mjs      Portfolio build; in dev, also serves DevPrep at /devprep
└── netlify.toml         Netlify build settings and redirects
```

## Editing content

**Portfolio:** edit [`config.json`](config.json). Main fields:

- `Theme`: `"Theme1"` (the full portfolio; `Theme2` is a placeholder)
- `PersonalInformation`: name, designation, address, description, resume and photo links
- `ServiceInformation`, `EducationInformation`, `ExperienceInformation`, `SkillInformation`: the page sections
- `GithubUserName`, `GithubProjectContToShow`: GitHub repositories shown in the Work section
- `DevToUserName`: dev.to posts shown in the Blog section (the Blog menu item is hidden when empty)
- Social links and `ContactMeEmail`

**DevPrep:** add or edit Markdown files in [`devprep/content/`](devprep/content/). The content index is regenerated on every `npm run dev` and `npm run build`. See [`devprep/README.md`](devprep/README.md) for the file and heading format.

## How DevPrep is put together with the portfolio

- **Build:** DevPrep is built with `base: '/devprep/'` (see [`devprep/vite.config.ts`](devprep/vite.config.ts)) and output into `dist/devprep/`, next to the portfolio's files.
- **Routing:** DevPrep's router uses `/devprep` as its basename, so every link inside it stays under `/devprep/...`.
- **Development:** [`vite.config.mjs`](vite.config.mjs) starts DevPrep's Vite server in middleware mode inside the portfolio's dev server. Both apps share one port, and Vite keeps their hot-reload connections apart by path.
- **Production:** [`netlify.toml`](netlify.toml) sends `/devprep/*` to `devprep/index.html` and everything else to `index.html`. This is why refreshing a page such as `/devprep/parts` works.

## Deployment (Netlify)

Netlify deploys from this repository using [`netlify.toml`](netlify.toml), which overrides the build settings in the Netlify dashboard:

- Build command: `npm run build`
- Publish directory: `dist`
- Node version: 22

Push to the deployed branch and Netlify builds and publishes both apps.

## Recommended IDE setup

[VS Code](https://code.visualstudio.com/) with the [Vue - Official](https://marketplace.visualstudio.com/items?itemName=Vue.volar) extension.
