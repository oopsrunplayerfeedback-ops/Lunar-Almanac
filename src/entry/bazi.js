// Bundle for the BaZi page only (built with code splitting; shared code goes to chunks).
import { pageBaZi } from "../pages-charts.js";
import { boot } from "../boot.js";

boot([["Tools", [["bazi", "BaZi", "", pageBaZi]]]]);
