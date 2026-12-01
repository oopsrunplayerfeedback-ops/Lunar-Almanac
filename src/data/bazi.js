// Heavenly stems, earthly branches, five elements, Chinese zodiac animals and BaZi notes.
// Interpretations are short summaries written for this site, not translations of any book.

export const STEMS = ["Jia", "Yi", "Bing", "Ding", "Wu", "Ji", "Geng", "Xin", "Ren", "Gui"];
export const STEMS_HAN = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"];
export const STEM_ELEMENT = ["Wood", "Wood", "Fire", "Fire", "Earth", "Earth", "Metal", "Metal", "Water", "Water"];
export const BRANCHES = ["Zi", "Chou", "Yin", "Mao", "Chen", "Si", "Wu", "Wei", "Shen", "You", "Xu", "Hai"];
export const BRANCHES_HAN = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"];

export const DAY_MASTER = {
  Jia: "Yang Wood, the tall tree: upright, ambitious and principled, a natural leader who likes to grow and stand out; can be stiff and slow to bend.",
  Yi: "Yin Wood, grass and vines: flexible, tactful and adaptable, with rich feelings and a talent for finding a way around obstacles; can lean too much on circumstances.",
  Bing: "Yang Fire, the sun: warm, generous and open, loves to shine and to light up a room; can be impatient or burn out quickly.",
  Ding: "Yin Fire, the candle flame: thoughtful, attentive and perceptive, the friend who lights the way for others; can be sensitive and moody.",
  Wu: "Yang Earth, the mountain: steady, reliable and protective, keeps promises and holds others together; can be stubborn and resistant to change.",
  Ji: "Yin Earth, the field: hardworking, practical and nurturing, good at saving and building over time; can worry too much.",
  Geng: "Yang Metal, raw iron and the sword: direct, decisive and loyal, with a strong sense of justice; can be blunt or hot-tempered.",
  Xin: "Yin Metal, jewelry and fine gold: refined, stylish and self-respecting, with high standards; can be sensitive to criticism.",
  Ren: "Yang Water, the ocean and great rivers: clever, free-spirited and full of ideas, loves movement and freedom; can be hard to rein in.",
  Gui: "Yin Water, rain and dew: gentle, private and intuitive, with a vivid imagination; can be indecisive.",
};

export const TEN_GODS = {
  "Friend": "Same element, same polarity: friends, peers, independence and self-reliance, healthy competition.",
  "Rob Wealth": "Same element, opposite polarity: rivalry, shared or contested resources, boldness and risk-taking.",
  "Eating God": "The element you produce, same polarity: talent, enjoyment, gentle creativity and good fortune.",
  "Hurting Officer": "The element you produce, opposite polarity: brilliance, rebellion, a sharp tongue and breaking the rules.",
  "Indirect Wealth": "The element you control, same polarity: windfalls, business, generosity and opportunity.",
  "Direct Wealth": "The element you control, opposite polarity: steady income, thrift and careful planning; for men, traditionally the wife.",
  "Seven Killings": "The element that controls you, same polarity: pressure, challenge, authority and courage.",
  "Direct Officer": "The element that controls you, opposite polarity: discipline, honour, rank and order; for women, traditionally the husband.",
  "Indirect Resource": "The element that produces you, same polarity: unusual learning, intuition, spirituality and solitude.",
  "Direct Resource": "The element that produces you, opposite polarity: education, the mother, protection and kindness.",
};

export const ELEMENTS = {
  Wood: { color: "#3f8f5a", han: "木", meaning: "Growth, kindness and creativity. East, spring and the color green.", colors: "green and teal" },
  Fire: { color: "#c8452f", han: "火", meaning: "Passion, courtesy and energy. South, summer and the color red.", colors: "red, pink and purple" },
  Earth: { color: "#a8803a", han: "土", meaning: "Stability, trust and nourishment. The center, late season and yellow-brown.", colors: "yellow, beige and brown" },
  Metal: { color: "#8a8f99", han: "金", meaning: "Strength, integrity and decisiveness. West, autumn and white.", colors: "white, gray, silver and gold" },
  Water: { color: "#2f6fa8", han: "水", meaning: "Wisdom, flexibility and flow. North, winter and black-blue.", colors: "black and blue" },
};
export const GENERATES = { Wood: "Fire", Fire: "Earth", Earth: "Metal", Metal: "Water", Water: "Wood" };
export const CONTROLS = { Wood: "Earth", Earth: "Water", Water: "Fire", Fire: "Metal", Metal: "Wood" };

