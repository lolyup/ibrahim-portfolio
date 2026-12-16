import { defineConfig } from 'astro/config';
import { copyFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  site: 'https://ibrahimharoon.web.app',
  output: 'static',
  compressHTML: true,
  integrations: [
    {
      name: 'dual-resume-url',
      hooks: {
        'astro:build:done': ({ dir }) => {
          const src = fileURLToPath(new URL('./resume/index.html', dir));
          const dst = fileURLToPath(new URL('./resume.html', dir));
          if (existsSync(src)) copyFileSync(src, dst);
        }
      }
    }
  ]
});
