# Site architecture

The website is one Next.js App Router application. Routes compose shared components and feature UI. Event, team, and learning data are versioned alongside the code. The browser stores each visitor’s saved learning.

| Path | Responsibility |
| --- | --- |
| [`src/app`](../../src/app) | Public URLs, page metadata, layouts, and error pages |
| [`src/components`](../../src/components) | Shared site UI such as navigation, dialogs, and buttons |
| [`src/content`](../../src/content) | Event and team records |
| [`src/features/learning`](../../src/features/learning) | Catalog, roadmaps, feature UI, progress calculations, and browser storage |
| [`src/styles`](../../src/styles) | Shared design tokens and site styles |
| [`public`](../../public) | Static assets served by Next.js |
| [`tests`](../../tests) | Vitest unit tests and Playwright browser tests |

## Trace a learning change

1. The [courses route](../../src/app/courses/page.tsx) or the [resources route](../../src/app/resources/page.tsx) reads the URL filters and renders the shared [catalog](../../src/features/learning/components/catalog.tsx).
2. The catalog reads the [learning entries](../../src/features/learning/content/catalog.ts). A [roadmap](../../src/features/learning/content/roadmaps.ts) refers to those entries by ID.
3. The client-side [learning provider](../../src/features/learning/components/provider.tsx) reads and writes browser storage through [local state](../../src/features/learning/local-state.ts). The [saved learning page](../../src/app/learning/page.tsx) shows the visitor’s stored bookmarks and milestone progress.

Keep browser APIs in client components. Keep static content, progress calculations, and route rendering independent of browser APIs so their behavior can be checked with Vitest and Next.js.

## Review and deployment

PRs run lint, route type generation and typechecking, Vitest, a production build, and Playwright through [GitHub Actions](../../.github/workflows/checks.yml). The live site uses the existing Vercel project. Its [Git deployment setting](../../vercel.json) calls for a manual production deployment of the chosen merge commit.

Dated documents under [specifications](../superpowers/specs) and [verification](../verification) record previous designs and releases. Use this guide and [CONTRIBUTING.md](../../CONTRIBUTING.md) for the current workflow.
