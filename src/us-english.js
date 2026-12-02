// The calculation libraries write a few words in British spelling ("Patent of Honour", "Travelling Horse").
// The site uses US spelling, so library text shown on the chart pages goes through usSpelling().
// (James Legge's 1882 I Ching translation is a quotation and keeps its original spelling.)
const MAP = {
  honour: "honor", honours: "honors", honourable: "honorable", travelling: "traveling", traveller: "traveler", travellers: "travelers",
  organise: "organize", organised: "organized", organises: "organizes", organising: "organizing", colour: "color", colours: "colors",
  favour: "favor", favours: "favors", favourable: "favorable", centre: "center", centres: "centers", behaviour: "behavior",
  realise: "realize", realised: "realized", recognise: "recognize", recognised: "recognized", analyse: "analyze", defence: "defense",
  neighbour: "neighbor", neighbours: "neighbors", labour: "labor", jewellery: "jewelry",
};
const RE = new RegExp(`\\b(${Object.keys(MAP).join("|")})\\b`, "gi");
export const usSpelling = (s) => String(s).replace(RE, (w) => {
  const r = MAP[w.toLowerCase()];
  return w === w.toUpperCase() && w.length > 1 ? r.toUpperCase() : w[0] === w[0].toUpperCase() ? r[0].toUpperCase() + r.slice(1) : r;
});
