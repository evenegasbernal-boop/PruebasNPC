// usage: node scripts/render.mjs <out.mp4>  (1080x1920, h264 crf 16, software GL)
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import path from "node:path";
const [out] = process.argv.slice(2);
const browserExecutable = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const chromiumOptions = { gl: "swangle" };
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const composition = await selectComposition({ serveUrl, id: "DemenciaShort", browserExecutable, chromiumOptions });
let last = 0;
await renderMedia({ composition, serveUrl, codec: "h264", crf: 16, outputLocation: out, browserExecutable, chromiumOptions,
  concurrency: Number(process.env.CONC || 4), timeoutInMilliseconds: 300000, muted: true,
  onProgress: ({ progress }) => { const p = Math.floor(progress * 100); if (p >= last + 5) { last = p; console.log(new Date().toISOString().slice(11, 19), p + "%"); } } });
console.log("done");
