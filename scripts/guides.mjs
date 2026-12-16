// Two guide pages that answer common searches directly:
//   what-year-is-it-in-china/  the Chinese year today, worked out from the build date (the site rebuilds daily)
//   chinese-astrology/         an overview of Chinese astrology that leads to each tool and reference section
import * as L from "./lib.mjs";

const SH = L.STEMS_HAN, BH = L.BRANCHES_HAN;
export const WHAT_YEAR_PATH = "what-year-is-it-in-china/", ASTRO_PATH = "chinese-astrology/";

export function buildGuides(ctx) {
  const { page, u, esc, fmtLong, fmtShort, WEEKDAYS, isoLink, animalLink, yearInfo, newYear, zyLink, nyLink, tblRegion, TODAY, publishedSlugs, allSlugs, warn } = ctx;
  const post = (slug, text) => { if (!allSlugs.has(slug)) warn(`guide pages: no article with the slug ${slug}`); return publishedSlugs.has(slug) ? `<a href="${u(`blog/${slug}/`)}">${text}</a>` : null; };
  const postSentence = (items) => { const xs = items.map(([s, t]) => post(s, t)).filter(Boolean); return xs.length ? `<p class="small">Read more: ${xs.join(" · ")}${/[?.]<\/a>$/.test(xs.at(-1)) ? "" : "."}</p>` : ""; };
  const wd = (iso) => WEEKDAYS[L.weekday(iso)];
  const lichun = (y) => L.AL.solarTerms(y, { lang: "en", country: "CN" }).find((t) => t.longitude === 315).date;
  const han = (F) => `${SH[F.si]}${BH[F.bi]}年`;
  // The traditional count from the Yellow Emperor: year 1 is 2697 BC in one reckoning and 2698 BC in the other.
  const hd = (y) => `${y + 2697} or ${y + 2698}`;

  // ================= What year is it in China? =================
  {
    const gy = +TODAY.slice(0, 4), ly = TODAY >= newYear(gy) ? gy : gy - 1;
    const F = yearInfo(ly), N = yearInfo(ly + 1), start = newYear(ly), next = newYear(ly + 1), end = L.addDays(next, -1);
    const bzY = TODAY >= lichun(gy) ? gy : gy - 1, B = yearInfo(bzY), nextLichun = lichun(bzY + 1);
    const differ = ly !== gy;
    const rows = Array.from({ length: 10 }, (_, k) => ly - 3 + k).map((y) => {
      const Y = yearInfo(y), s = newYear(y), e = L.addDays(newYear(y + 1), -1);
      const cur = (t) => (y === ly ? `<b>${t}</b>` : t);
      return `<tr><td style="white-space:nowrap">${nyLink(y, cur(String(y)))}</td><td>${zyLink(y, cur(Y.title))}<br><span class="small">${Y.label} <span class="han">${han(Y)}</span></span></td><td>${isoLink(s, fmtShort(s))}<br><span class="small">to ${fmtShort(e)}</span></td><td>${hd(y).replace(" or ", " / ")}</td></tr>`;
    }).join("");
    const body = `
<div class="facts"><div><span>Calendar year</span><b>${gy}</b></div><div><span>Chinese zodiac year</span><b>${animalLink(F.bi)} (${F.title})</b></div><div><span>Stem and branch</span><b>${F.label} <span class="han">${han(F)}</span></b></div><div><span>Traditional count</span><b>${hd(ly)}</b></div></div>
<p><b>China uses the Gregorian calendar, so the year in China is ${gy}, the same as everywhere else.</b> By the traditional Chinese lunar calendar, today (${fmtLong(TODAY)}) falls in the <b>Year of the ${F.title}</b>, ${F.label} (${han(F)}), which began with Chinese New Year on ${fmtLong(start)} and ends on ${fmtLong(end)}. ${differ ? `Note that the Chinese year has not changed yet: although the calendar already says ${gy}, Chinese New Year ${gy} only comes on ${fmtLong(next)}.` : `The next Chinese year, the Year of the ${N.title} (${N.label}), begins on ${nyLink(ly + 1, fmtLong(next))}.`}</p>
<section class="card"><h2>Three ways to answer the question</h2>
<ul><li><b>The official year: ${gy}.</b> The People's Republic of China has counted years by the Gregorian calendar since 1949. Dates on documents, newspapers and phones read ${gy}, and the year changes on January 1.</li>
<li><b>The lunar year: the Year of the ${F.title}.</b> Festivals, the zodiac and many family customs follow the Chinese lunisolar calendar, whose year starts at <a href="${u("chinese-new-year/")}">Chinese New Year</a>, between January 21 and February 20. Each lunar year is named by a heavenly stem and an earthly branch (${F.label}, ${han(F)}) and has a zodiac animal (the ${F.animal.name}) and an element (${F.polarity.toLowerCase()} ${F.element.toLowerCase()}).</li>
<li><b>The traditional count: ${hd(ly)}.</b> A year number counted from the legendary Yellow Emperor is sometimes quoted around Chinese New Year. It is not used officially, and sources differ by one year (or by 60) depending on the starting date they choose.</li></ul></section>
<section class="card"><h2>When does the Chinese year change?</h2>
<p>The Chinese zodiac year does <b>not</b> change on January 1. The Year of the ${F.title} runs from ${wd(start)}, ${fmtLong(start)} to ${wd(end)}, ${fmtLong(end)}. Anyone born in January or early February belongs to the previous animal if they were born before Chinese New Year.</p>
<p>BaZi (Four Pillars) and feng shui use a slightly different boundary: the solar year starts at <a href="${u("solar-terms/start-of-spring/")}">Start of Spring</a> (Lichun), around February 4. By that count the ${B.label} (${B.title}) year runs until ${fmtLong(L.addDays(nextLichun, -1))}, and the next one begins on ${fmtLong(nextLichun)}.</p>
<p><a class="btn gold" href="${u("chinese-zodiac/")}">Find your Chinese zodiac sign</a> <a class="btn ghost" href="${u("lunar-date-converter/")}">Convert a date to the lunar calendar</a></p></section>
<section class="card"><h2>Chinese years ${ly - 3} to ${ly + 6}</h2><p>Each row is one lunar year, from Chinese New Year to the day before the next one. The current year is in bold. The traditional count is given in both common reckonings (from 2697 BC / from 2698 BC).</p>
${tblRegion(`Chinese years ${ly - 3} to ${ly + 6}`, `<table class="tbl"><thead><tr><th scope="col">Year</th><th scope="col">Zodiac and name</th><th scope="col">Dates</th><th scope="col">Traditional count</th></tr></thead><tbody>${rows}</tbody></table>`)}</section>
<section class="card"><h2>How Chinese years are named</h2>
<p>Instead of numbers, the Chinese calendar names years with a pair of characters: one of the 10 <b>heavenly stems</b> and one of the 12 <b>earthly branches</b>. The pairs repeat every 60 years, so ${ly} is ${F.label} (${han(F)}), and so were ${ly - 60} and ${ly - 120}. The branch gives the year its zodiac animal, and the stem gives its element and its yin or yang polarity: ${F.label.split(" ")[0]} is ${F.polarity.toLowerCase()} ${F.element.toLowerCase()} and ${F.label.split(" ")[1]} is the ${F.animal.name}, hence the ${F.title}.</p>
<p>Historically, years were also counted by the reign of each emperor (for example, the Qianlong era). That system ended with the last dynasty in 1912. The stem-and-branch names stayed in use for the lunar calendar, horoscopes and festivals.</p>
${postSentence([["heavenly-stems-and-earthly-branches", "Heavenly stems and earthly branches"], ["chinese-calendar-lunar-or-lunisolar", "Is the Chinese calendar lunar or lunisolar?"], ["when-does-the-year-of-the-horse-end", "When does the Year of the Horse end?"]])}</section>
<section class="card"><h2>Frequently asked questions</h2>
<h3>Is it ${ly + 2697} in China?</h3><p>Only in the traditional count, which changes at Chinese New Year. The figure ${ly + 2697} counts from 2697 BC; other sources count from 2698 BC and give ${ly + 2698}. Neither is used for everyday dates in China, where the year is ${gy}.</p>
<h3>What animal is the year ${gy}?</h3><p>${gy} is mostly the Year of the ${yearInfo(gy).title}, which begins on ${fmtLong(newYear(gy))}. Dates from January 1 to ${fmtLong(L.addDays(newYear(gy), -1))} still belong to the Year of the ${yearInfo(gy - 1).title}.</p>
<h3>Is the Chinese year the same in Vietnam and Korea?</h3><p>Almost always. Vietnam (Tết) and Korea (Seollal) use the same lunisolar calendar, calculated for their own time zones, so New Year sometimes falls a day apart. Vietnam replaces the Rabbit with the Cat and the Ox with the Water Buffalo.</p>
<h3>Does Taiwan use a different year?</h3><p>Taiwan's official documents also use the Minguo era, counted from 1912: ${gy} is Minguo ${gy - 1911}. Everyday life there uses the Gregorian year too.</p></section>
${postSentence([["chinese-new-year-2027", "Chinese New Year 2027"], ["year-of-the-fire-goat-2027", "The Year of the Fire Goat"], ["chinese-zodiac-born-in-january-or-february", "Born in January or February?"]])}`;
    page({ p: WHAT_YEAR_PATH, title: `What Year Is It in China? ${gy}, Year of the ${F.title}`, h1: "What Year Is It in China?",
      desc: `China uses the Gregorian year ${gy}. By the lunar calendar it is the Year of the ${F.title} (${F.label}), until ${fmtShort(end)}. The traditional count gives ${hd(ly)}.`,
      lead: `The short answer is ${gy}. The longer answer explains the Chinese zodiac year, the stem-and-branch name and the traditional year count you may see quoted.`, body, crumbName: "What year is it in China?" });
  }

  // ================= Chinese astrology hub =================
  {
    const gy = +TODAY.slice(0, 4), ly = TODAY >= newYear(gy) ? gy : gy - 1, F = yearInfo(ly);
    const card = (href, title, text) => `<a class="zc" href="${u(href)}"><b>${title}</b><small>${text}</small></a>`;
    const body = `
<p>Chinese astrology reads a person's character and timing from the <b>moment of birth as written in the Chinese calendar</b>: the year, month, day and two-hour period, each named by a heavenly stem and an earthly branch. Unlike Western astrology, it does not track the positions of the planets. It works with cycles: <b>yin and yang</b>, the <b>five elements</b>, the <b>12 animals</b> and the 60-pair stem-and-branch cycle. The same ideas drive the Chinese almanac, which picks lucky days and hours.</p>
<p>This page explains the main systems in plain English and links to a free calculator or a reference for each. Everything here is offered for cultural interest and reflection, not as professional advice.</p>
<section class="card"><h2>The building blocks</h2>
<ul><li><b>Yin and yang</b>: every stem and branch is either yang (active, outward) or yin (receptive, inward), alternating in turn.</li>
<li><b>The five elements</b> (Wu Xing): Wood, Fire, Earth, Metal and Water. Each element feeds one and controls another; this cycle is how charts are balanced and how signs are matched.</li>
<li><b>The 10 heavenly stems</b>: a yang and a yin form of each element, such as Jia (yang Wood) and Yi (yin Wood).</li>
<li><b>The 12 earthly branches</b>: the 12 animals, from the Rat to the Pig. They also mark the months, the two-hour periods of the day and the directions.</li>
<li><b>The 60 Jiazi</b>: stems and branches pair up in a 60-step cycle that names every year, month, day and hour. The year of the ${F.title} (${F.label}) is one of the 60; see <a href="${u("bazi/pillars/")}">all 60 pillars</a>.</li></ul>
${postSentence([["five-elements-chinese-astrology", "The five elements"], ["heavenly-stems-and-earthly-branches", "Heavenly stems and earthly branches"], ["chinese-zodiac-animals-in-order", "The 12 animals in order"]])}</section>
<section class="card"><h2>The main systems</h2>
<div class="zgrid">
${card("chinese-zodiac/", "Chinese zodiac", "Your animal sign from your birth year, with its element, personality and compatibility.")}
${card("chinese-zodiac-compatibility/", "Zodiac compatibility", "How two animal signs get along: best matches, clashes and harms.")}
${card("chinese-horoscope/2027/", "Chinese horoscope 2027", "The Year of the Fire Goat for each of the 12 animals.")}
${card("bazi/", "BaZi (Four Pillars)", "The eight characters of your birth, your Day Master, Ten Gods and 10-year luck pillars.")}
${card("zi-wei-dou-shu/", "Zi Wei Dou Shu", "Purple Star Astrology: 12 palaces, 14 major stars and the Four Transformations.")}
${card("kua-number/", "Kua number", "Your feng shui number and your four lucky and four unlucky directions.")}
${card("auspicious-days/", "Auspicious days", "Good days for a wedding, a move, a launch or travel, from the Chinese almanac.")}
${card("chinese-hours/", "The 12 Chinese hours", "The two-hour periods of the day, their animals and the lucky hours.")}
${card("i-ching/", "I Ching", "Cast a hexagram with three coins and read the Book of Changes.")}
</div></section>
<section class="card"><h2>Which system should I start with?</h2>
<ul><li><b>Just curious?</b> Start with your <a href="${u("chinese-zodiac/")}">Chinese zodiac animal</a>. You only need your birth date, but check whether you were born before Chinese New Year, which falls in late January or February.</li>
<li><b>Want a personal chart?</b> <a href="${u("bazi/")}">BaZi</a> needs your date and, ideally, your time of birth. It is the system most used for personality, career and timing. Your <a href="${u("bazi/day-master/")}">Day Master</a> is the best first thing to read.</li>
<li><b>Want a detailed life map?</b> <a href="${u("zi-wei-dou-shu/")}">Zi Wei Dou Shu</a> needs the birth hour and lays out 12 palaces such as career, wealth and relationships.</li>
<li><b>Planning an event?</b> The <a href="${u("auspicious-days/")}">auspicious days finder</a> and the <a href="${u("lucky-days/")}">lucky days by month</a> apply the almanac rules for you.</li></ul>
${postSentence([["what-is-bazi", "What is BaZi?"], ["what-is-zi-wei-dou-shu", "What is Zi Wei Dou Shu?"], ["zi-wei-dou-shu-vs-bazi", "Zi Wei Dou Shu vs BaZi"]])}</section>
<section class="card"><h2>Chinese and Western astrology compared</h2>
${tblRegion("Chinese and Western astrology compared", `<table class="tbl"><thead><tr><th scope="col"><span class="sr-only">Aspect</span></th><th scope="col">Chinese astrology</th><th scope="col">Western astrology</th></tr></thead><tbody>
<tr><th scope="row">Based on</th><td>The Chinese calendar: cycles of stems, branches and elements</td><td>The positions of the Sun, Moon and planets</td></tr>
<tr><th scope="row">Best-known sign</th><td>Your animal, from your birth year</td><td>Your Sun sign, from your birth month and day</td></tr>
<tr><th scope="row">Signs</th><td>12 animals, each with 5 elements: a 60-year cycle</td><td>12 signs, each with 1 element</td></tr>
<tr><th scope="row">A full chart uses</th><td>Year, month, day and hour pillars (BaZi) or 12 palaces (Zi Wei)</td><td>Planets in 12 signs and 12 houses</td></tr>
<tr><th scope="row">Also used for</th><td>Choosing dates, feng shui and naming</td><td>Transits and compatibility</td></tr></tbody></table>`)}
<p>See the <a href="${u("zodiac-signs/")}">12 Western zodiac signs</a> or draw a <a href="${u("birth-chart/")}">Western birth chart</a> to compare.</p>
${postSentence([["chinese-zodiac-vs-western-zodiac", "Chinese zodiac vs Western zodiac"]])}</section>
<section class="card"><h2>This year in Chinese astrology</h2>
<p>The current lunar year is the <b>Year of the ${F.title}</b> (${F.label}, ${han(F)}), from ${fmtLong(newYear(ly))} to ${fmtLong(L.addDays(newYear(ly + 1), -1))}. The next, the Year of the ${yearInfo(ly + 1).title}, begins on ${nyLink(ly + 1, fmtLong(newYear(ly + 1)))}. See <a href="${u(WHAT_YEAR_PATH)}">what year it is in China</a> for the full explanation, or the <a href="${u("chinese-horoscope/2027/")}">Chinese horoscope 2027</a> for each sign.</p>
${postSentence([["tai-sui-2027", "Tai Sui 2027"], ["ben-ming-nian", "Ben Ming Nian: your zodiac year"]])}</section>
<section class="card"><h2>Frequently asked questions</h2>
<h3>Is Chinese astrology the same as the Chinese zodiac?</h3><p>The zodiac, the 12 animals of the birth year, is the best-known part. Full Chinese astrology also uses the month, day and hour of birth, as in BaZi and Zi Wei Dou Shu.</p>
<h3>Do I need my birth time?</h3><p>Not for the zodiac or most of a BaZi chart. The hour pillar in BaZi and the whole Zi Wei chart depend on the two-hour period of birth, so a known time gives a more complete reading.</p>
<h3>Why do calculators sometimes disagree?</h3><p>They may start the year at Chinese New Year or at Start of Spring, use local clock time or true solar time, or handle births near 23:00 differently. Our <a href="${u("methodology/")}">methodology page</a> explains how this site calculates.</p></section>
${postSentence([["why-bazi-calculators-differ", "Why BaZi calculators differ"], ["chinese-almanac-tong-shu", "The Chinese almanac (Tong Shu)"]])}`;
    page({ p: ASTRO_PATH, title: "Chinese Astrology: Zodiac, BaZi, Zi Wei & Five Elements Guide", h1: "Chinese Astrology",
      desc: "A plain-English guide to Chinese astrology: yin and yang, the five elements, the 12 animals, BaZi, Zi Wei and feng shui, with a free calculator for each.",
      lead: "The five elements, the 12 animals and the stem-and-branch calendar, and how BaZi, Zi Wei Dou Shu and the zodiac use them, with a free tool for each.", body, crumbName: "Chinese astrology" });
  }
}
