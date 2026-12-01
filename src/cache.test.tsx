import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import * as texture from "./texture";
import { Stamp } from "./Stamp";
import {
  MASK_CACHE_LIMIT,
  clearMaskCacheForTesting,
  getTextureMask,
} from "./maskCache";

// Wrap the real generators in spies. The component reaches them through a
// module import, so counting calls here counts how often a mask is computed.
vi.mock("./texture", async (importOriginal) => {
  const actual = await importOriginal<typeof import("./texture")>();

  return {
    ...actual,
    buildTextureMask: vi.fn(actual.buildTextureMask),
    buildSpeckleMask: vi.fn(actual.buildSpeckleMask),
  };
});

const textureSpy = vi.mocked(texture.buildTextureMask);
const speckleSpy = vi.mocked(texture.buildSpeckleMask);

describe("mask caching", () => {
  beforeEach(() => {
    clearMaskCacheForTesting();
    textureSpy.mockClear();
    speckleSpy.mockClear();
  });

  it("computes each mask once for repeated renders with the same props", () => {
    const { rerender } = render(<Stamp>Beta</Stamp>);

    rerender(<Stamp>Beta</Stamp>);
    rerender(<Stamp color="blue">Beta</Stamp>);

    expect(textureSpy).toHaveBeenCalledTimes(1);
    expect(speckleSpy).toHaveBeenCalledTimes(1);
  });

  it("shares the computed masks between separate stamps", () => {
    render(
      <>
        <Stamp>Beta</Stamp>
        <Stamp>Beta</Stamp>
        <Stamp>Beta</Stamp>
      </>,
    );

    expect(textureSpy).toHaveBeenCalledTimes(1);
    expect(speckleSpy).toHaveBeenCalledTimes(1);
  });

  it("gives different props different masks", () => {
    render(
      <>
        <Stamp data-testid="a">Beta</Stamp>
        <Stamp data-testid="b" distress="heavy" speckle={4}>
          Beta
        </Stamp>
        <Stamp data-testid="c" seed="other">
          Beta
        </Stamp>
      </>,
    );

    const styles = ["a", "b", "c"].map((id) =>
      screen.getByTestId(id).getAttribute("style"),
    );

    expect(new Set(styles).size).toBe(3);
    expect(textureSpy).toHaveBeenCalledTimes(3);
    expect(speckleSpy).toHaveBeenCalledTimes(3);
  });

  it("evicts the least recently used mask once the cache is full", () => {
    getTextureMask("medium", 0);

    for (let seed = 1; seed <= MASK_CACHE_LIMIT; seed++) {
      getTextureMask("medium", seed);
    }

    textureSpy.mockClear();
    getTextureMask("medium", MASK_CACHE_LIMIT);
    expect(textureSpy).not.toHaveBeenCalled();

    getTextureMask("medium", 0);
    expect(textureSpy).toHaveBeenCalledTimes(1);
  });
});
