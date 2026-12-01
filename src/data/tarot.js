// The 78 cards of the Rider–Waite–Smith tarot (1909). Keywords written for this site.
const MAJOR = [
  ["0", "The Fool", "new beginnings, freedom, spontaneity, trust in the journey", "recklessness, carelessness, hesitation"],
  ["I", "The Magician", "willpower, skill, turning ideas into reality", "manipulation, wasted talent"],
  ["II", "The High Priestess", "intuition, mystery, inner knowledge", "hidden secrets, ignoring your intuition"],
  ["III", "The Empress", "abundance, nurturing, creativity, nature", "dependence, neglecting yourself"],
  ["IV", "The Emperor", "order, authority, structure, a father figure", "rigidity, domination, loss of control"],
  ["V", "The Hierophant", "tradition, belief, teachers, rules", "breaking convention, rebellion, dogma"],
  ["VI", "The Lovers", "love, harmony, an important choice", "imbalance, a wrong choice, division"],
  ["VII", "The Chariot", "determination, victory, control", "lack of direction, losing control"],
  ["VIII", "Strength", "courage, patience, gentle strength", "self-doubt, impatience, weakness"],
  ["IX", "The Hermit", "solitude, inner search, wisdom", "isolation, withdrawal"],
  ["X", "Wheel of Fortune", "luck, cycles, a turning point", "a temporary setback, resisting change"],
  ["XI", "Justice", "fairness, truth, cause and effect", "injustice, avoiding responsibility"],
  ["XII", "The Hanged Man", "letting go, a new perspective, a pause", "stalling, needless sacrifice"],
  ["XIII", "Death", "an ending that brings transformation, closing a chapter", "clinging on, fear of change"],
  ["XIV", "Temperance", "balance, moderation, patience, blending", "excess, imbalance"],
  ["XV", "The Devil", "attachment, temptation, material desire", "release, seeing the chains clearly"],
  ["XVI", "The Tower", "sudden upheaval, the fall of illusions, awakening", "avoiding disaster, fear of change"],
  ["XVII", "The Star", "hope, healing, inspiration", "lost faith, discouragement"],
  ["XVIII", "The Moon", "illusion, anxiety, the subconscious", "truth coming out, overcoming fear"],
  ["XIX", "The Sun", "joy, success, vitality", "delayed happiness, too much optimism"],
  ["XX", "Judgement", "awakening, reflection, a calling", "self-blame, missing the lesson"],
  ["XXI", "The World", "completion, wholeness, accomplishment", "loose ends, lack of closure"],
];

const SUITS = [
  { id: "wands", name: "Wands", sym: "🜂", element: "Fire", about: "action, passion and career" },
  { id: "cups", name: "Cups", sym: "🜄", element: "Water", about: "emotions, love and relationships" },
  { id: "swords", name: "Swords", sym: "🜁", element: "Air", about: "thought, conflict and truth" },
  { id: "pentacles", name: "Pentacles", sym: "🜃", element: "Earth", about: "money, work and the material world" },
];
const RANKS = [["Ace", "A"], ["Two", "2"], ["Three", "3"], ["Four", "4"], ["Five", "5"], ["Six", "6"], ["Seven", "7"],
  ["Eight", "8"], ["Nine", "9"], ["Ten", "10"], ["Page", "P"], ["Knight", "Kn"], ["Queen", "Q"], ["King", "K"]];
export const RANK_MEANING = ["a beginning, the seed of the suit's energy", "balance and a choice between two paths", "growth, teamwork and first results", "stability, consolidation and rest", "challenge, loss and disruption", "harmony restored, sharing and moving on", "assessment, perseverance and defense", "movement, practice and change", "nearly there: self-reliance and maturity", "the end of a cycle, either fulfilled or overloaded", "a student, news and curiosity", "action, pursuit and enthusiasm", "nurturing, understanding and inner maturity", "mastery, leadership and responsibility"];

