# Contributing to react-rubber-stamp

How to build, test and release the package. For what the component does and how to use it, see the [README](README.md).

## Getting started

Prerequisites: Node.js version from `.nvmrc` (`lts/krypton`). The package itself declares `node >= 18`; CI tests on Node 20, 22 and 24.

```bash
git clone https://github.com/piecioshka/react-rubber-stamp
cd react-rubber-stamp
npm install
```

## Scripts

| Script                  | What it does                                                  |
| ----------------------- | ------------------------------------------------------------- |
| `npm run build`         | Builds `dist/` (ESM, CJS and type declarations) with tsup     |
| `npm test`              | Runs the Vitest suite once                                    |
| `npm run test:watch`    | Runs Vitest in watch mode                                     |
| `npm run coverage`      | Runs the tests with V8 coverage                               |
| `npm run type-check-ts` | Type-checks with `tsc --noEmit`                               |
| `npm run format`        | Formats the repo with Prettier                                |
| `npm run format:check`  | Checks formatting with Prettier                               |
| `npm run demo`          | Builds the package and opens the demo page with `http-server` |
| `npm run screenshots`   | Builds the package and regenerates the README screenshots     |

## Demo

```bash
npm run demo
```

Builds the package and opens a page with every prop side by side, each example showing the JSX that produced it. The demo in `demo/` imports `../dist/index.js`, so it always shows the built bundle.

## Screenshots

`npm run screenshots` regenerates the images in `docs/screenshots/`. The script (`scripts/capture-screenshots.mjs`) renders the stage in `scripts/shots/` and drives a headless Chromium over the DevTools protocol. Playwright is not a dependency; if you have never installed its browsers, run `npx playwright install chromium` once.

## Project structure

```
src/Stamp.tsx        - the <Stamp> component
src/StampStyles.tsx  - the stylesheet as a <style> element for server rendering
src/styles.ts        - CSS injected into <head> on first render
src/texture.ts       - generated fractal noise for the worn-ink mask
src/maskCache.ts     - bounded cache of generated masks shared by all stamps
src/index.ts         - public exports
src/*.test.tsx       - tests (Vitest + Testing Library; jsdom, SSR in node)
demo/                - demo page published to GitHub Pages
scripts/             - screenshot capture
docs/screenshots/    - images used in the README
```

## CI and deploy

- `.github/workflows/ci.yml` runs on pushes and pull requests to `main`, on Node 20, 22 and 24: `npm ci`, `format:check`, `type-check-ts`, `npm test`, `npm run build`.
- `.github/workflows/pages.yml` builds the package on every push to `main`, assembles `demo/`, `dist/` and `docs/` into one site and deploys it to GitHub Pages.

## Releasing

`npm version <patch|minor|major>` triggers the `postversion` hook: it regenerates `CHANGELOG.md` with auto-changelog, amends the version commit and moves the tag. `prepack` builds `dist/` before packing or publishing. The tarball carries only `dist/`, `README.md`, `LICENSE` and `CHANGELOG.md`; the demo and screenshots stay in the repo.

## Conventions

- Format with Prettier before committing (`npm run format:check` runs in CI).
- Commit messages follow Conventional Commits (`feat:`, `fix:`, `docs:`, `ci:`, `chore:`).
