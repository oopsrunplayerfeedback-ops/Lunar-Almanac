// Pythagorean numerology and Western astrology reference notes, written for this site.

export const NUMBERS = {
  1: { title: "The Pioneer", text: "Independent, driven and willing to lead. Lesson: listen and cooperate instead of doing everything alone." },
  2: { title: "The Peacemaker", text: "Sensitive, tactful and a gifted partner who brings people together. Lesson: trust yourself and don't lean too much on others' opinions." },
  3: { title: "The Communicator", text: "Creative, cheerful and expressive. Lesson: focus and finish what you start." },
  4: { title: "The Builder", text: "Practical, disciplined and dependable, working step by step. Lesson: stay flexible and welcome change." },
  5: { title: "The Free Spirit", text: "Curious, adaptable and hungry for experience. Lesson: commitment and moderation." },
  6: { title: "The Nurturer", text: "Responsible and loving, devoted to family and community. Lesson: don't carry everything, and care for yourself too." },
  7: { title: "The Seeker", text: "Deep, studious and introspective, with strong intuition. Lesson: open up and share." },
  8: { title: "The Achiever", text: "Ambitious and skilled with money, management and power. Lesson: balance material success with inner values." },
  9: { title: "The Humanitarian", text: "Compassionate, idealistic and focused on the wider world. Lesson: let go and don't cling to the past." },
  11: { title: "Master Number 11 – The Illuminator", text: "Very intuitive and inspired, able to uplift others. Prone to nervous tension; it needs the grounding of the 2." },
  22: { title: "Master Number 22 – The Master Builder", text: "Turns big dreams into reality with vision and practicality. Heavy pressure; it needs the discipline of the 4." },
  33: { title: "Master Number 33 – The Master Teacher", text: "Deep compassion, healing and guidance. Rare; it needs the healthy boundaries of the 6." },
};

export const PERSONAL_YEAR = {
  1: "A year of beginnings: plant seeds and start new projects.", 2: "A year of patience: cooperation and relationships.",
  3: "A year of creativity: socialize and express yourself.", 4: "A year of foundations: work hard and get organized.",
  5: "A year of change: travel, movement and surprises.", 6: "A year of responsibility: family, home and caring for others.",
  7: "A year of reflection: study, rest and look inward.", 8: "A year of harvest: money, career and achievement.",
  9: "A year of completion: finish, let go and prepare a new cycle.",
};

export const SIGNS = [
  { name: "Aries", slug: "aries", sym: "♈︎", from: "Mar 21", to: "Apr 19", element: "Fire", ruler: "Mars", text: "Brave, energetic and a natural pioneer; can be impatient and impulsive." },
  { name: "Taurus", slug: "taurus", sym: "♉︎", from: "Apr 20", to: "May 20", element: "Earth", ruler: "Venus", text: "Steady, practical and fond of beauty and comfort; can be stubborn." },
  { name: "Gemini", slug: "gemini", sym: "♊︎", from: "May 21", to: "Jun 20", element: "Air", ruler: "Mercury", text: "Witty, curious and a great communicator; can be scattered." },
  { name: "Cancer", slug: "cancer", sym: "♋︎", from: "Jun 21", to: "Jul 22", element: "Water", ruler: "Moon", text: "Caring, emotional and devoted to home and family; can be touchy." },
  { name: "Leo", slug: "leo", sym: "♌︎", from: "Jul 23", to: "Aug 22", element: "Fire", ruler: "Sun", text: "Confident, generous and loves the spotlight; can be proud." },
  { name: "Virgo", slug: "virgo", sym: "♍︎", from: "Aug 23", to: "Sep 22", element: "Earth", ruler: "Mercury", text: "Precise, hardworking and helpful; can be overly critical." },
  { name: "Libra", slug: "libra", sym: "♎︎", from: "Sep 23", to: "Oct 22", element: "Air", ruler: "Venus", text: "Charming, fair-minded and artistic; can be indecisive." },
  { name: "Scorpio", slug: "scorpio", sym: "♏︎", from: "Oct 23", to: "Nov 21", element: "Water", ruler: "Pluto and Mars", text: "Intense, determined and loyal; can be jealous or secretive." },
  { name: "Sagittarius", slug: "sagittarius", sym: "♐︎", from: "Nov 22", to: "Dec 21", element: "Fire", ruler: "Jupiter", text: "Optimistic, adventurous and philosophical; can be restless." },
  { name: "Capricorn", slug: "capricorn", sym: "♑︎", from: "Dec 22", to: "Jan 19", element: "Earth", ruler: "Saturn", text: "Disciplined, ambitious and responsible; can be too serious." },
  { name: "Aquarius", slug: "aquarius", sym: "♒︎", from: "Jan 20", to: "Feb 18", element: "Air", ruler: "Uranus and Saturn", text: "Independent, inventive and humanitarian; can seem detached." },
  { name: "Pisces", slug: "pisces", sym: "♓︎", from: "Feb 19", to: "Mar 20", element: "Water", ruler: "Neptune and Jupiter", text: "Dreamy, compassionate and artistic; can avoid hard realities." },
];

