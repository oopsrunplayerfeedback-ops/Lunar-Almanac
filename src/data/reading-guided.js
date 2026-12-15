// Content for the guided palm and face readings (folk tradition, for cultural interest).
// Palm: hand shapes follow the four-element system of modern palmistry (Fred Gettings, The Book of the Hand, 1965);
// lines, thumb and mounts are summarized from Cheiro, Palmistry for All (1916).
// Face: the five-element face shapes, features and the age map follow the classic Shen Xiang Quan Bian (神相全編).

// ---------- Palm ----------
// Each answer can add weight to four themes, shown as the "emphasis" bars of a reading.
export const PALM_THEMES = { mind: "Mind", heart: "Heart", drive: "Drive", intuition: "Intuition" };

export const HAND_SHAPES = {
  earth: { name: "Earth hand", palm: "square", fingers: "short", w: { drive: 2, mind: 1 },
    short: "practical, steady and down to earth",
    text: "You trust what you can see and touch, and you like to build things that last. People rely on you because you keep your word and finish the job. Routine suits you better than constant change, and you show love through practical help more than words.",
    strengths: "Reliable, patient, hands-on, loyal", watch: "Resisting change; carrying too much alone" },
  air: { name: "Air hand", palm: "square", fingers: "long", w: { mind: 3 },
    short: "curious, quick-minded and communicative",
    text: "You live through ideas and conversation. Learning, teaching, writing or anything that needs analysis comes naturally, and you need people to talk with. You think before you feel, so others sometimes find you cool, even when you care a lot.",
    strengths: "Clear thinking, wit, fairness, good with words", watch: "Overthinking; keeping feelings at a distance" },
  fire: { name: "Fire hand", palm: "long", fingers: "short", w: { drive: 3, heart: 1 },
    short: "energetic, bold and spontaneous",
    text: "You act on instinct and enthusiasm. You are at your best with a challenge, a goal or an audience, and your energy carries others along. Boredom is your enemy, so variety and movement keep you happy.",
    strengths: "Courage, charisma, initiative, warmth", watch: "Impatience; starting more than you finish" },
  water: { name: "Water hand", palm: "long", fingers: "long", w: { intuition: 3, heart: 1 },
    short: "sensitive, intuitive and imaginative",
    text: "You read moods and atmospheres easily, and you feel things deeply. Creative work, caring roles or anything that needs empathy suits you. You do best in calm surroundings, because you tend to absorb other people's stress.",
    strengths: "Empathy, imagination, intuition, kindness", watch: "Taking on others' worries; avoiding conflict" },
};

export const THUMBS = {
  long: { label: "Long", hint: "The tip reaches past the middle of the lowest section of the index finger.", w: { drive: 2 },
    text: "Cheiro read a long, well-made thumb as strong willpower and good judgment: you make plans and see them through, and people follow your lead." },
  average: { label: "Average", hint: "The tip reaches about the middle of the lowest section of the index finger.", w: { drive: 1, heart: 1 },
    text: "A balanced thumb: firm when it matters and flexible the rest of the time. You can lead or cooperate as the situation needs." },
  short: { label: "Short", hint: "The tip stays below the middle of the lowest section of the index finger.", w: { heart: 2 },
    text: "Cheiro read a short thumb as a nature ruled more by the heart than by the head: warm, spontaneous and swayed by atmosphere more than by plans." },
};
export const THUMB_JOINTS = {
  supple: { label: "Bends back easily", w: { heart: 1, intuition: 1 },
    text: "A supple top joint was read as generosity and adaptability: you give freely, fit in anywhere and spend as easily as you earn." },
  firm: { label: "Stays firm and straight", w: { drive: 1, mind: 1 },
    text: "A firm top joint was read as caution and determination: you are careful with promises and money, and once you decide, you hold your ground." },
};

