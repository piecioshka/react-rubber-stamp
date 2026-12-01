// @vitest-environment node
import { describe, it, expect } from "vitest";
import { renderToString } from "react-dom/server";
import { Stamp, StampStyles, getStampCss, CSS, STYLE_ELEMENT_ID } from ".";

describe("server rendering", () => {
  it("exposes the stylesheet as a string", () => {
    expect(getStampCss()).toBe(CSS);
    expect(getStampCss()).toContain(".react-rubber-stamp {");
  });

  it("renders the stylesheet into the markup with <StampStyles>", () => {
    const html = renderToString(<StampStyles />);

    expect(html).toContain(`<style id="${STYLE_ELEMENT_ID}"`);
    expect(html).toContain(".react-rubber-stamp {");
  });

  it("passes a CSP nonce through to the style element", () => {
    const html = renderToString(<StampStyles nonce="r4nd0m" />);

    expect(html).toContain('nonce="r4nd0m"');
  });

  it("renders the same markup on every call, so hydration agrees", () => {
    expect(renderToString(<Stamp>Beta</Stamp>)).toBe(
      renderToString(<Stamp>Beta</Stamp>),
    );
  });

  it("writes each mask into the markup only once", () => {
    const html = renderToString(<Stamp>Beta</Stamp>);

    expect(html.match(/data:image\/svg\+xml/g)).toHaveLength(2);
  });

  it("keeps the markup of a single stamp compact", () => {
    // 1.0.0 emitted 21 KB for <Stamp>Beta</Stamp> and 94 KB for the heaviest
    // variant, mostly from over-escaped data URIs and a duplicated wear mask.
    const plain = renderToString(<Stamp>Beta</Stamp>);
    const heavy = renderToString(
      <Stamp distress="heavy" speckle={4}>
        Beta
      </Stamp>,
    );

    expect(plain.length).toBeLessThan(14 * 1024);
    expect(heavy.length).toBeLessThan(64 * 1024);
  });
});