const MINOR = {
  wands: [
    ["fresh inspiration, a new venture, potential", "delays, lack of motivation"],
    ["planning, vision, choosing a direction", "fear of the unknown, no plan"],
    ["expansion, looking ahead, waiting for results", "obstacles, delays"],
    ["celebration, harmony, a happy home", "instability at home, transition"],
    ["competition, disagreement, friction", "avoiding conflict, hidden tension"],
    ["victory, public recognition", "arrogance, a temporary failure"],
    ["standing your ground, defending your position", "exhaustion, giving up"],
    ["speed, quick news, rapid progress", "delays, haste"],
    ["resilience, persistence, nearly at the finish", "fatigue, suspicion"],
    ["burden, too much responsibility", "lightening the load, delegating"],
    ["curiosity, good news, exploration", "lack of direction, minor bad news"],
    ["adventure, eagerness, action", "impulsiveness, a hot temper"],
    ["confidence, warmth, determination", "jealousy, demands"],
    ["leadership, vision, boldness", "domineering, expectations set too high"],
  ],
  cups: [
    ["new love, affection, intuition", "repressed feelings, emptiness"],
    ["partnership, union, mutual understanding", "a rift, imbalance"],
    ["friendship, celebration, community", "overindulgence, a third party"],
    ["apathy, contemplation, reassessment", "seeing an opportunity, leaving a rut"],
    ["loss, regret", "acceptance, moving on"],
    ["memories, childhood, innocence", "living in the past"],
    ["many choices, daydreams", "clarity, a clear choice"],
    ["walking away, seeking deeper meaning", "fear of change, holding on"],
    ["contentment, a wish come true", "smugness, dissatisfaction"],
    ["family happiness, fulfillment", "family discord"],
    ["sweet news in love, creativity", "emotional immaturity"],
    ["romance, an invitation, pursuit", "empty promises, moodiness"],
    ["empathy, care, intuition", "emotional dependence"],
    ["emotional balance, generosity", "manipulation, coldness"],
  ],
  swords: [
    ["clarity, truth revealed, a breakthrough", "confusion, misunderstanding"],
    ["indecision, stalemate, avoidance", "a decision made, overload"],
    ["heartbreak, separation", "healing, forgiveness"],
    ["rest, recovery", "burnout, restlessness"],
    ["conflict, a hollow victory", "reconciliation, regret"],
    ["moving on, transition, getting through", "being stuck, unfinished business"],
    ["cunning, stealth", "confession, being found out"],
    ["self-imposed limits, feeling trapped", "release, a new perspective"],
    ["anxiety, sleepless nights", "hope, facing your fears"],
    ["a painful ending, rock bottom", "recovery, the worst is avoided"],
    ["curiosity, new ideas, vigilance", "all talk, no action"],
    ["determination, quick thinking", "rashness, aggression"],
    ["sharp mind, independence, clarity", "coldness, bitterness"],
    ["reason, fairness, intellectual authority", "abuse of power, manipulation"],
  ],
  pentacles: [
    ["a new financial opportunity, a solid start", "a missed chance, poor spending"],
    ["juggling priorities, flexibility", "overload, imbalance"],
    ["teamwork, craftsmanship, collaboration", "poor coordination"],
    ["saving, security, control", "stinginess, fear of loss"],
    ["hardship, feeling left out", "financial recovery"],
    ["giving and receiving, generosity", "debt, strings attached"],
    ["patience, long-term investment", "impatience, a poor investment"],
    ["diligence, mastering a skill", "perfectionism, careless work"],
    ["financial independence, enjoying the rewards", "dependence, overspending"],
    ["family wealth, legacy, lasting stability", "disputes over money or property"],
    ["study, a new opportunity, diligence", "lack of progress"],
    ["hard work, reliability, step by step", "stagnation, boredom"],
    ["practicality, care, comfort", "excessive worry"],
    ["wealth, success, security", "greed, rigidity"],
  ],
};

export const TAROT = [];
MAJOR.forEach(([num, name, up, rev], i) => TAROT.push({ id: "m" + i, group: "Major Arcana", num, name, up, rev, suit: null, rank: null }));
for (const s of SUITS) RANKS.forEach(([rn, short], i) => {
  const [up, rev] = MINOR[s.id][i];
  TAROT.push({ id: s.id + i, group: `Minor Arcana · ${s.name}`, num: short, name: `${rn} of ${s.name}`, up, rev, suit: s, rank: i });
});

export const SPREADS = {
  1: { name: "One card – today's message", pos: ["Message"] },
  3: { name: "Three cards – past · present · future", pos: ["Past", "Present", "Where it's heading"] },
  5: { name: "Five cards – problem & advice", pos: ["The situation", "The obstacle", "The root", "Advice", "Likely outcome"] },
};