export const PLANETS = [
  { id: "Sun", name: "Sun", sym: "☉︎", text: "Identity, vitality and life purpose." },
  { id: "Moon", name: "Moon", sym: "☽︎", text: "Emotions, security needs and habits." },
  { id: "Mercury", name: "Mercury", sym: "☿︎", text: "Thinking, communication and learning." },
  { id: "Venus", name: "Venus", sym: "♀︎", text: "Love, taste, values and money." },
  { id: "Mars", name: "Mars", sym: "♂︎", text: "Action, drive, desire and conflict." },
  { id: "Jupiter", name: "Jupiter", sym: "♃︎", text: "Growth, luck, belief and higher learning." },
  { id: "Saturn", name: "Saturn", sym: "♄︎", text: "Discipline, limits, responsibility and time." },
  { id: "Uranus", name: "Uranus", sym: "♅︎", text: "Innovation, surprise and freedom (a generational planet)." },
  { id: "Neptune", name: "Neptune", sym: "♆︎", text: "Dreams, spirituality and illusion (generational)." },
  { id: "Pluto", name: "Pluto", sym: "♇︎", text: "Deep transformation, power and rebirth (generational)." },
];

export const HOUSES = [
  "Self, appearance and how you begin things", "Money, possessions and self-worth", "Communication, siblings and short trips",
  "Home, family and roots", "Creativity, romance, children and play", "Daily work, health and service",
  "Marriage, partners and contracts", "Shared resources, transformation and intimacy", "Philosophy, long journeys and higher education",
  "Career, reputation and public goals", "Friends, community and hopes", "The inner life, the subconscious and hidden things",
];

export const ASPECTS = [
  { name: "Conjunction", sym: "☌︎", angle: 0, orb: 8, text: "Two energies merge and amplify each other.", kind: "mid" },
  { name: "Sextile", sym: "⚹︎", angle: 60, orb: 5, text: "Opportunity and gentle support when you take the initiative.", kind: "good" },
  { name: "Square", sym: "□︎", angle: 90, orb: 7, text: "Tension that pushes you to act and grow.", kind: "bad" },
  { name: "Trine", sym: "△︎", angle: 120, orb: 7, text: "Natural harmony and ease.", kind: "good" },
  { name: "Opposition", sym: "☍︎", angle: 180, orb: 8, text: "Polarity: two sides that need balancing.", kind: "bad" },
];

