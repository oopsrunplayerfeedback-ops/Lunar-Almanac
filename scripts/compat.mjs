// Chinese zodiac compatibility for every pair of signs (used by the site generator for the 78 pair pages).
// The relations are the traditional branch relations; the score is Lucky Almanac's own summary of them.
import * as L from "./lib.mjs";

const A = L.ANIMALS;
export const pairSlug = (a, b) => { const [x, y] = a <= b ? [a, b] : [b, a]; return `${A[x].slug}-and-${A[y].slug}`; };
export const pairPath = (a, b) => `chinese-zodiac-compatibility/${pairSlug(a, b)}/`;
const PUNISH_NAME = ["the “ungrateful” punishment of the Tiger, Snake and Monkey (無恩之刑)", "the “bullying” punishment of the Ox, Goat and Dog (恃勢之刑)", "the “uncivil” punishment between the Rat and the Rabbit (無禮之刑)"];
const art = (a) => `the ${A[a].name}`;
const andList = (s) => s.replace(/, ([^,]+)$/, " and $1");
/** "Rats", "Oxen". */
export const plural = (name) => (name === "Ox" ? "Oxen" : name + "s");

/** Every traditional relation between two signs, a 0–100 summary score and a label. */
export function relations(a, b) {
  const same = a === b;
  const trine = !same && L.TRINES.findIndex((g) => g.includes(a) && g.includes(b));
  const r = {
    same, trine: trine === false ? -1 : trine, harmony: L.SIX_HARMONY[a] === b, clash: (a - b + 12) % 12 === 6, harm: L.SIX_HARM[a] === b,
    punish: same ? (L.SELF_PUNISHMENT.has(a) ? 3 : -1) : L.PUNISHMENT.findIndex((g) => g.includes(a) && g.includes(b)), destruction: L.DESTRUCTION[a] === b,
  };
  const ea = A[a].element, eb = A[b].element;
  r.element = ea === eb ? "same" : L.GENERATES[ea] === eb ? "a-feeds-b" : L.GENERATES[eb] === ea ? "b-feeds-a" : L.CONTROLS[ea] === eb ? "a-controls-b" : "b-controls-a";
  // Points, so each page can show how its score was worked out.
  r.points = [
    same && ["Same sign", 8], r.trine >= 0 && ["Same trine (san he)", 25], r.harmony && ["Six Harmony (liu he)", 25],
    r.clash && ["Direct clash (liu chong)", -35], r.harm && ["Six Harm (liu hai)", -20],
    r.punish === 3 && ["Self-punishment (zi xing)", -10], r.punish >= 0 && r.punish < 3 && ["Punishment (xing)", -15], r.destruction && ["Destruction (po)", -10],
    r.element === "same" ? [`Same fixed element (${ea})`, 4] : r.element.includes("feeds") ? [r.element === "a-feeds-b" ? `${ea} feeds ${eb}` : `${eb} feeds ${ea}`, 8] : [r.element === "a-controls-b" ? `${ea} controls ${eb}` : `${eb} controls ${ea}`, -8],
  ].filter(Boolean);
  r.raw = 60 + r.points.reduce((t, [, n]) => t + n, 0);
  r.score = Math.max(12, Math.min(96, r.raw));
  r.negatives = r.points.filter(([t, n]) => n < 0 && !/controls/.test(t)).map(([t]) => t);
  r.label = r.score >= 85 ? "Excellent match" : r.score >= 70 ? "Good match" : r.score >= 55 ? "Fair match" : r.score >= 40 ? "Mixed match" : r.score >= 25 ? "Challenging match" : "Difficult match";
  r.cls = r.score >= 70 ? "good" : r.score >= 40 ? "mid" : "bad";
  r.tags = [
    same && ["mid", "Same sign"], r.trine >= 0 && ["good", `Trine: ${L.TRINE_NAMES[r.trine]}`], r.harmony && ["good", "Six Harmony (secret friends)"],
    r.clash && ["bad", "Direct clash (opposite signs)"], r.harm && ["bad", "Six Harm"], r.punish === 3 && ["bad", "Self-punishment"], r.punish >= 0 && r.punish < 3 && ["bad", "Punishment"],
    r.destruction && ["bad", "Destruction"],
    !same && r.trine < 0 && !r.harmony && !r.clash && !r.harm && r.punish < 0 && !r.destruction && ["mid", "No special relation (neutral)"],
  ].filter(Boolean);
  return r;
}