export const ANIMALS = [
  { name: "Rat", slug: "rat", element: "Water", yang: true, hours: "11 pm–1 am", trait: "Quick-witted, resourceful and thrifty. Rats spot opportunities before anyone else and make the most of them.", strengths: "clever, adaptable, sociable, good with money", watch: "can be restless, calculating or overly cautious with trust" },
  { name: "Ox", slug: "ox", element: "Earth", yang: false, hours: "1–3 am", trait: "Hardworking, patient and dependable. The Ox builds success slowly and keeps going long after others give up.", strengths: "reliable, honest, methodical, strong-willed", watch: "can be stubborn and slow to accept change" },
  { name: "Tiger", slug: "tiger", element: "Wood", yang: true, hours: "3–5 am", trait: "Brave, confident and magnetic. Tigers love a challenge and are born to lead from the front.", strengths: "courageous, generous, passionate, competitive", watch: "can be impulsive and dislike taking orders" },
  { name: "Rabbit", slug: "rabbit", element: "Wood", yang: false, hours: "5–7 am", trait: "Gentle, elegant and tactful. Rabbits value peace and beauty and are excellent at reading people.", strengths: "kind, diplomatic, artistic, careful", watch: "can avoid conflict too much or worry over details" },
  { name: "Dragon", slug: "dragon", element: "Earth", yang: true, hours: "7–9 am", trait: "Ambitious, charismatic and full of vitality. The Dragon is the most celebrated sign, linked with power and good luck.", strengths: "confident, energetic, visionary, generous", watch: "can be proud, demanding or impatient" },
  { name: "Snake", slug: "snake", element: "Fire", yang: false, hours: "9–11 am", trait: "Wise, intuitive and composed. Snakes think deeply, keep their own counsel and act at the right moment.", strengths: "insightful, calm, elegant, determined", watch: "can be secretive, jealous or suspicious" },
  { name: "Horse", slug: "horse", element: "Fire", yang: true, hours: "11 am–1 pm", trait: "Energetic, free-spirited and warm. Horses love movement, travel and new experiences.", strengths: "lively, independent, hardworking, cheerful", watch: "can be restless and quick to lose interest" },
  { name: "Goat", slug: "goat", element: "Earth", yang: false, hours: "1–3 pm", trait: "Gentle, creative and compassionate. The Goat (also called Sheep or Ram) has an artistic soul and a kind heart.", strengths: "artistic, empathetic, calm, loyal", watch: "can be indecisive or pessimistic under stress" },
  { name: "Monkey", slug: "monkey", element: "Metal", yang: true, hours: "3–5 pm", trait: "Clever, curious and playful. Monkeys solve problems with wit and invent new ways of doing things.", strengths: "smart, inventive, funny, versatile", watch: "can be mischievous or restless" },
  { name: "Rooster", slug: "rooster", element: "Metal", yang: false, hours: "5–7 pm", trait: "Observant, hardworking and honest. Roosters are organized, punctual and proud of a job well done.", strengths: "diligent, frank, confident, practical", watch: "can be critical or boastful" },
  { name: "Dog", slug: "dog", element: "Earth", yang: true, hours: "7–9 pm", trait: "Loyal, honest and protective. Dogs stand up for what is right and for the people they love.", strengths: "faithful, fair, responsible, kind", watch: "can be anxious or stubborn about principles" },
  { name: "Pig", slug: "pig", element: "Water", yang: false, hours: "9–11 pm", trait: "Sincere, generous and easy-going. Pigs enjoy life's comforts and share them freely.", strengths: "warm, tolerant, honest, diligent", watch: "can be naive or overindulgent" },
];

// Relations by branch index (Rat = 0).
export const TRINES = [[8, 0, 4], [2, 6, 10], [5, 9, 1], [11, 3, 7]];
export const TRINE_NAMES = ["Monkey–Rat–Dragon (Water trine)", "Tiger–Horse–Dog (Fire trine)", "Snake–Rooster–Ox (Metal trine)", "Pig–Rabbit–Goat (Wood trine)"];
export const SIX_HARMONY = { 0: 1, 1: 0, 2: 11, 11: 2, 3: 10, 10: 3, 4: 9, 9: 4, 5: 8, 8: 5, 6: 7, 7: 6 };
export const SIX_HARM = { 0: 7, 7: 0, 1: 6, 6: 1, 2: 5, 5: 2, 3: 4, 4: 3, 8: 11, 11: 8, 9: 10, 10: 9 };
export const FOUR_CLASHES = [[0, 6, 3, 9], [2, 8, 5, 11], [4, 10, 1, 7]];
export const DESTRUCTION = { 0: 9, 9: 0, 6: 3, 3: 6, 2: 11, 11: 2, 8: 5, 5: 8, 4: 1, 1: 4, 10: 7, 7: 10 };
// Punishment groups (刑): Tiger–Snake–Monkey, Ox–Goat–Dog, Rat–Rabbit; Dragon, Horse, Rooster and Pig punish themselves.
export const PUNISHMENT = [[2, 5, 8], [1, 7, 10], [0, 3]];
export const SELF_PUNISHMENT = new Set([4, 6, 9, 11]);

/** Who "offends Tai Sui" (犯太歲) in a year whose branch is yb. */
export function taiSui(yb) {
  const out = [];
  out.push({ bi: yb, kind: "Ben Ming Nian (your own zodiac year)", note: "The year of your own sign. Tradition advises steady steps and avoiding big gambles." });
  out.push({ bi: (yb + 6) % 12, kind: "Clash with Tai Sui (沖)", note: "The strongest conflict of the year: expect change and movement, so plan carefully." });
  const g = PUNISHMENT.find((x) => x.includes(yb));
  if (g) g.filter((b) => b !== yb).forEach((b) => out.push({ bi: b, kind: "Punishment (刑)", note: "Friction and misunderstandings; take care with legal matters and words." }));
  out.push({ bi: SIX_HARM[yb], kind: "Harm (害)", note: "Hidden obstacles and people problems; choose partners with care." });
  out.push({ bi: DESTRUCTION[yb], kind: "Destruction (破)", note: "Plans may be disrupted; keep a backup and check details twice." });
  const seen = new Map();
  for (const o of out) { if (!seen.has(o.bi)) seen.set(o.bi, { bi: o.bi, kinds: [o.kind], notes: [o.note] }); else { seen.get(o.bi).kinds.push(o.kind); seen.get(o.bi).notes.push(o.note); } }
  return [...seen.values()];
}