// Longer readings of each line form (the keys match PALM_LINES forms in reading.js) and the themes they add to.
export const LINE_DEEP = {
  "heart-line": {
    "Ends under the index finger": ["Idealistic and faithful: you look for a partner you can admire and you give real loyalty in return. Your standards are high, so you may take time to commit.", { heart: 2 }],
    "Ends under the middle finger": ["Practical in love: you want a relationship that works in everyday life, and you protect your own needs. You show care through actions more than through words.", { drive: 1, mind: 1 }],
    "Long and gently curved": ["Warm and openly affectionate: you express feelings easily, remember the little things and make people feel welcome.", { heart: 3 }],
    "Straight and short": ["Private and rational about feelings: you love quietly and steadily, and you prefer calm to drama.", { mind: 2 }],
    "Many small branches": ["Emotional and sociable: you form many close bonds and feel things strongly, so friendship matters to you as much as romance.", { heart: 2, intuition: 1 }],
  },
  "head-line": {
    "Straight and long": ["Logical, practical and focused: you think things through and reach clear decisions. Planning, analysis and anything technical suit you.", { mind: 3 }],
    "Curving down toward the Mount of Moon": ["Imaginative: your mind works in images and stories. Art, writing, design or any creative field can use this gift.", { intuition: 3 }],
    "Short": ["Quick and practical: you prefer doing to theorizing, and you decide fast. Hands-on work and short projects keep you engaged.", { drive: 2 }],
    "Forked at the end": ["Flexible: you can see both sides of a question. Cheiro called this the writer's fork, a sign of a mind that can turn ideas into words.", { mind: 2, intuition: 1 }],
    "Wavy or chained": ["A busy, restless mind: you notice everything, which can scatter your attention. Short focused sessions and good rest help you most.", { intuition: 1 }],
  },
  "life-line": {
    "Long, clear and even": ["Plenty of vitality and stamina: you recover well and like an active life. (Old books never read this line as a measure of how long you live.)", { drive: 2 }],
    "Short or faint": ["Energy that needs looking after: a steady rhythm, good sleep and time outdoors keep you at your best. A short line says nothing about lifespan.", { intuition: 1 }],
    "Broken": ["A period of major change: a move, a new path or a fresh start. Palmists read a break as a turning point, not as a misfortune.", { drive: 1 }],
    "With a parallel line (Mars line)": ["Support around you: the inner 'sister line' was read as protection and extra resilience in hard times.", { drive: 1, heart: 1 }],
    "Joined to the head line at the start": ["Careful at the start: you think before you act and like to feel secure before taking a risk. Once you commit, you are steady.", { mind: 1 }],
  },
  "fate-line": {
    "Clear and straight to the middle finger": ["A clear direction: a stable career and a sense of purpose, often in one field you grow into over many years.", { drive: 2 }],
    "Starts from the Mount of Moon": ["Success through other people: clients, audiences or supporters help shape your path, so working with the public suits you.", { heart: 1, intuition: 1 }],
    "Starts from the life line": ["Self-made: you rise through your own effort, often after an early start shaped by family or duty.", { drive: 2 }],
    "Absent": ["A free path: no single fixed career. Many happy, successful people have no fate line; you simply write your own story.", { intuition: 1 }],
    "Broken": ["A change of direction: a new job or calling. Palmists read the new start as just as important as the old line.", { drive: 1 }],
  },
  "sun-line": {
    "Clear and long": ["Recognition and a talent that shines: your work tends to be noticed and remembered.", { heart: 1, drive: 1 }],
    "Short, near the fingers": ["Success that grows later: recognition and contentment build up in the second half of life.", { mind: 1 }],
    "Absent": ["No sun line is common and not a bad sign: success shows through your other lines instead.", {}],
  },
  "health-line": {
    "Absent": ["According to Cheiro, no line here is a good sign: a sound constitution.", {}],
    "Clear and straight": ["Good business instincts and communication: Cheiro linked this line with Mercury, the planet of trade and words.", { mind: 1 }],
    "Wavy": ["A reminder to look after digestion and rest. Palmistry cannot diagnose anything, so treat it as a nudge toward good habits.", {}],
  },
};
export const LINE_ORDER = ["heart-line", "head-line", "life-line", "fate-line", "sun-line", "health-line"];
export const LINE_QUESTIONS = {
  "heart-line": "Look at the top line across your palm, below the fingers. Where does it end, and what does it look like?",
  "head-line": "Look at the line across the middle of your palm, starting between the thumb and index finger.",
  "life-line": "Look at the curved line around the base of your thumb.",
  "fate-line": "Look for a line running up the middle of your palm toward the middle finger.",
  "sun-line": "Look for a line running up toward the ring finger.",
  "health-line": "Look for a slanting line from the base of the palm toward the little finger.",
};