/** Plain-English text for one pair: summary, element, love, friendship and work, things to watch, tips. */
export function pairText(a, b) {
  const r = relations(a, b), X = A[a], Y = A[b], ea = X.element, eb = Y.element;
  const parts = [];
  if (r.same) parts.push(`Two ${plural(X.name)} share the same strengths and the same blind spots. It is easy for them to agree on how to live, but neither one balances the other's weak points.`);
  if (r.trine >= 0) parts.push(`${cap(art(a))} and ${art(b)} belong to the same trine, the ${L.TRINE_NAMES[r.trine]}. Signs in a trine (三合, san he) share an outlook and a pace, so this is one of the classic best matches: they understand each other's goals and pull in the same direction.`);
  if (r.harmony) parts.push(`They form a Six Harmony pair (六合, liu he), the “secret friends” of the zodiac. Each quietly supplies what the other lacks, which makes the bond supportive and loyal, often stronger in private than it looks from outside.`);
  if (r.clash) parts.push(`${cap(art(a))} and ${art(b)} sit opposite each other on the zodiac wheel, a direct clash (六沖, liu chong). Their instincts pull in different directions, so the relationship needs patience and clear compromises. Opposites can attract strongly, but tradition counts a direct clash among the hardest pairings.`);
  if (r.harm) parts.push(`They form a Six Harm pair (六害, liu hai). The trouble is rarely open conflict; it is small hurts and misunderstandings that build up when things go unsaid.`);
  if (r.punish === 3) parts.push(`Tradition also lists the ${X.name} as a “self-punishing” sign (自刑), so two ${plural(X.name)} can amplify each other's moods: shared stress turns into friction unless one of them steps back.`);
  else if (r.punish >= 0) parts.push(`The two signs are linked by ${PUNISH_NAME[r.punish]}. Tradition reads a punishment as friction, power struggles or harsh words, so respect and fair rules matter more than usual.`);
  if (r.destruction) parts.push(`${parts.length ? "There is also a Destruction (破, po) between them" : `${cap(art(a))} and ${art(b)} form a Destruction pair (破, po)`}: plans made together can be disrupted, so it pays to double-check shared money and big decisions.`);
  if (r.tags.some(([, t]) => t.startsWith("No special"))) parts.push(`${cap(art(a))} and ${art(b)} have no special traditional link: no trine, harmony, clash or harm. That makes this a neutral pairing whose success depends mostly on the two people themselves.`);
  const el = r.element === "same" ? (r.same ? `Both are ${ea} signs, so they share the same basic energy.` : `Both have the fixed element ${ea}, which gives a natural ease: they recharge in similar ways.`)
    : r.element === "a-feeds-b" ? `By fixed element, the ${X.name} is ${ea} and the ${Y.name} is ${eb}. ${ea} feeds ${eb} in the five-element cycle, so the ${X.name} tends to support and encourage the ${Y.name}.`
    : r.element === "b-feeds-a" ? `By fixed element, the ${X.name} is ${ea} and the ${Y.name} is ${eb}. ${eb} feeds ${ea} in the five-element cycle, so the ${Y.name} tends to support and encourage the ${X.name}.`
    : r.element === "a-controls-b" ? `By fixed element, the ${X.name} is ${ea} and the ${Y.name} is ${eb}. ${ea} controls ${eb}, so the ${X.name} may try to steer the ${Y.name}; it works when that becomes guidance rather than pressure.`
    : `By fixed element, the ${X.name} is ${ea} and the ${Y.name} is ${eb}. ${eb} controls ${ea}, so the ${Y.name} may try to steer the ${X.name}; it works when that becomes guidance rather than pressure.`;
  const band = r.score >= 85 ? 0 : r.score >= 70 ? 1 : r.score >= 55 ? 2 : r.score >= 40 ? 3 : 4;
  const both = r.same ? `${plural(X.name)} are ${andList(X.strengths)}` : `${plural(X.name)} are ${andList(X.strengths)}; ${plural(Y.name)} are ${andList(Y.strengths)}`;
  const fr1 = r.negatives.length > 1 ? "some friction" : "one point of friction";
  const friction = r.negatives.length ? r.negatives.join(" and ").toLowerCase().replace(/ \([^)]*\)/g, "") : "";
  const love = [
    `${both}. Tradition counts this among the best matches: the two are said to feel at home together quickly and to build trust easily. In a long marriage the main risk is taking each other for granted.`,
    `${both}. Tradition sees real warmth in this match${friction ? `, with ${fr1} (${friction})` : ""}. It is said to last best when both talk openly about money, family plans and free time.`,
    friction ? `${both}. Tradition sees no special harmony here and ${fr1} (${friction}), so the relationship rests on shared interests, clear agreements and everyday kindness.`
      : `${both}. Tradition sees no strong link either way: no special harmony and no conflict. The relationship grows from shared interests and everyday kindness.`,
    `${both}. Tradition sees attraction but also friction${friction ? ` (${friction})` : ""}. Couples with this pairing are advised to agree on clear roles and not to keep score.`,
    `${both}. Tradition sees more tension than ease here${friction ? ` (${friction})` : ""}. Many such couples still do well, usually because they respect each other's space and settle disagreements calmly and early.`,
  ][band];
  const work = [
    `As friends or colleagues, tradition sees a strong team: they share goals and fill each other's gaps, and business partnerships between them are traditionally favored.`,
    `As friends or colleagues they cooperate well. Give each one a clear area of responsibility and they will rarely step on each other's toes.`,
    `As friends or colleagues they get along on a practical level. Results depend on shared goals more than on chemistry.`,
    `At work they can achieve a lot, but they should put agreements in writing and settle who decides what before problems appear.`,
    `At work this pairing is happier with some distance, for example different roles or projects, than in a close daily partnership.`,
  ][band];
  const watch = r.same ? `The ${X.name} ${X.watch}, and two of them can make it twice as noticeable.` : `The ${X.name} ${X.watch}, while the ${Y.name} ${Y.watch}.`;
  const tips = [
    r.clash ? "Plan big moves (a home, a wedding, a business) carefully and avoid rushing decisions under pressure." : r.harm ? "Say small annoyances out loud early, before they grow." : r.punish >= 0 ? "Agree on fair rules for money and chores, and avoid harsh words in arguments." : r.trine >= 0 || r.harmony ? "Use the natural ease of the match to tackle shared goals, such as saving or travel." : "Build shared routines and interests: they matter more than the signs in a neutral match.",
    r.element.includes("controls") ? "Notice when guidance turns into control, and let the other person lead in their own areas." : r.element === "same" ? "Bring in outside friends and interests so the relationship does not become an echo chamber." : "Thank the partner who gives the most support, so the flow of care goes both ways.",
    "Check your full charts too: the day and hour pillars in BaZi say far more about a relationship than the year sign alone.",
  ];
  return { r, parts, el, love, work, watch, tips };
}
function cap(s) { return s[0].toUpperCase() + s.slice(1); }

