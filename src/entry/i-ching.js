// Bundle for the I Ching page only (built with code splitting; shared code goes to chunks).
import { pageIChing } from "../pages-divination.js";
import { boot } from "../boot.js";

boot([["Tools", [["i-ching", "I Ching", "", pageIChing]]]]);