export const MOUNT_DEEP = {
  "mount-jupiter": { strong: "Ambition and leadership: you like to take charge and you care about your reputation.", weak: "Less hunger for status: you are happy to let others lead.", w: { drive: 2 } },
  "mount-saturn": { strong: "Seriousness and depth: you value responsibility, study and time alone to think.", weak: "A light, easy-going outlook: you do not take life too seriously.", w: { mind: 2 } },
  "mount-apollo": { strong: "Taste and creativity: art, beauty and recognition matter to you.", weak: "Practical rather than showy: you care more about usefulness than style.", w: { heart: 1, intuition: 1 } },
  "mount-mercury": { strong: "A quick tongue and a head for business, science or trade.", weak: "You prefer depth to small talk and are not driven by deals.", w: { mind: 2 } },
  "mount-venus": { strong: "Warmth, vitality and love of life: you enjoy people, food, music and affection.", weak: "Reserved affection: you show love quietly and need time to warm up.", w: { heart: 2 } },
  "mount-moon": { strong: "Imagination, intuition and a love of travel or the sea.", weak: "Feet on the ground: you trust facts more than hunches.", w: { intuition: 2 } },
  "mount-mars": { strong: "Courage and endurance: you stand your ground under pressure.", weak: "You avoid fights and look for peaceful solutions.", w: { drive: 2 } },
};

// How two features combine. Each rule: test(answers) → text.
export const PALM_COMBOS = [
  [(a) => a["heart-line"] === "Ends under the index finger" && a["head-line"] === "Straight and long", "Idealistic heart, practical mind: you expect a lot from love, but you plan carefully before you commit."],
  [(a) => a["heart-line"] === "Straight and short" && a["head-line"] === "Straight and long", "Head rules heart: you are logical even in love and slow to show your feelings, but very dependable."],
  [(a) => a["heart-line"] === "Long and gently curved" && a.thumb === "short", "An open heart: warmth and spontaneity lead the way, so you make friends quickly."],
  [(a) => a["head-line"] === "Curving down toward the Mount of Moon" && (a.shape === "water" || a.shape === "fire"), "Imagination is your strongest asset: creative work, writing, design or performance are natural fits."],
  [(a) => a["head-line"] === "Forked at the end" && a.shape === "air", "A born communicator: the writer's fork on an Air hand points to a gift for words and teaching."],
  [(a) => a["fate-line"] === "Absent" && a["sun-line"] === "Clear and long", "A self-made path: no single fixed career, yet recognition comes through your own talent."],
  [(a) => a["fate-line"] === "Starts from the Mount of Moon" && (a.shape === "air" || a.top === "mount-moon"), "Success through the public: clients, readers or audiences carry your career forward."],
  [(a) => a.shape === "earth" && a["fate-line"] === "Clear and straight to the middle finger", "A steady builder: a long, stable career in one field suits you well."],
  [(a) => a["life-line"] === "Joined to the head line at the start" && a.joint === "firm", "A careful starter: you weigh risks before acting, then hold steady once you go."],
  [(a) => a.top === "mount-jupiter" && a.thumb === "long", "Natural leadership: a strong thumb and a full Mount of Jupiter were read as the hand of a leader."],
  [(a) => a.top === "mount-venus" && a["heart-line"] === "Many small branches", "Affectionate and sociable: you keep many close bonds and bring warmth to any group."],
  [(a) => a.top === "mount-mercury" && a["health-line"] === "Clear and straight", "A head for business: a full Mount of Mercury and a clear Mercury line point to trade and communication."],
  [(a) => a.top === "mount-moon" && a.shape === "water", "Deeply intuitive: a full Mount of Moon on a Water hand points to strong imagination and a feel for people."],
  [(a) => a.shape === "fire" && a["head-line"] === "Short", "Action first: you decide fast and learn by doing, so let others handle the fine print."],
];

