// Bundle for the Tarot page only (built with code splitting; shared code goes to chunks).
import { pageTarot } from "../pages-divination.js";
import { boot } from "../boot.js";

boot([["Tools", [["tarot", "Tarot", "", pageTarot]]]]);
