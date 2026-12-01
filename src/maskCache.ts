/**
 * Memoized access to the generated masks.
 *
 * Building a mask means assembling and escaping an SVG with up to 800 circles,
 * and every stamp with the same settings produces the very same string. A
 * list of fifty "Approved" stamps should pay for that once, not fifty times.
 *
 * The masks depend only on the level and on the hashed seed, so that pair is
 * the key. Each cache is capped and evicts the least recently used entry, so
 * a page that stamps thousands of distinct seeds does not grow without bound.
 */
import {
  buildSpeckleMask,
  buildTextureMask,
  hashSeed,
  type Distress,
  type Speckle,
} from "./texture";

/** Entries kept per cache. One entry is a few KB at most. */
export const MASK_CACHE_LIMIT = 200;

const textureCache = new Map<string, string | undefined>();
const speckleCache = new Map<string, string | undefined>();

function remember(
  cache: Map<string, string | undefined>,
  key: string,
  build: () => string | undefined,
): string | undefined {
  if (cache.has(key)) {
    const value = cache.get(key);
    // Re-inserting moves the key to the end, so the oldest entry in
    // iteration order is always the least recently used one.
    cache.delete(key);
    cache.set(key, value);
    return value;
  }

  const value = build();
  cache.set(key, value);

  if (cache.size > MASK_CACHE_LIMIT) {
    const oldest = cache.keys().next().value;

    if (oldest !== undefined) {
      cache.delete(oldest);
    }
  }

  return value;
}

/** Cached {@link buildTextureMask}. */
export function getTextureMask(
  distress: Distress,
  seed: string | number,
): string | undefined {
  return remember(textureCache, `${distress}|${hashSeed(seed)}`, () =>
    buildTextureMask(distress, seed),
  );
}

/** Cached {@link buildSpeckleMask}. */
export function getSpeckleMask(
  speckle: Speckle,
  seed: string | number,
): string | undefined {
  return remember(speckleCache, `${speckle}|${hashSeed(seed)}`, () =>
    buildSpeckleMask(speckle, seed),
  );
}

/** Test seam: drop every cached mask. */
export function clearMaskCacheForTesting(): void {
  textureCache.clear();
  speckleCache.clear();
}