// ---------- Face ----------
export const FACE_ELEMENTS = {
  Wood: { shape: "Long and slender", hint: "Longer than wide, with a straight forehead and jaw of similar width.", han: "木",
    text: "Upright, principled and kind. Classical texts liken the Wood face to a tall, straight tree: growth-minded, idealistic and good at planning for the long term.",
    strengths: "Integrity, vision, kindness", watch: "Stubborn idealism; taking on too much" },
  Fire: { shape: "Pointed", hint: "Wider in the middle, with a narrower forehead or a pointed chin; lively, angular features.", han: "火",
    text: "Quick, expressive and passionate. The Fire face is read as bright ideas, charisma and a quick temper that cools just as fast.",
    strengths: "Charisma, enthusiasm, creativity", watch: "Impatience; burning out" },
  Earth: { shape: "Square and solid", hint: "Broad jaw and solid, fleshy features; the face looks thick and steady.", han: "土",
    text: "Steady, patient and trustworthy. The Earth face is read as someone who builds wealth slowly and keeps promises.",
    strengths: "Reliability, patience, loyalty", watch: "Stubbornness; resistance to change" },
  Metal: { shape: "Square-oval, well defined", hint: "Clear bone structure and clean lines; neither very long nor very round.", han: "金",
    text: "Decisive, principled and organized. The Metal face is read as a strong sense of justice and a talent for running things well.",
    strengths: "Decisiveness, discipline, fairness", watch: "Rigidity; being too critical" },
  Water: { shape: "Round and full", hint: "Soft, rounded contours and full cheeks.", han: "水",
    text: "Flexible, perceptive and sociable. The Water face is read as resourcefulness and a gift for reading people and situations.",
    strengths: "Adaptability, insight, diplomacy", watch: "Drifting; avoiding firm decisions" },
};

export const FACE_ZONE_LONGEST = {
  upper: { label: "Upper zone (hairline to eyebrows)", text: "A long upper zone is linked with early life, to about age 30: intelligence, education and the support of parents. Classical readers expect a good start." },
  middle: { label: "Middle zone (eyebrows to nose tip)", text: "A long middle zone is linked with the middle years, about 31 to 50: self-made effort, career and your own decisions. Your peak comes in midlife." },
  lower: { label: "Lower zone (nose tip to chin)", text: "A long lower zone is linked with later life, from about 51: home, savings, family and people who rely on you. Classical readers expect comfortable later years." },
  even: { label: "About equal", text: "Three even zones are the classical ideal: a balanced face read as a steady life from youth to old age." },
};

