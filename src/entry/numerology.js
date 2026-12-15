// Bundle for the Numerology page only (built with code splitting; shared code goes to chunks).
import { pageNumerology } from "../pages-charts.js";
import { boot } from "../boot.js";

boot([["Tools", [["numerology", "Numerology", "", pageNumerology]]]]);
