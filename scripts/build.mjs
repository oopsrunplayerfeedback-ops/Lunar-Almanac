// For developers: rebuilds assets/app.js, assets/site.css and scripts/lib.mjs from src/.
// Run `npm install` first. Normal users never need this file: GitHub Actions only runs
// scripts/generate.mjs with the prebuilt files.
import { build } from "esbuild";
import fs from "node:fs";
import crypto from "node:crypto";

const banner = { js: "/*! Lucky Almanac · open-source licenses: THIRD-PARTY-LICENSES.txt */" };
await build({ entryPoints: ["src/main.js"], bundle: true, minify: true, format: "iife", target: "es2020", outfile: "assets/app.js", legalComments: "eof", charset: "utf8", banner });
await build({ entryPoints: ["src/main-cal.js"], bundle: true, minify: true, format: "iife", target: "es2020", outfile: "assets/cal.js", legalComments: "eof", charset: "utf8", banner });
// One small bundle per heavy tool page (src/entry/<page>.js → assets/p/<page>.js): each holds only the code and
// libraries its own page needs, about a quarter to a half of app.js. app.js stays for the About page's self-test
// and for opening the app outside the generated site.
fs.rmSync("assets/p", { recursive: true, force: true });
const pages = fs.readdirSync("src/entry").filter((f) => f.endsWith(".js"));
await build({ entryPoints: pages.map((f) => `src/entry/${f}`), bundle: true, minify: true, format: "iife", target: "es2020", outdir: "assets/p", legalComments: "eof", charset: "utf8", banner });
await build({ entryPoints: ["scripts/lib-entry.js"], bundle: true, minify: true, format: "esm", platform: "neutral", target: "es2022", outfile: "scripts/lib.mjs", legalComments: "eof", charset: "utf8", banner });
// Font URLs carry ?v=<content hash> (the same hash scripts/generate.mjs puts on the preload links), so they can be cached for a year.
const fontHash = (f) => crypto.createHash("sha1").update(fs.readFileSync(`assets/${f}`)).digest("hex").slice(0, 8);
fs.writeFileSync("assets/site.css", ["src/fonts.css", "src/style.css", "src/site-extra.css", "src/theme.css", "src/extra-en.css"].map((f) => fs.readFileSync(f, "utf8")).join("\n").replace(/url\("(fonts\/[\w.-]+)"\)/g, (_, f) => `url("${f}?v=${fontHash(f)}")`));
console.log(`Built assets/app.js, assets/cal.js, ${pages.length} page bundles in assets/p/, assets/site.css and scripts/lib.mjs`);
