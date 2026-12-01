// For developers: rebuilds assets/app.js, assets/site.css and scripts/lib.mjs from src/.
// Run `npm install` first. Normal users never need this file: GitHub Actions only runs
// scripts/generate.mjs with the prebuilt files.
import { build } from "esbuild";
import fs from "node:fs";

const banner = { js: "/*! Lunar Almanac · open-source licenses: THIRD-PARTY-LICENSES.txt */" };
await build({ entryPoints: ["src/main.js"], bundle: true, minify: true, format: "iife", target: "es2020", outfile: "assets/app.js", legalComments: "eof", charset: "utf8", banner });
await build({ entryPoints: ["src/main-cal.js"], bundle: true, minify: true, format: "iife", target: "es2020", outfile: "assets/cal.js", legalComments: "eof", charset: "utf8", banner });
await build({ entryPoints: ["scripts/lib-entry.js"], bundle: true, minify: true, format: "esm", platform: "neutral", target: "es2022", outfile: "scripts/lib.mjs", legalComments: "eof", charset: "utf8", banner });
fs.writeFileSync("assets/site.css", ["src/fonts.css", "src/style.css", "src/site-extra.css", "src/theme.css", "src/extra-en.css"].map((f) => fs.readFileSync(f, "utf8")).join("\n"));
console.log("Built assets/app.js, assets/cal.js, assets/site.css and scripts/lib.mjs");
