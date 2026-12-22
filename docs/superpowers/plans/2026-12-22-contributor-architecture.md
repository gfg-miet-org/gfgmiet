# Contributor Architecture Implementation Plan

> **For agentic workers:** Use Superpowers TDD for regression coverage and verify the production build before opening the PR.

**Goal.** Give members a predictable way to find code, edit content, and submit a PR.

**Spec.** [Contributor architecture](../specs/2026-12-22-contributor-architecture.md)

1. Run the current unit checks and reproduce the missing route declarations after running typecheck on a clean checkout. Use the installed Next.js CLI documentation to add route type generation to the normal typecheck script. Run the same check on a clean copy after the change.
2. Move learning data, components, storage, and progress calculations under `src/features/learning`. Update route, shared navigation, and unit test imports. Preserve existing route and storage contracts and run the existing learning browser tests.
3. Add the architecture map, contribution steps, PR template, and GitHub Actions checks. Verify the links and commands from a fresh copy with Node.js 24. Run browser checks against the production build and publish the draft from `d1vyom`.