// Birth places: name, latitude, longitude, IANA time zone (used to find the UTC offset at birth,
// including daylight saving time and historical changes).
export const CITIES = [
  ["New York, USA", 40.7128, -74.006, "America/New_York"], ["Los Angeles, USA", 34.0522, -118.2437, "America/Los_Angeles"],
  ["Chicago, USA", 41.8781, -87.6298, "America/Chicago"], ["Houston, USA", 29.7604, -95.3698, "America/Chicago"],
  ["Dallas, USA", 32.7767, -96.797, "America/Chicago"], ["Phoenix, USA", 33.4484, -112.074, "America/Phoenix"],
  ["Denver, USA", 39.7392, -104.9903, "America/Denver"], ["Seattle, USA", 47.6062, -122.3321, "America/Los_Angeles"],
  ["San Francisco, USA", 37.7749, -122.4194, "America/Los_Angeles"], ["San Diego, USA", 32.7157, -117.1611, "America/Los_Angeles"],
  ["Miami, USA", 25.7617, -80.1918, "America/New_York"], ["Atlanta, USA", 33.749, -84.388, "America/New_York"],
  ["Boston, USA", 42.3601, -71.0589, "America/New_York"], ["Washington, D.C., USA", 38.9072, -77.0369, "America/New_York"],
  ["Philadelphia, USA", 39.9526, -75.1652, "America/New_York"], ["Detroit, USA", 42.3314, -83.0458, "America/Detroit"],
  ["Minneapolis, USA", 44.9778, -93.265, "America/Chicago"], ["Las Vegas, USA", 36.1699, -115.1398, "America/Los_Angeles"],
  ["Honolulu, USA", 21.3069, -157.8583, "Pacific/Honolulu"], ["Anchorage, USA", 61.2181, -149.9003, "America/Anchorage"],
  ["Toronto, Canada", 43.6532, -79.3832, "America/Toronto"], ["Vancouver, Canada", 49.2827, -123.1207, "America/Vancouver"],
  ["Montreal, Canada", 45.5017, -73.5673, "America/Toronto"], ["Calgary, Canada", 51.0447, -114.0719, "America/Edmonton"],
  ["Mexico City, Mexico", 19.4326, -99.1332, "America/Mexico_City"], ["São Paulo, Brazil", -23.5505, -46.6333, "America/Sao_Paulo"],
  ["Rio de Janeiro, Brazil", -22.9068, -43.1729, "America/Sao_Paulo"], ["Buenos Aires, Argentina", -34.6037, -58.3816, "America/Argentina/Buenos_Aires"],
  ["Lima, Peru", -12.0464, -77.0428, "America/Lima"], ["Bogotá, Colombia", 4.711, -74.0721, "America/Bogota"],
  ["Santiago, Chile", -33.4489, -70.6693, "America/Santiago"],
  ["London, UK", 51.5074, -0.1278, "Europe/London"], ["Manchester, UK", 53.4808, -2.2426, "Europe/London"],
  ["Edinburgh, UK", 55.9533, -3.1883, "Europe/London"], ["Dublin, Ireland", 53.3498, -6.2603, "Europe/Dublin"],
  ["Paris, France", 48.8566, 2.3522, "Europe/Paris"], ["Berlin, Germany", 52.52, 13.405, "Europe/Berlin"],
  ["Madrid, Spain", 40.4168, -3.7038, "Europe/Madrid"], ["Rome, Italy", 41.9028, 12.4964, "Europe/Rome"],
  ["Amsterdam, Netherlands", 52.3676, 4.9041, "Europe/Amsterdam"], ["Stockholm, Sweden", 59.3293, 18.0686, "Europe/Stockholm"],
  ["Warsaw, Poland", 52.2297, 21.0122, "Europe/Warsaw"], ["Athens, Greece", 37.9838, 23.7275, "Europe/Athens"],
  ["Istanbul, Türkiye", 41.0082, 28.9784, "Europe/Istanbul"], ["Moscow, Russia", 55.7558, 37.6173, "Europe/Moscow"],
  ["Cairo, Egypt", 30.0444, 31.2357, "Africa/Cairo"], ["Lagos, Nigeria", 6.5244, 3.3792, "Africa/Lagos"],
  ["Nairobi, Kenya", -1.2921, 36.8219, "Africa/Nairobi"], ["Johannesburg, South Africa", -26.2041, 28.0473, "Africa/Johannesburg"],
  ["Dubai, UAE", 25.2048, 55.2708, "Asia/Dubai"], ["Karachi, Pakistan", 24.8607, 67.0011, "Asia/Karachi"],
  ["Mumbai, India", 19.076, 72.8777, "Asia/Kolkata"], ["Delhi, India", 28.7041, 77.1025, "Asia/Kolkata"],
  ["Bangalore, India", 12.9716, 77.5946, "Asia/Kolkata"], ["Dhaka, Bangladesh", 23.8103, 90.4125, "Asia/Dhaka"],
  ["Bangkok, Thailand", 13.7563, 100.5018, "Asia/Bangkok"], ["Hanoi, Vietnam", 21.0285, 105.8542, "Asia/Ho_Chi_Minh"],
  ["Ho Chi Minh City, Vietnam", 10.7769, 106.7009, "Asia/Ho_Chi_Minh"], ["Kuala Lumpur, Malaysia", 3.139, 101.6869, "Asia/Kuala_Lumpur"],
  ["Singapore", 1.3521, 103.8198, "Asia/Singapore"], ["Jakarta, Indonesia", -6.2088, 106.8456, "Asia/Jakarta"],
  ["Manila, Philippines", 14.5995, 120.9842, "Asia/Manila"], ["Hong Kong", 22.3193, 114.1694, "Asia/Hong_Kong"],
  ["Taipei, Taiwan", 25.033, 121.5654, "Asia/Taipei"], ["Beijing, China", 39.9042, 116.4074, "Asia/Shanghai"],
  ["Shanghai, China", 31.2304, 121.4737, "Asia/Shanghai"], ["Guangzhou, China", 23.1291, 113.2644, "Asia/Shanghai"],
  ["Shenzhen, China", 22.5431, 114.0579, "Asia/Shanghai"], ["Chengdu, China", 30.5728, 104.0668, "Asia/Shanghai"],
  ["Seoul, South Korea", 37.5665, 126.978, "Asia/Seoul"], ["Busan, South Korea", 35.1796, 129.0756, "Asia/Seoul"],
  ["Tokyo, Japan", 35.6762, 139.6503, "Asia/Tokyo"], ["Osaka, Japan", 34.6937, 135.5023, "Asia/Tokyo"],
  ["Sydney, Australia", -33.8688, 151.2093, "Australia/Sydney"], ["Melbourne, Australia", -37.8136, 144.9631, "Australia/Melbourne"],
  ["Brisbane, Australia", -27.4698, 153.0251, "Australia/Brisbane"], ["Perth, Australia", -31.9505, 115.8605, "Australia/Perth"],
  ["Adelaide, Australia", -34.9285, 138.6007, "Australia/Adelaide"], ["Auckland, New Zealand", -36.8485, 174.7633, "Pacific/Auckland"],
];
// Time zones offered for a custom birth place.
export const ZONES = ["Pacific/Honolulu", "America/Anchorage", "America/Los_Angeles", "America/Denver", "America/Phoenix", "America/Chicago", "America/New_York", "America/Halifax", "America/St_Johns", "America/Mexico_City", "America/Bogota", "America/Lima", "America/Santiago", "America/Sao_Paulo", "America/Argentina/Buenos_Aires", "Atlantic/Azores", "Europe/London", "Europe/Dublin", "Europe/Lisbon", "Europe/Paris", "Europe/Berlin", "Europe/Madrid", "Europe/Rome", "Europe/Athens", "Europe/Helsinki", "Europe/Istanbul", "Europe/Moscow", "Africa/Cairo", "Africa/Lagos", "Africa/Johannesburg", "Africa/Nairobi", "Asia/Jerusalem", "Asia/Dubai", "Asia/Tehran", "Asia/Karachi", "Asia/Kolkata", "Asia/Kathmandu", "Asia/Dhaka", "Asia/Yangon", "Asia/Bangkok", "Asia/Ho_Chi_Minh", "Asia/Jakarta", "Asia/Singapore", "Asia/Kuala_Lumpur", "Asia/Manila", "Asia/Shanghai", "Asia/Hong_Kong", "Asia/Taipei", "Asia/Seoul", "Asia/Tokyo", "Australia/Perth", "Australia/Adelaide", "Australia/Darwin", "Australia/Brisbane", "Australia/Sydney", "Australia/Lord_Howe", "Pacific/Auckland", "Pacific/Apia", "UTC"];