export const FACE_FEATURES = [
  { key: "brows", title: "Eyebrows", note: "Called the Officer of Longevity; linked with siblings, friends and reputation.", options: {
    "Long and smooth": "Longer than the eye and smooth: good relations with siblings and friends, patience and a lasting reputation.",
    "Short": "Shorter than the eye: independent and quick to act; you rely on yourself more than on others.",
    "Thick and dark": "Strong drive and willpower: bold, competitive and protective of the people you love.",
    "Thin or light": "Gentle and refined: diplomatic, sensitive to others and good at keeping the peace." } },
  { key: "seal", title: "Space between the eyebrows", note: "The Seal Hall (印堂), the 'gateway of fortune', linked with hopes and outlook.", options: {
    "Wide (about two fingers)": "Open-minded and optimistic: you forgive easily and see the bright side.",
    "Narrow or joined": "Focused and serious: you take things to heart, so make time to switch off." } },
  { key: "eyes", title: "Eyes", note: "Called the Officer of Observation; linked with spirit, judgment and partnership.", options: {
    "Large and bright": "Expressive and open-hearted: people can read your feelings, and you are drawn to beauty and art.",
    "Small or narrow": "Observant and discreet: you notice details, keep your counsel and judge carefully.",
    "Outer corners turn up": "Confident and ambitious: optimistic and ready to seize chances.",
    "Outer corners turn down": "Kind and easy-going: compassionate, patient and a good listener." } },
  { key: "nose", title: "Nose", note: "Called the Officer of Judgment; the nose tip is the Wealth palace and governs the forties.", options: {
    "Full, rounded tip": "A money-maker: a full, fleshy nose tip is the classical sign of earning and keeping wealth.",
    "Straight, high bridge": "Self-respect and independence: ambitious, with strong years in your forties.",
    "Small or low bridge": "Cooperative: you do well in partnerships and teams, especially with money.",
    "Bridge with a bump": "Assertive and strong-willed: you fight for your position and rarely give up." } },
  { key: "mouth", title: "Mouth and lips", note: "Called the Officer of Speech; linked with communication and enjoyment.", options: {
    "Wide and well defined": "Generous and sociable: an old saying holds that a big mouth 'eats in all four directions'.",
    "Small": "Careful and private: you choose your words, keep secrets and spend thoughtfully.",
    "Full lips": "Warm and affectionate: you enjoy life's pleasures and give affection freely.",
    "Thin lips": "Precise and articulate: clear in speech, reserved with feelings." } },
  { key: "ears", title: "Ears", note: "Called the Officer of Hearing; linked with childhood and inner strength.", options: {
    "Large, with full lobes": "Calm, generous and lucky: long, fleshy lobes are the classical sign of fortune and long life.",
    "Small": "Quick and energetic: you act fast and make your own luck.",
    "Top above the eyebrows": "An early starter: sharp intelligence that shows from a young age.",
    "Top below the eyebrows": "A late bloomer: steady, practical and stronger with time." } },
];

// Element relation between the face shape and the BaZi Day Master (generating and controlling cycles).
export const FACE_BAZI = {
  same: (f) => `Your face shape and your Day Master are both ${f}: a consistent picture, read as a nature that shows openly.`,
  faceGen: (f, d) => `${f} produces ${d}: your face shape supports your Day Master, read as an outer manner that helps your inner nature.`,
  dmGen: (f, d) => `${d} produces ${f}: your inner nature flows out into how you come across, so others easily see your talents.`,
  faceCtl: (f, d) => `${f} controls ${d}: a firm outer manner that disciplines your inner nature; learning to relax brings balance.`,
  dmCtl: (f, d) => `${d} controls ${f}: your inner drive shapes how you come across, and you work hard at the image you show.`,
};

