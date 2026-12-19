import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import fs from 'fs';
import path from 'path';
import { build } from 'vite';

const rootDir = process.cwd();
const outDir = path.resolve(rootDir, '.standalone-dist');
const tempHtml = path.resolve(rootDir, 'standalone.html');

const template = `<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>croma.uy — Adivina el Color</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,600;12..96,700&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
      rel="stylesheet"
    />
  </head>
  <body class="bg-[#F5F6F8] text-[#121417] antialiased selection:bg-[#121417] selection:text-white">
    <div id="root"></div>
    <script type="module" src="/src/standalone-entry.tsx"></script>
  </body>
</html>`;

async function run() {
  fs.writeFileSync(tempHtml, template, 'utf8');
  try {
    await build({
      root: rootDir,
      configFile: false,
      logLevel: 'silent',
      plugins: [react(), tailwindcss()],
      build: {
        outDir,
        emptyOutDir: true,
        assetsInlineLimit: 100000000,
        cssCodeSplit: false,
        rollupOptions: {
          input: tempHtml,
          output: {
            format: 'iife',
            inlineDynamicImports: true,
            entryFileNames: 'bundle.js',
            assetFileNames: 'bundle.[ext]',
          },
        },
      },
    });

    const jsPath = path.join(outDir, 'bundle.js');
    const cssPath = path.join(outDir, 'bundle.css');
    const jsCode = fs.existsSync(jsPath) ? fs.readFileSync(jsPath, 'utf8') : '';
    const cssCode = fs.existsSync(cssPath)
      ? fs.readFileSync(cssPath, 'utf8')
      : '';

    const safeJs = jsCode.replace(/<\/script>/gi, '<\\/script>');
    const safeCss = cssCode.replace(/<\/style>/gi, '<\\/style>');

    const finalHtml = `<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>croma.uy — Adivina el Color</title>
    <style>${safeCss}</style>
  </head>
  <body class="bg-[#F5F6F8] text-[#121417] antialiased selection:bg-[#121417] selection:text-white">
    <div id="root"></div>
    <script>${safeJs}</script>
  </body>
</html>`;

    fs.mkdirSync(path.resolve(rootDir, 'public'), { recursive: true });
    fs.writeFileSync(
      path.resolve(rootDir, 'public/croma-app.html'),
      finalHtml,
      'utf8'
    );
    console.log('Generated public/croma-app.html');
  } finally {
    fs.rmSync(tempHtml, { force: true });
    fs.rmSync(outDir, { recursive: true, force: true });
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
