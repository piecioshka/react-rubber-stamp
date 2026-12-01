# react-rubber-stamp 🖃

[![node version](https://img.shields.io/node/v/react-rubber-stamp.svg)](https://www.npmjs.com/package/react-rubber-stamp)
[![npm version](https://badge.fury.io/js/react-rubber-stamp.svg)](https://badge.fury.io/js/react-rubber-stamp)
[![TypeScript](https://img.shields.io/badge/built%20with-TypeScript-3178c6.svg)](https://www.typescriptlang.org/)
[![downloads count](https://img.shields.io/npm/dt/react-rubber-stamp.svg)](https://www.npmjs.com/package/react-rubber-stamp)
[![size](https://packagephobia.com/badge?p=react-rubber-stamp)](https://packagephobia.com/result?p=react-rubber-stamp)
[![license](https://img.shields.io/npm/l/react-rubber-stamp.svg)](https://piecioshka.mit-license.org)
[![github-ci](https://github.com/piecioshka/react-rubber-stamp/actions/workflows/ci.yml/badge.svg)](https://github.com/piecioshka/react-rubber-stamp/actions/workflows/ci.yml)

> Worn-out rubber stamp component for React — any text length, no CSS import, no image assets.

![Two stamps reading Certified and Approved](docs/screenshots/hero.png)

Most "stamp" components are a rectangle with a border. This one masks the ink with generated fractal noise — blotches where the pad ran dry, scratches carved by the worn edges of the rubber, and flecks of stray ink around the text — so it looks pressed rather than drawn. Everything is generated rather than loaded from a bitmap, and it tiles at a size tied to the type, so `Beta` and `Confidential — do not distribute outside the organization` carry the same grain at any font size.

## Install 📦

```bash
npm install react-rubber-stamp
```

React 17 or newer is a peer dependency.

## Usage 🔨

```tsx
import { Stamp } from "react-rubber-stamp";

<Stamp>Beta</Stamp>;
```

That is the whole setup. There is no stylesheet to import — the component injects its CSS into `<head>` on first render. Rendering on the server? See "Server rendering and CSP" below.

```tsx
<Stamp color="#1e6f3f" rotate={6}>Approved</Stamp>
<Stamp distress="heavy" speckle={4}>Confidential — internal use only</Stamp>
<Stamp distress="none">Draft</Stamp>
```

## Any text length ↔️

The grain is tiled rather than stretched, so a single word and a full sentence wear the same way.

![Stamps reading Copy, Important, Not for production, and a full sentence](docs/screenshots/lengths.png)

## Distress 🧽

How much ink the pad has lost.

![The four distress levels, from none to heavy](docs/screenshots/distress.png)

```tsx
<Stamp distress="none">Approved</Stamp>
<Stamp distress="heavy">Approved</Stamp>
```

## Speckle 💦

Stray flecks of ink around the text, on a five-step scale. They are clipped to the frame, so a fleck never escapes past it. Defaults to one step below the matching `distress` level.

![The five speckle levels, from 0 to 4](docs/screenshots/speckle.png)

```tsx
<Stamp speckle={0}>Received</Stamp>
<Stamp speckle={4}>Received</Stamp>
```

## Colors and rotation 🎨

![Stamps in red, green, blue and purple at different angles](docs/screenshots/colors.png)

```tsx
<Stamp color="#1e6f3f" rotate={6}>Approved</Stamp>
<Stamp color="#2b4f9c" rotate={-14}>Received</Stamp>
```

## Scales with font-size 📐

Borders, corners, padding and grain are all sized in `em`, so one `font-size` scales the whole stamp and keeps its proportions.

![The same stamp at three sizes](docs/screenshots/scale.png)

```tsx
<Stamp style={{ fontSize: "3rem" }}>Certified</Stamp>
```

## Props 📋

| Prop        | Type                                       | Default            | Description                                                          |
| ----------- | ------------------------------------------ | ------------------ | -------------------------------------------------------------------- |
| `children`  | `ReactNode`                                | —                  | Text to stamp. Any length.                                           |
| `color`     | `string`                                   | `#c62828`          | Ink color. Any CSS color.                                            |
| `distress`  | `"none" \| "light" \| "medium" \| "heavy"` | `"medium"`         | How worn out the ink looks.                                          |
| `speckle`   | `0 \| 1 \| 2 \| 3 \| 4`                    | follows `distress` | Stray flecks of ink around the text. `0` is a clean press.           |
| `rotate`    | `number`                                   | `-8`               | Rotation in degrees.                                                 |
| `seed`      | `string \| number`                         | the text           | Varies the noise pattern. Same seed always renders the same pattern. |
| `opacity`   | `number`                                   | `0.85`             | Ink coverage, `0`–`1`.                                               |
| `blendMode` | `MixBlendMode`                             | `multiply`         | How the ink blends with what is underneath.                          |
| `wrap`      | `boolean`                                  | `false`            | Let long text break across lines.                                    |

Any other prop (`className`, `id`, `aria-*`, `onClick`, …) is forwarded to the underlying `<span>`, and `ref` is forwarded too.

## Theming 🎨

Every visual detail is a custom property, so you can restyle the stamp from your own CSS without touching the props:

```css
.my-stamp {
  --rrs-font-family: "Special Elite", cursive;
  --rrs-border-width: 0.2em;
  --rrs-letter-spacing: 0.2em;
  --rrs-radius: 0.4em 0.1em 0.35em 0.15em;
}
```

```tsx
<Stamp className="my-stamp">Beta</Stamp>
```

Available properties: `--rrs-color`, `--rrs-border-width`, `--rrs-border-style`, `--rrs-radius`, `--rrs-padding`, `--rrs-font-size`, `--rrs-font-family`, `--rrs-font-weight`, `--rrs-font-stretch`, `--rrs-letter-spacing`, `--rrs-tile-size`, `--rrs-opacity`, `--rrs-blend-mode`, `--rrs-rotate`.

> [!TIP]
> Sizes are in `em` on purpose. Overriding one with a pixel value pins it while everything else keeps scaling, which is usually not what you want.

## Server rendering and CSP 🛡️

On the client the stylesheet injects itself, but during server rendering there is no `document` to inject into, so server HTML arrives without it and the stamp stays unstyled until hydration. Render `<StampStyles>` in `<head>` to ship the stylesheet with the markup. The client finds it by id and does not add a second copy.

```tsx
// Next.js app/layout.tsx, Remix app/root.tsx, ...
import { StampStyles } from "react-rubber-stamp";

<html>
  <head>
    <StampStyles nonce={nonce} />
  </head>
  <body>{children}</body>
</html>;
```

`nonce` is optional; pass it when your Content Security Policy limits `style-src` to nonces. Prefer to render the `<style>` element yourself? `getStampCss()` returns the stylesheet as a string.

In a client-only app under the same policy, call `injectStyles({ nonce })` once before the first stamp renders, so the injected `<style>` element carries the nonce:

```tsx
import { injectStyles } from "react-rubber-stamp";

// Vite's convention; read the nonce from wherever your server puts it.
const nonce = document.querySelector<HTMLMetaElement>(
  "meta[property=csp-nonce]",
)?.nonce;

injectStyles({ nonce });
```

> [!NOTE]
> Each stamp also sets its ink color, rotation and texture through inline custom properties (`style="--rrs-color: ..."`). React sets them from JavaScript on the client, which CSP allows, but server-rendered `style` attributes need `style-src-attr 'unsafe-inline'` (or `'unsafe-inline'` in `style-src`). Without it the browser drops them and React does not re-apply them on hydration.

## Notes 📒

> [!NOTE]
> The stamp is decorative by default. If it carries meaning your users need, keep the text readable and skip `aria-hidden`; if it only repeats something already on the page, pass `aria-hidden="true"`.

> [!NOTE]
> `seed` defaults to the stamped text, so server and client renders agree. Two stamps with the same text look identical on purpose — pass an explicit `seed` when you want them to differ.

## Demo 📺

Every prop side by side, each example with the JSX that produced it: [piecioshka.github.io/react-rubber-stamp/demo/](https://piecioshka.github.io/react-rubber-stamp/demo/).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[The MIT License](https://piecioshka.mit-license.org) @ 2026