// The hundred-year age map (流年部位). [from, to, han, English name, x, y, region]. Positions are for a man,
// with the subject's left side on the viewer's right; for a woman the paired points are mirrored.
// Ages are nominal (East Asian) ages: 1 at birth, plus 1 at each lunar new year.
export const AGE_MAP = [
  [1, 2, "天輪", "Heaven Wheel (left ear)", 262, 166, "ears"], [3, 4, "天城", "Heaven City (left ear)", 268, 190, "ears"], [5, 7, "天廓", "Heaven Rampart (left ear)", 262, 214, "ears"],
  [8, 9, "天輪", "Heaven Wheel (right ear)", 38, 166, "ears"], [10, 11, "人輪", "Human Wheel (right ear)", 32, 190, "ears"], [12, 14, "地輪", "Earth Wheel (right ear)", 38, 214, "ears"],
  [15, 15, "火星", "Fire Star (top of the forehead)", 150, 62, "forehead"], [16, 16, "天中", "Heaven's Center", 150, 73, "forehead"],
  [17, 17, "日角", "Sun Corner", 172, 80, "forehead"], [18, 18, "月角", "Moon Corner", 128, 80, "forehead"], [19, 19, "天庭", "Heavenly Court", 150, 86, "forehead"],
  [20, 20, "輔角", "Assistant Corner (left)", 190, 92, "forehead"], [21, 21, "輔角", "Assistant Corner (right)", 110, 92, "forehead"], [22, 22, "司空", "Minister of Works", 150, 99, "forehead"],
  [23, 23, "邊城", "Border City (left)", 212, 104, "forehead"], [24, 24, "邊城", "Border City (right)", 88, 104, "forehead"], [25, 25, "中正", "Upright Center", 150, 113, "forehead"],
  [26, 26, "丘陵", "Hills", 206, 122, "forehead"], [27, 27, "塚墓", "Tombs", 94, 122, "forehead"], [28, 28, "印堂", "Seal Hall (between the eyebrows)", 150, 150, "seal"],
  [29, 29, "山林", "Mountain Forest (left)", 232, 130, "forehead"], [30, 30, "山林", "Mountain Forest (right)", 68, 130, "forehead"],
  [31, 31, "凌雲", "Soaring Cloud (left brow)", 172, 146, "brows"], [32, 32, "紫氣", "Purple Air (right brow)", 128, 146, "brows"],
  [33, 33, "繁霞", "Rich Clouds (left brow end)", 208, 145, "brows"], [34, 34, "彩霞", "Colored Clouds (right brow end)", 92, 145, "brows"],
  [35, 35, "太陽", "Great Yang (left eye)", 180, 172, "eyes"], [36, 36, "太陰", "Great Yin (right eye)", 120, 172, "eyes"],
  [37, 37, "中陽", "Middle Yang (left eye)", 192, 172, "eyes"], [38, 38, "中陰", "Middle Yin (right eye)", 108, 172, "eyes"],
  [39, 39, "少陽", "Lesser Yang (left eye corner)", 206, 172, "eyes"], [40, 40, "少陰", "Lesser Yin (right eye corner)", 94, 172, "eyes"],
  [41, 41, "山根", "Mountain Root (top of the nose)", 150, 168, "nose"], [42, 42, "精舍", "Spirit Lodge", 164, 166, "nose"], [43, 43, "光殿", "Hall of Light", 136, 166, "nose"],
  [44, 44, "年上", "Year Above (nose bridge)", 150, 186, "nose"], [45, 45, "壽上", "Longevity Above (nose bridge)", 150, 202, "nose"],
  [46, 46, "顴骨", "Cheekbone (left)", 214, 212, "cheeks"], [47, 47, "顴骨", "Cheekbone (right)", 86, 212, "cheeks"],
  [48, 48, "準頭", "Nose tip", 150, 221, "wealth"], [49, 49, "蘭台", "Orchid Terrace (left nostril)", 165, 226, "wealth"], [50, 50, "廷尉", "Court Officer (right nostril)", 135, 226, "wealth"],
  [51, 51, "人中", "Philtrum", 150, 246, "mouth"], [52, 52, "仙庫", "Immortal's Store (left)", 163, 252, "mouth"], [53, 53, "仙庫", "Immortal's Store (right)", 137, 252, "mouth"],
  [54, 54, "食倉", "Food Granary", 177, 258, "mouth"], [55, 55, "祿倉", "Salary Granary", 123, 258, "mouth"],
  [56, 56, "法令", "Law Line (left)", 192, 250, "mouth"], [57, 57, "法令", "Law Line (right)", 108, 250, "mouth"],
  [58, 58, "虎耳", "Tiger Ear (left)", 220, 262, "mouth"], [59, 59, "虎耳", "Tiger Ear (right)", 80, 262, "mouth"], [60, 60, "水星", "Water Star (mouth)", 150, 270, "mouth"],
  [61, 61, "承漿", "Receiving Fluid (below the lip)", 150, 288, "chin"], [62, 62, "地庫", "Earth Store (left)", 174, 294, "chin"], [63, 63, "地庫", "Earth Store (right)", 126, 294, "chin"],
  [64, 64, "陂池", "Pond", 190, 302, "chin"], [65, 65, "鵝鴨", "Goose and Duck", 110, 302, "chin"],
  [66, 66, "金縷", "Golden Thread (left)", 200, 314, "chin"], [67, 67, "金縷", "Golden Thread (right)", 100, 314, "chin"],
  [68, 68, "歸來", "Return (left)", 178, 318, "chin"], [69, 69, "歸來", "Return (right)", 122, 318, "chin"], [70, 70, "頌堂", "Hall of Praise", 150, 306, "chin"],
  [71, 71, "地閣", "Earth Pavilion (chin)", 150, 326, "chin"], [72, 72, "奴僕", "Servants (left)", 182, 330, "chin"], [73, 73, "奴僕", "Servants (right)", 118, 330, "chin"],
  [74, 74, "腮骨", "Jaw (left)", 226, 290, "chin"], [75, 75, "腮骨", "Jaw (right)", 74, 290, "chin"],
];
// Ages 76–99 go round the edge of the face through the twelve branch positions, two years each, from the chin
// up the left side, over the forehead and down the right side.
const BRANCH_EN = ["Zi (Rat)", "Chou (Ox)", "Yin (Tiger)", "Mao (Rabbit)", "Chen (Dragon)", "Si (Snake)", "Wu (Horse)", "Wei (Goat)", "Shen (Monkey)", "You (Rooster)", "Xu (Dog)", "Hai (Pig)"];
const BRANCH_HAN = "子丑寅卯辰巳午未申酉戌亥";
for (let i = 0; i < 12; i++) {
  const t = (i * Math.PI) / 6, x = Math.round(150 + 108 * Math.sin(t)), y = Math.round(195 + 144 * Math.cos(t));
  AGE_MAP.push([76 + 2 * i, 77 + 2 * i, BRANCH_HAN[i] + "位", `${BRANCH_EN[i]} position (edge of the face)`, x, y, "edge"]);
}

