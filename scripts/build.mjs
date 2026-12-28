import { build } from 'esbuild'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

mkdirSync('dist', { recursive: true })

const common = {
  loader: { '.sql': 'text', '.css': 'text' },
  bundle: true,
  logLevel: 'warning',
  target: 'es2022',
}

await build({
  ...common,
  entryPoints: ['packages/adapter-antigravity/mcp-server.ts'],
  platform: 'node',
  format: 'esm',
  outfile: 'dist/mcp-server.js',
  banner: {
    js: "import { createRequire as __cr } from 'node:module'; const require = __cr(import.meta.url);",
  },
})

await build({
  ...common,
  entryPoints: ['packages/adapter-antigravity/hook.ts'],
  platform: 'node',
  format: 'esm',
  outfile: 'dist/hook.js',
  banner: {
    js: "import { createRequire as __cr } from 'node:module'; const require = __cr(import.meta.url);",
  },
})

const appResult = await build({
  ...common,
  entryPoints: ['packages/adapter-antigravity/app.tsx'],
  platform: 'browser',
  format: 'iife',
  write: false,
  minify: true,
  define: { 'process.env.NODE_ENV': '"production"' },
})

const js = appResult.outputFiles[0].text.replace(/<\/script/gi, '<\\/script')
const html = `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Flow · Antigravity</title>
</head>
<body>
  <div id="root"></div>
  <script>${js}</script>
</body>
</html>
`
writeFileSync(join('dist', 'app.html'), html, 'utf8')
console.log('Built Flow-Antigravity: dist/mcp-server.js, dist/hook.js, dist/app.html (' + html.length + ' bytes)')
