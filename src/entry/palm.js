// Bundle for the Palm reading page only (built with code splitting; shared code goes to chunks).
import { pagePalm } from "../pages-divination.js";
import { boot } from "../boot.js";

boot([["Tools", [["palm", "Palm reading", "", pagePalm]]]]);
