// Bundle for the Birth chart page only (built with code splitting; shared code goes to chunks).
import { pageBirthChart } from "../pages-charts.js";
import { boot } from "../boot.js";

boot([["Tools", [["birth-chart", "Birth chart", "", pageBirthChart]]]]);