/** One factual sentence naming the traditional relations, used above the hand-written text (which explains them). */
export function factLine(a, b) {
  const r = relations(a, b), X = A[a], Y = A[b], f = [];
  if (r.same) return `Both partners are ${plural(X.name)}. ${r.punish === 3 ? `Tradition lists the ${X.name} as a self-punishing sign (自刑 zi xing).` : "Tradition sees neither special harmony nor conflict within one sign."}`;
  if (r.trine >= 0) f.push(`the same trine, the ${L.TRINE_NAMES[r.trine]} (三合 san he)`);
  if (r.harmony) f.push("a Six Harmony (六合 liu he)");
  if (r.clash) f.push("a direct clash as opposite signs (六沖 liu chong)");
  if (r.harm) f.push("a Six Harm (六害 liu hai)");
  if (r.punish >= 0) f.push(PUNISH_NAME[r.punish]);
  if (r.destruction) f.push("a Destruction (破 po)");
  const list = f.length > 1 ? f.slice(0, -1).join(", ") + " and " + f.at(-1) : f[0];
  return f.length ? `In the traditional charts, the ${X.name} and the ${Y.name} are linked by ${list}.`
    : `In the traditional charts, no trine, harmony, clash, harm, punishment or destruction links the ${X.name} and the ${Y.name}: a neutral pairing.`;
}
