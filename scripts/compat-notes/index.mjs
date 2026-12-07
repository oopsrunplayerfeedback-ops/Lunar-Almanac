// Hand-written text for the 78 zodiac compatibility pages, one entry per pair (key = page slug, zodiac order).
// Fields: gist (page summary and meta description, under 150 characters), love, work, scene, tips (3), faq { q, a }.
import a from "./1-rat-ox.mjs";
import b from "./2-tiger-rabbit.mjs";
import c from "./3-dragon-snake-horse.mjs";
import d from "./4-goat-to-pig.mjs";
export const PAIR_NOTES = { ...a, ...b, ...c, ...d };
