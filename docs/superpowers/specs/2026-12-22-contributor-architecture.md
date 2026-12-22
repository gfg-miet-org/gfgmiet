# Contributor architecture

The site is small enough for one Next.js application. A contributor should be able to find a page or content file, run the site locally, and open a PR with a clear set of checks.

## Proposed approach

Group the learning feature in one place and document how it connects to the routes. A documentation-only change would describe the current layout, while contributors would still need to edit three different directories for a learning change. Moving unrelated code would create conflicts with the open hero and navigation PRs. This design addresses learning and contributor setup in one draft PR.

## Source layout

- Keep public route entry points in `src/app`. Keep shared UI in `src/components`, shared styles in `src/styles`, and event and team records in `src/content`.
- Group the learning catalog, roadmaps, components, types, progress calculations, validation, and browser storage under `src/features/learning`. Update imports directly and remove the unused resource compatibility module after checking its consumers.
- Preserve public URLs, query filters, the storage key, existing learning IDs, and the current public UI behavior. The public site continues to run without service credentials.

## Contribution workflow

- Add a short start path to the README, a path map and explanation of browser learning in the architecture guide, and concrete examples for event, team, and learning contributions in `CONTRIBUTING.md`. Link current guidance clearly alongside older design and verification records.
- Add a PR template and a GitHub Actions workflow for lint, typecheck, Vitest, the production build, and Playwright. Run the same documented commands from a fresh checkout and fix type generation if it depends on existing Next.js output.
- Keep GitHub settings and deployment ownership outside the PR. Publish the draft under `d1vyom` against the organization’s `main`.

## Acceptance

The catalog, roadmap, and saved-learning tests pass before and after the move. A clean checkout can run the documented commands under Node.js 24, including the first typecheck. A first-time contributor can find the files for a sample content change and follow the guide to open a PR without production credentials.
