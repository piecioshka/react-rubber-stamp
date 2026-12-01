import * as React from "react";
import { CSS, STYLE_ELEMENT_ID, markStylesProvided } from "./styles";

export interface StampStylesProps {
  /** CSP nonce, when the page restricts `style-src` to nonces. */
  nonce?: string;
}

/**
 * The stamp stylesheet as a `<style>` element, for server rendering.
 *
 * Without it the stylesheet only arrives once the client runs, so a
 * server-rendered stamp shows up unstyled until hydration. Render it in
 * `<head>` (a Next.js root layout, a Remix `root.tsx`):
 *
 * ```tsx
 * <head>
 *   <StampStyles nonce={nonce} />
 * </head>
 * ```
 *
 * It uses the same element id as the automatic injection, so the client finds
 * it and does not add a second copy.
 */
export function StampStyles({ nonce }: StampStylesProps): React.ReactElement {
  if (typeof document !== "undefined") {
    markStylesProvided();
  }

  return (
    <style
      id={STYLE_ELEMENT_ID}
      nonce={nonce}
      // Browsers hide the nonce attribute from the DOM after parsing, which
      // React would otherwise report as a hydration mismatch.
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: CSS }}
    />
  );
}
