# Contributing to GFG MIET

Start with [local setup](README.md#run-locally) and use the [architecture guide](docs/architecture/README.md) to locate the feature.

## Make a change

1. Update your copy of `main` from the organization repository. Create a branch such as `content/add-python-course` or `fix/mobile-event-link`. Members with repository access can push a branch there. Other contributors can push to a fork.
2. Make one focused change and open the affected page locally. Check the layout at phone and desktop sizes when editing the UI.
3. Run the checks below. Include the commands you ran and screenshots of visible changes in your PR.
4. Open the PR against `gfg-miet-org/gfgmiet:main`. Describe the problem, what changed, and how a reviewer can verify it. Review the GitHub Actions result and address feedback in the same branch.

## Common changes

| To change | Start here | Verify |
| --- | --- | --- |
| Event details or results | [Event data](src/content/events.ts) and [event pages](src/app/events) | Open the index and details, then follow the results link |
| Team details | [Team data](src/content/team.ts) and [team page](src/app/team/page.tsx) | Confirm the published spelling, role, and approved photo |
| A course or free resource | [Learning catalog](src/features/learning/content/catalog.ts) | Find it on `/courses` or `/resources`, then bookmark it and reload |
| A roadmap milestone | [Roadmaps](src/features/learning/content/roadmaps.ts) | Open the roadmap, complete the milestone, and confirm it persists after reload |

Keep existing catalog and milestone IDs stable because the browser uses them to restore saved learning. Refer to existing catalog IDs when linking a milestone to a resource.

## Checks

```sh
npm run lint
npm run typecheck
npm test
npm run build
```

Install Playwright’s Chromium on the first run, then run the browser tests.

```sh
npx playwright install chromium
npm run test:e2e
```

Local Playwright runs use a Next.js development server. GitHub Actions builds first and runs the same suite against the production server. To test another running server, set `BASE_URL` before running the suite.
