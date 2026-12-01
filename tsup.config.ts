import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm", "cjs"],
  dts: true,
  clean: true,
  // No source maps: they are not shipped, and a sourceMappingURL pointing at a
  // missing file makes some bundlers warn in consumer builds.
  sourcemap: false,
  treeshake: true,
  external: ["react"],
});
