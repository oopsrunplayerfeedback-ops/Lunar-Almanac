// Bundle for the Face reading page only (built with code splitting; shared code goes to chunks).
import { pageFace } from "../pages-divination.js";
import { boot } from "../boot.js";

boot([["Tools", [["face", "Face reading", "", pageFace]]]]);
