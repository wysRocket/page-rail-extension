// Bundle each entry as a standalone IIFE. Chrome content scripts and extension
// pages cannot rely on shared chunks or ES module imports, so every entry must
// be self-contained.
import { build } from 'esbuild';
import { mkdir } from 'node:fs/promises';

const entries = ['content', 'popup', 'options'];

await mkdir('dist', { recursive: true });
await Promise.all(
  entries.map((name) =>
    build({
      entryPoints: [`src/${name}.ts`],
      outfile: `dist/${name}.js`,
      bundle: true,
      format: 'iife',
      target: 'es2022',
      platform: 'browser',
      minify: false,
      logLevel: 'info',
    }),
  ),
);