export const AGE_REGIONS = {
  ears: { title: "The ears (ages 1–14)", text: "Childhood: health, family support and the foundations laid in the early years. Firm, well-colored ears were read as a sound start." },
  forehead: { title: "The forehead (ages 15–30)", text: "Youth: education, parents, mentors and the first steps in a career. A smooth, bright, unblemished forehead was read as good fortune in these years." },
  seal: { title: "The Seal Hall (age 28)", text: "The gateway of fortune: hopes, plans and outlook. A clear, open space between the brows was read as a year when wishes can come true." },
  brows: { title: "The eyebrows (ages 31–34)", text: "The early thirties: friends, siblings, reputation and teamwork. Smooth, well-shaped brows were read as help from others." },
  eyes: { title: "The eyes (ages 35–40)", text: "The late thirties: spirit, judgment and partnership. Clear, bright eyes were read as good decisions and a strong marriage." },
  nose: { title: "The nose bridge (ages 41–45)", text: "The early forties: health, resilience and self-reliance. A smooth, unbroken bridge was read as a steady passage through these years." },
  cheeks: { title: "The cheekbones (ages 46–47)", text: "Authority and support: standing in the community and the backing of colleagues and friends." },
  wealth: { title: "The nose tip and nostrils (ages 48–50)", text: "The wealth years: earning, saving and spending. A full nose tip and well-shaped nostrils were read as money that comes and stays." },
  mouth: { title: "Around the mouth (ages 51–60)", text: "The fifties: income from many sources (the 'granaries'), discipline and good speech. Clear laugh lines were read as authority and respect." },
  chin: { title: "The chin and jaw (ages 61–75)", text: "Later life: home, property, savings and the people who rely on you. A full, rounded chin was read as comfortable, well-supported years." },
  edge: { title: "The edge of the face (ages 76–99)", text: "Old age moves round the face through the twelve branch positions. Classical readers looked at the overall complexion and a calm spirit." },
};
