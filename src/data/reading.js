// Palm reading (summarized from Cheiro, "Palmistry for All", 1916) and Chinese face reading
// (summarized from the classic Shen Xiang Quan Bian 神相全編). Written in new words for cultural reference.

export const PALM_LINES = {
  "life-line": {
    name: "Life line", where: "Curves around the base of the thumb, starting between the thumb and index finger.",
    text: "Old books read this line for vitality, stamina and major life events, not for how long you will live.",
    forms: { "Long, clear and even": "Plenty of vitality and stamina.", "Short or faint": "A reminder to look after your health and keep a steady rhythm.", "Broken": "A period of big change in your life.", "With a parallel line (Mars line)": "Support and protection around you.", "Joined to the head line at the start": "Cautious; you think before you act." },
  },
  "head-line": {
    name: "Head line", where: "Runs across the middle of the palm.",
    text: "Linked with thinking style, decision-making and learning.",
    forms: { "Straight and long": "Logical, practical and focused.", "Curving down toward the Mount of Moon": "Imaginative and drawn to the arts.", "Short": "Practical and quick; prefers action to theory.", "Forked at the end": "Flexible, able to see both sides (Cheiro called it the 'writer's fork').", "Wavy or chained": "Easily distracted; worth training your focus." },
  },
  "heart-line": {
    name: "Heart line", where: "The upper horizontal line, just below the fingers.",
    text: "Linked with feelings and the way you love.",
    forms: { "Ends under the index finger": "Idealistic and faithful in love.", "Ends under the middle finger": "Self-focused and practical in love.", "Long and gently curved": "Warm and openly affectionate.", "Straight and short": "Private and rational about feelings.", "Many small branches": "Emotional, with many connections." },
  },
  "fate-line": {
    name: "Fate line", where: "Runs up from the wrist toward the middle finger.",
    text: "Linked with career, direction and stability in life.",
    forms: { "Clear and straight to the middle finger": "A clear direction and a stable career.", "Starts from the Mount of Moon": "Success that comes through other people or the public.", "Starts from the life line": "Self-made; you rise by your own effort.", "Absent": "Free and unconventional; this is not a bad sign.", "Broken": "A change of job or direction." },
  },
  "sun-line": {
    name: "Sun line", where: "A vertical line under the ring finger.",
    text: "Linked with recognition, success and artistic talent.",
    forms: { "Clear and long": "Recognition and a talent that shines.", "Short, near the fingers": "Success that comes later in life.", "Absent": "Success depends on other lines; not a bad sign." },
  },
  "health-line": {
    name: "Health line (Mercury line)", where: "A slanting line toward the little finger.",
    text: "Cheiro read this line for constitution and a flair for business and communication.",
    forms: { "Absent": "According to Cheiro, a sign of a sound constitution.", "Clear and straight": "Good communication and business instincts.", "Wavy": "Pay attention to digestion and rest." },
  },
};

export const MOUNTS = {
  "mount-jupiter": { name: "Mount of Jupiter", where: "Below the index finger", text: "Ambition, self-respect and leadership." },
  "mount-saturn": { name: "Mount of Saturn", where: "Below the middle finger", text: "Seriousness, reflection and responsibility." },
  "mount-apollo": { name: "Mount of Apollo (Sun)", where: "Below the ring finger", text: "Art, taste and fame." },
  "mount-mercury": { name: "Mount of Mercury", where: "Below the little finger", text: "Communication, business and science." },
  "mount-venus": { name: "Mount of Venus", where: "Base of the thumb", text: "Love, vitality and compassion." },
  "mount-moon": { name: "Mount of Moon", where: "Outer edge of the palm, opposite the thumb", text: "Imagination, intuition and travel." },
  "mount-mars": { name: "Mount of Mars", where: "Middle of the palm and both edges", text: "Courage, endurance and fighting spirit." },
};

export const FACE_ZONES = {
  "upper-zone": { group: "Three zones", name: "Upper zone (hairline to eyebrows)", text: "Classical texts link it with youth, intelligence and the support of parents. A high, broad forehead is read as a sign of intelligence." },
  "middle-zone": { group: "Three zones", name: "Middle zone (eyebrows to tip of the nose)", text: "Linked with middle age, willpower and career. A straight nose and balanced cheekbones are read as self-reliance." },
  "lower-zone": { group: "Three zones", name: "Lower zone (below the nose to the chin)", text: "Linked with later life, family and contentment. A full chin is read as a stable old age." },
  "seal-hall": { group: "Twelve palaces", name: "Life palace – Seal Hall (between the eyebrows)", text: "A bright, open space here is read as an open temperament; a narrow, lined one as a tendency to worry." },
  "career": { group: "Twelve palaces", name: "Career palace (center of the forehead)", text: "Linked with reputation and career." },
  "parents": { group: "Twelve palaces", name: "Parents palace (upper sides of the forehead)", text: "Linked with parents and elders." },
  "travel": { group: "Twelve palaces", name: "Travel palace (the temples)", text: "Linked with travel, moving house and life outside the home." },
  "siblings": { group: "Twelve palaces", name: "Siblings palace (the eyebrows)", text: "Linked with siblings and friends. Long, smooth brows are read as harmony." },
  "property": { group: "Twelve palaces", name: "Property palace (upper eyelids)", text: "Linked with home, land and assets." },
  "spouse": { group: "Twelve palaces", name: "Spouse palace (outer corners of the eyes)", text: "Linked with marriage and partners." },
  "children": { group: "Twelve palaces", name: "Children palace (under the eyes)", text: "Linked with children." },
  "health": { group: "Twelve palaces", name: "Health palace – Mountain Root (bridge of the nose)", text: "Linked with health and stamina." },
  "wealth": { group: "Twelve palaces", name: "Wealth palace (tip and wings of the nose)", text: "Linked with money; full nostrils are read as good at keeping wealth." },
  "servants": { group: "Twelve palaces", name: "Friends palace (sides of the chin)", text: "Linked with staff, helpers and companions." },
  "cheekbones": { group: "Features", name: "Cheekbones", text: "Linked with authority and the ability to command." },
  "mouth": { group: "Features", name: "Mouth", text: "Linked with speech, food and good fortune." },
  "ears": { group: "Features", name: "Ears", text: "Linked with childhood, inborn health and the ability to listen." },
  "philtrum": { group: "Features", name: "Philtrum (groove under the nose)", text: "Classical texts link it with children and vitality." },
};
