// Text for the tool pages and the information pages.
// Edit the text in this file and push it to GitHub: the website rebuilds itself.
// {name} = site name (site.config.json), {base} = the site's base path, {contact} = contact email from site.config.json.

export const TOOLS = [
  {
    key: "today", path: "",
    title: "Chinese Lunar Calendar Today: Lucky Hours",
    desc: "Today's Chinese lunar calendar: your lunar date, lucky or unlucky day, lucky hours and what to do or avoid, plus free Zi Wei, BaZi and I Ching.",
    h1: "Lunar Calendar Today: Lucky Days & Hours",
    lead: "Your date in the Chinese, Vietnamese and Korean lunar calendars, with lucky hours and what to do or avoid.",
    article: `<h2>What is the Chinese lunar calendar?</h2>
<p>The Chinese lunar calendar, also followed in Vietnam and Korea, is a lunisolar calendar: each month begins on the day of the new moon, and a leap month is added about every three years so that the year stays in step with the seasons. Alongside the months it tracks the 24 solar terms, the 60-day cycle of heavenly stems and earthly branches, and the 12 zodiac animals. It is still used across East Asia to set the dates of Chinese New Year, the Mid-Autumn Festival and family events.</p>
<h2>Yellow Path and Black Path days</h2>
<p>The traditional almanac (Tong Shu, or Huang Li) assigns each day to one of 12 spirits. Six of them, such as the Azure Dragon and the Golden Coffer, make a <b>Yellow Path (Huang Dao)</b> day, considered auspicious. The other six, such as the White Tiger and the Black Tortoise, make a <b>Black Path (Hei Dao)</b> day. The almanac then adds the 12 day officers, the 28 lunar mansions and a few taboo days to judge each activity separately.</p>
<h2>The 12 double hours</h2>
<p>A day is divided into 12 double hours named after the zodiac animals, starting with the Rat hour at 11 pm. Every day, six of these hours are lucky. Even on a Black Path day, the almanac suggests starting important things in one of the lucky hours.</p>
<h2>Which calendar does this site use?</h2>
<p>Dates follow the Chinese calendar (China Standard Time, UTC+8) by default. You can switch to the Vietnamese (UTC+7) or Korean (UTC+9) calendar; they follow the same rules but occasionally start a month one day apart. "Today" always follows the clock on your own device.</p>`,
  },
  {
    key: "calendar", path: "chinese-calendar/",
    title: "Chinese Calendar: Lunar Calendar by Month (1901–2099)",
    desc: "Monthly Chinese lunar calendar with Yellow Path days, festivals, leap months and solar terms. Switch between the Chinese, Vietnamese and Korean calendars.",
    h1: "Chinese Calendar",
    lead: "Pick a month and year to see the lunar calendar. Tap any day for its pillars, lucky hours, day officer, lunar mansion and what to do.",
    article: `<h2>How to read the calendar</h2>
<p>The large number is the Gregorian date and the small number is the lunar day. On the first day of each lunar month the small label shows month/day, and “L” marks a leap month. A gold dot marks an auspicious Yellow Path day and a star marks a festival.</p>
<h2>Why do the Chinese and Vietnamese calendars sometimes differ?</h2>
<p>Both use the same astronomical rules but different time zones (UTC+8 and UTC+7). When a new moon falls between 11 pm and midnight in Vietnam, the first day of the month differs by one day. In 2007 Vietnamese Tet came one day before Chinese New Year; in 1985 the gap was a whole month (January 21 against February 20), because the leap month fell in a different place. In 2027 Korea celebrates one day after China.</p>
<p>Browse the calendar year by year in the <a href="{base}calendar/">calendar archive</a>.</p>`,
  },
  {
    key: "convert", path: "lunar-date-converter/",
    title: "Lunar Date Converter: Chinese Lunar to Gregorian & Back",
    desc: "Convert a Gregorian date to the Chinese lunar calendar or a lunar date to Gregorian, with leap months, from 1901 to 2099. Chinese, Vietnamese and Korean calendars.",
    h1: "Lunar Date Converter",
    lead: "Enter a Gregorian date to find the lunar date, or enter a lunar date (including leap months) to find the Gregorian date.",
    article: `<h2>Converting a lunar birthday</h2>
<p>Many families record birthdays in the lunar calendar. Because lunar months move against the Gregorian calendar, a lunar birthday falls on a different Gregorian date every year. Enter your lunar birthday with this year's lunar year to find this year's date.</p>
<h2>Leap months</h2>
<p>About every three years the lunar year has 13 months. The extra month repeats the number of the month before it and is called a leap month. If a lunar date is in a leap month, tick “Leap month”. If the date does not exist (for example a month with only 29 days), the converter tells you.</p>
<h2>Accuracy</h2>
<p>The calculation covers 1901 to 2099 and is based on astronomical new moons and solar terms.</p>`,
  },
  {
    key: "lucky-days", path: "auspicious-days/",
    title: "Auspicious Days Finder: Wedding, Moving, Business Opening",
    desc: "Find auspicious days for a wedding, moving house, a business opening or groundbreaking with the Chinese almanac. Every day is scored with clear reasons.",
    h1: "Auspicious Days Finder",
    lead: "Choose an activity and a date range. Every day is scored by the Chinese almanac rules (Yellow Path days, day officers, lunar mansions and taboo days) and, if you like, your zodiac sign.",
    article: `<h2>How days are scored</h2>
<ul><li>Yellow Path day +2, Black Path day −2.</li><li>A day officer that favors the activity +2; one that is unfavorable for it −3.</li><li>Lucky lunar mansion +1, unlucky mansion −1.</li><li>San Niang Sha days, moon taboo days and days that clash with your zodiac sign lose points.</li></ul>
<p>These are the common rules of the traditional almanac. Classical books add many more and sometimes disagree, so use the results as cultural guidance alongside practical needs.</p>
<p>Prefer a ready-made list? See <a href="{base}lucky-days/">lucky days by month</a>.</p>`,
  },
  {
    key: "zi-wei", path: "zi-wei-dou-shu/",
    title: "Free Zi Wei Dou Shu Chart (Purple Star Astrology) Calculator",
    desc: "Free Zi Wei Dou Shu (Purple Star Astrology) chart: 12 palaces, 14 major stars, minor stars, Four Transformations, 10-year periods and yearly readings explained.",
    h1: "Zi Wei Dou Shu Chart",
    lead: "Create a birth profile (date, time, gender and place) and see your full chart. Tap any palace to read its stars, their brightness and the Four Transformations.",
    article: `<h2>What is Zi Wei Dou Shu?</h2>
<p>Zi Wei Dou Shu, or Purple Star Astrology, is a Chinese system that places more than 100 stars into 12 palaces according to your lunar birth date and birth hour. Each palace stands for an area of life such as career, wealth, marriage or health, and the stars in it describe how that area tends to unfold.</p>
<h2>Why is the birth time needed?</h2>
<p>The birth hour decides where the Life palace and the Body palace fall, so a Zi Wei chart cannot be cast without it. If you don't know your birth time, you can still use BaZi with three pillars, the Chinese zodiac and numerology.</p>
<p>Learn the meaning of the <a href="{base}zi-wei-dou-shu/guide/">14 major stars and 12 palaces</a>.</p>`,
  },
  {
    key: "bazi", path: "bazi/",
    title: "Free BaZi Calculator: Four Pillars of Destiny Chart",
    desc: "Free BaZi (Four Pillars of Destiny) calculator: the eight characters, Day Master, Ten Gods, hidden stems, Na Yin, symbolic stars and 10-year luck pillars.",
    h1: "BaZi (Four Pillars of Destiny)",
    lead: "BaZi describes your birth moment with four pillars (year, month, day and hour), each made of a heavenly stem and an earthly branch: eight characters in all.",
    article: `<h2>What is the Day Master?</h2>
<p>The heavenly stem of the day pillar is called the Day Master and represents you. Every other character is read through its relationship with the Day Master, which gives the Ten Gods: resource, output, wealth, power and companions.</p>
<h2>When does the BaZi year begin?</h2>
<p>The year pillar changes at Start of Spring (around February 4), not on Chinese New Year, and the month pillar changes at each sectional solar term. That is why someone born in late January can belong to the previous BaZi year.</p>
<h2>No birth time?</h2>
<p>The calculator still builds the year, month and day pillars and shows what is missing.</p>`,
  },
  {
    key: "zodiac", path: "chinese-zodiac-compatibility/",
    title: "Chinese Zodiac Compatibility Calculator & Your Animal Sign",
    desc: "Find your Chinese zodiac animal and element by birth year, and check the compatibility of two signs: trines, six harmony, clashes and element balance.",
    h1: "Chinese Zodiac & Compatibility",
    lead: "Enter a lunar birth year to see the animal and element, or enter two birth years to compare the signs.",
    article: `<h2>Born in January or February?</h2>
<p>The zodiac year starts on Chinese New Year, which falls between January 21 and February 20. If you were born before that year's New Year, your animal is the one of the previous year. Check the date on the page for <a href="{base}chinese-zodiac/">each birth year</a>.</p>
<h2>How compatibility is judged</h2>
<p>Signs in the same trine (for example Rat, Dragon and Monkey) and the six harmony pairs (such as Rat and Ox) are traditionally good matches. Opposite signs, six apart, clash. The Na Yin elements of the two birth years add a second layer: elements that feed each other are favorable and elements that control each other bring friction.</p>`,
  },
  {
    key: "birth-chart", path: "birth-chart/",
    title: "Free Birth Chart Calculator: Sun, Moon & Rising Sign",
    desc: "Free natal birth chart: Sun, Moon and rising sign, all ten planets, the 12 houses and major aspects, computed with a precise astronomy library.",
    h1: "Birth Chart",
    lead: "Enter your birth date, time and place to see your Sun, Moon and rising sign, the planets in the 12 houses and the major aspects.",
    article: `<h2>Sun, Moon and rising sign</h2>
<p>Your Sun sign describes your core identity, your Moon sign your emotional needs and your rising sign (Ascendant) the way you meet the world. The Moon moves about 13° a day and the Ascendant changes every two hours or so, which is why the birth time matters.</p>
<h2>Time zones and daylight saving time</h2>
<p>The UTC offset at your birth is worked out from the birth place and date, including daylight saving time and historical changes. You can type a different value in your profile if you know better.</p>
<p>See the <a href="{base}zodiac-signs/">12 zodiac signs</a>.</p>`,
  },
  {
    key: "numerology", path: "numerology/",
    title: "Free Numerology Calculator: Life Path & Expression Numbers",
    desc: "Free Pythagorean numerology calculator: Life Path, Expression, Soul Urge and Personality numbers, personal year, pinnacles, challenges and the birth date grid.",
    h1: "Numerology",
    lead: "Enter your full birth name and birth date to see your core numbers and where you are in your personal cycles.",
    article: `<h2>How is the Life Path number calculated?</h2>
<p>Add every digit of your birth date and keep reducing until one digit remains, except for the master numbers 11, 22 and 33. For September 19, 1990: 1+9+0+9+1+9+9+0 = 38, and 3+8 = 11, a master number.</p>
<p>Read the meaning of each number: ${[1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 22, 33].map((n) => `<a href="{base}numerology/number-${n}/">${n}</a>`).join(", ")}.</p>`,
  },
  {
    key: "i-ching", path: "i-ching/",
    title: "Free I Ching Reading Online: Toss Coins & Read Hexagrams",
    desc: "Free online I Ching reading: toss three coins, use Plum Blossom numbers or browse all 64 hexagrams, with the classical text and the James Legge translation.",
    h1: "I Ching Reading",
    lead: "Hold a clear question in mind and toss the coins six times, or cast with three numbers. You get the primary and changing hexagrams, the Judgment and the changing lines.",
    article: `<h2>How the coin method works</h2>
<p>Three coins are tossed for each line, from the bottom up. Heads count 3 and tails 2, so each toss totals 6, 7, 8 or 9. Seven and 9 are solid (yang) lines, 6 and 8 broken (yin) lines; 6 and 9 are changing lines, which turn into their opposite and give the second hexagram.</p>
<p>Browse <a href="{base}i-ching/hexagrams/">all 64 hexagrams</a>.</p>`,
  },
  {
    key: "tarot", path: "tarot/",
    title: "Free Tarot Reading Online: One, Three or Five Cards",
    desc: "Free online tarot reading with the 78-card Rider–Waite–Smith deck: draw one card, a three-card past–present–future spread or a five-card spread.",
    h1: "Tarot Reading",
    lead: "Choose a spread, focus on your question and draw. Tap each card to turn it over and read its meaning.",
    article: `<h2>Reversed cards</h2>
<p>When a card appears upside down, its energy is often blocked, delayed or turned inward. You can switch reversed cards off if you prefer to read upright meanings only.</p>
<p>See the meaning of <a href="{base}tarot/cards/">all 78 tarot cards</a>.</p>`,
  },
  {
    key: "palm", path: "palm-reading/",
    title: "Palm Reading Guide: Life, Head, Heart & Fate Lines",
    desc: "Interactive palm reading guide: tap the life, head, heart, fate, sun and health lines or the mounts, and pick what your hand looks like.",
    h1: "Palm Reading",
    lead: "An interactive guide to the main lines and mounts of the hand, based on Cheiro's classic Palmistry for All (1916).",
    article: `<h2>Which hand should I read?</h2>
<p>Palm readers usually read the dominant hand for the present and future, and the other hand for inborn tendencies.</p>
<h2>A note of caution</h2>
<p>Palmistry is folk tradition. A short or broken line says nothing about your health or how long you will live.</p>`,
  },
  {
    key: "face", path: "face-reading/",
    title: "Chinese Face Reading Guide: The Twelve Palaces of the Face",
    desc: "Interactive guide to Chinese face reading: the three zones, the twelve palaces and the five features of the face as described in classical texts.",
    h1: "Chinese Face Reading",
    lead: "Tap an area of the face to learn its traditional name and meaning in the classic Shen Xiang Quan Bian. No photos are used.",
    article: `<h2>The three zones</h2>
<p>Classical face reading divides the face into an upper, middle and lower zone, linked with youth, middle age and later life. The twelve palaces map areas of life, such as career and wealth, onto parts of the face.</p>
<p>This page is for cultural interest. Appearance is not a reliable guide to anyone's character or future.</p>`,
  },
  {
    key: "profile", path: "profile/", noindex: true,
    title: "Birth Profiles", desc: "Manage birth profiles for the Zi Wei, BaZi and birth chart tools. Profiles are stored only in your browser and are never sent anywhere.",
    h1: "Birth Profiles", lead: "Create, edit or switch birth profiles. They are stored only on this device.",
  },
  {
    key: "about", path: "about/",
    title: "About {name}: How the Calendar & Charts Are Calculated",
    desc: "About {name}: how the Chinese calendar, Zi Wei, BaZi and birth charts are calculated, the classical sources behind them and a live self-test.",
    h1: "About {name}",
    lead: "How this site works, the classical sources behind the explanations and an automatic self-test of the calculations.",
    article: `<h2>Who we are</h2>
<p>{name} is an independent website about the Chinese lunar calendar, auspicious days and Chinese astrology, written in plain English for readers around the world. We are not affiliated with any temple, religious organization or fortune-telling business, and we do not sell readings.</p>
<h2>What you will find here</h2>
<ul>
<li>A daily <a href="{base}">Chinese calendar</a> with the lunar date, Yellow and Black Path days, lucky hours and what the almanac favors.</li>
<li>Tools to <a href="{base}lunar-date-converter/">convert lunar dates</a>, <a href="{base}auspicious-days/">find auspicious days</a> by activity, and look up <a href="{base}chinese-new-year/">Chinese New Year</a> dates.</li>
<li>Chinese astrology charts: <a href="{base}zi-wei-dou-shu/">Zi Wei Dou Shu</a>, <a href="{base}bazi/">BaZi</a> and the <a href="{base}chinese-zodiac/">Chinese zodiac</a>, plus the <a href="{base}i-ching/">I Ching</a>, tarot, numerology and Western birth charts.</li>
<li><a href="{base}blog/">Articles</a> that explain the traditions behind the calendar in everyday language.</li>
</ul>
<h2>How we work</h2>
<ul>
<li><b>Calculated, not copied.</b> Every date, lucky day and chart is computed in your browser from astronomical data and published rules. The same calculations power both the tools and the articles, so a date in an article always matches the calendar.</li>
<li><b>Checked before publishing.</b> Articles are researched and checked against our calculations before they go live. When we find a mistake, we correct it.</li>
<li><b>Tradition, not promises.</b> We explain what the almanac and the classical texts say. We do not claim that any day, sign or chart can guarantee an outcome.</li>
<li><b>Your data stays with you.</b> Birth details you enter are stored only on your own device. See our <a href="{base}privacy/">privacy policy</a>.</li>
</ul>
<h2>Methods and sources</h2>
<p>Read exactly how lunar dates, solar terms, lucky days and charts are calculated, and which classical sources we draw on, on our <a href="{base}methodology/">How we calculate</a> page.</p>
<h2>Contact</h2>
<p>Questions, corrections or ideas for new articles: {contact}. More details are on the <a href="{base}contact/">contact page</a>.</p>`,
  },
];

export const STATIC_PAGES = {
  "contact/": {
    title: "Contact Us", h1: "Contact us",
    desc: "Contact {name} with corrections, questions about a calculation, article ideas or partnership enquiries.",
    body: `<p>We would love to hear from you. The quickest way to reach us is by email:</p>
<p class="contact-mail"><b>{contact}</b></p>
<h2>What to write to us about</h2>
<ul>
<li><b>Corrections.</b> If a date, lucky day or explanation looks wrong, send the page address and what you expected. We check every report against our calculations.</li>
<li><b>Questions about a calculation.</b> For example, why a day is rated "Good" for moving house, or why the Korean calendar shows a different date.</li>
<li><b>Ideas for articles or tools.</b> Tell us what you would like to understand better.</li>
<li><b>Partnerships and advertising.</b> Please include your website and a short description.</li>
</ul>
<h2>Before you write</h2>
<ul>
<li>We do not offer personal readings, predictions or advice about health, money or legal matters.</li>
<li>Please do not send sensitive personal information. If your question is about a chart, the birth date and time are enough; there is no need to include your full name.</li>
<li>We read every message and try to reply within a few days.</li>
</ul>
<p>To learn how the site works first, see <a href="{base}about/">About {name}</a> and <a href="{base}methodology/">How we calculate</a>.</p>`,
  },
  "methodology/": {
    title: "How We Calculate: Lunar Dates, Lucky Days & Charts", h1: "How we calculate",
    desc: "How {name} calculates lunar dates, solar terms, Yellow Path days, lucky hours and auspicious-day scores, and the classical sources behind them.",
    body: `<p>Everything on {name} is calculated, not copied from other calendars. This page explains the rules we use, so you can see exactly where each date and rating comes from.</p>
<h2>1. Lunar dates and solar terms</h2>
<ul>
<li><b>Astronomy first.</b> Each lunar month begins on the day that contains the exact moment of the new moon. The 24 solar terms begin when the Sun reaches each 15&deg; step along the ecliptic. Both are computed from astronomical models, not from printed tables.</li>
<li><b>Leap months.</b> When a lunar year has 13 months, the first month that contains no principal solar term (zhongqi, such as the Winter Solstice or the Spring Equinox) becomes the leap month, the rule of the modern Chinese calendar.</li>
<li><b>Three calendars.</b> The Chinese calendar uses China Standard Time (UTC+8), the Vietnamese calendar UTC+7 and the Korean calendar UTC+9. Because a new moon can fall on different dates in different time zones, the three calendars occasionally start a month one day apart. You can switch between them on every calendar tool.</li>
<li><b>Range.</b> Conversions cover January 1, 1901 to December 31, 2099.</li>
<li><b>"Today".</b> The current date follows the clock on your own device.</li>
</ul>
<h2>2. Day pillars and the zodiac year</h2>
<ul>
<li>Days follow the unbroken 60-day cycle of heavenly stems and earthly branches.</li>
<li>The <b>Chinese zodiac</b> year starts at Chinese New Year, the first day of the first lunar month.</li>
<li><b>BaZi</b> (Four Pillars) starts the year at the solar term Start of Spring, around February 4, and each month at one of the 12 sectional solar terms (jie), such as Major Snow or Minor Cold, as in the classical texts.</li>
</ul>
<h2>3. How auspicious days are rated</h2>
<p>For each activity (wedding, moving house, business opening, groundbreaking, travel, signing contracts and funerals) every day receives points from the traditional almanac factors:</p>
<div class="tscroll"><table class="tbl">
<thead><tr><th>Factor</th><th>Points</th></tr></thead>
<tbody>
<tr><td>Yellow Path day (one of six auspicious spirits)</td><td>+2</td></tr>
<tr><td>Black Path day (one of six inauspicious spirits)</td><td>&minus;2</td></tr>
<tr><td>Day officer that favors the activity</td><td>+2</td></tr>
<tr><td>Day officer that is unfavorable for the activity</td><td>&minus;3</td></tr>
<tr><td>Lucky lunar mansion / unlucky lunar mansion</td><td>+1 / &minus;1</td></tr>
<tr><td>San Niang Sha day (lunar 3, 7, 13, 18, 22, 27)</td><td>&minus;3 for weddings, groundbreaking and travel; &minus;1 otherwise</td></tr>
<tr><td>Moon taboo day (lunar 5, 14, 23)</td><td>&minus;2</td></tr>
<tr><td>Day clashes with your zodiac sign (only when you add a birth profile)</td><td>&minus;3</td></tr>
</tbody></table></div>
<p>The total gives the rating: <b>4 or more</b> is "Very good", <b>2&ndash;3</b> "Good", <b>0&ndash;1</b> "Neutral", <b>&minus;1 to &minus;3</b> "Poor", and <b>&minus;4 or less</b> "Avoid". Every rating on the site lists the reasons behind it, so you can see which factors counted. If you choose "Exclude zodiac clashes from recommendations", clash days are removed from the best-day list and marked in the full calendar.</p>
<h2>4. Lucky hours</h2>
<p>A day has 12 double hours, starting with the Rat hour at 11 pm. Twelve spirits are placed on the hours in the same sequence as the day spirits; the six Yellow Path spirits mark the six lucky hours. The starting point depends on the day's earthly branch, so the pattern repeats every six days. Hours follow your local clock.</p>
<h2>5. Charts and readings</h2>
<ul>
<li><b>Zi Wei Dou Shu</b> and <b>BaZi</b> charts are computed with open-source libraries that implement the classical rules. For <b>BaZi</b>, the year pillar, the month pillar and the luck pillars use the exact moment of birth compared with the solar terms, while the day and hour pillars follow the local clock of the birth place. <b>Zi Wei Dou Shu</b> uses the lunar birth date and the birth hour.</li>
<li><b>Birth times</b> are converted with the full history of each time zone, including daylight saving time and old local mean times, to the minute. A clock time that never existed (when clocks jumped forward) is flagged with the size of the jump: you either correct it or save the time the clocks actually showed. A time that happened twice (when clocks went back) lets you choose which one.</li>
<li><b>Solar-term times</b> are given to the minute. From 1901 to 2099 they agree with a precise astronomical calculation (Astronomy Engine) to within about one minute, so for a birth within a minute or two of a solar term, either side of the boundary is possible.</li>
<li><b>Western birth charts</b> use Astronomy Engine for planet positions, with a choice of whole-sign or equal houses.</li>
<li><b>Numerology</b> uses the Pythagorean system and keeps the master numbers 11, 22 and 33. The Life Path adds every digit of the full birth date.</li>
<li><b>I Ching</b> readings use the three-coin method; <b>tarot</b> readings draw cards at random from the 78-card deck.</li>
</ul>
<h2>6. Classical sources</h2>
<ul>
<li>Xie Ji Bian Fang Shu (欽定協紀辨方書), the Qing imperial treatise on date selection</li>
<li>San Ming Tong Hui (三命通會) and Di Tian Sui (滴天髓) for BaZi</li>
<li>Zi Wei Dou Shu Quan Shu (紫微斗數全書)</li>
<li>The Zhou Yi (周易), translated by James Legge (1882)</li>
<li>Ptolemy, Tetrabiblos; A. E. Waite, The Pictorial Key to the Tarot (1910)</li>
</ul>
<p>All explanations on this site are original summaries in our own words. Calculation libraries are listed in the <a href="{base}THIRD-PARTY-LICENSES.txt">open-source licenses</a>.</p>
<h2>7. Limits</h2>
<p>Almanacs differ slightly between schools and regions, and we follow one consistent set of rules. Calendar and astrology content is offered for cultural interest and reflection. It is not medical, financial, legal or psychological advice. If you spot something that looks wrong, please <a href="{base}contact/">tell us</a>.</p>`,
  },
  "privacy/": {
    title: "Privacy Policy", h1: "Privacy Policy",
    desc: "How {name} handles your data: birth profiles stay in your browser, no account is needed, and what cookies or counters the site may use.",
    body: `<p><b>Your birth data stays on your device.</b> Birth profiles, names and dates you enter are stored only in your browser's local storage. They are never sent to our servers, because all calculations run in your browser.</p>
<h2>No account</h2><p>The site has no sign-up and no login.</p>
<h2>Visitor counter</h2><p>If the visitor bar is shown, the site counts visits anonymously with Google Firebase: each browser tab creates a random ID that is deleted when you leave, and a daily counter is increased once per browser. No name, birth data or IP address is stored.</p>
{ads}
<h2>Your choices</h2><p>You can delete your profiles at any time on the profile page, or clear the site data in your browser settings.</p>
<h2>Contact</h2><p>{contact}</p>`,
  },
  "terms/": {
    title: "Terms of Use", h1: "Terms of Use",
    desc: "Terms of use for {name}: all calendar, astrology and divination content is for cultural interest and reflection only, not professional advice.",
    body: `<p>All content on {name}, including the Chinese calendar, auspicious days, Zi Wei Dou Shu, BaZi, the I Ching, tarot, numerology, palm and face reading, is provided for cultural interest and reflection only.</p>
<p>It is not medical, financial, legal or psychological advice. Do not rely on it for decisions about your health, money, safety or legal matters, and never delay seeking professional help because of anything you read here.</p>
<p>We work hard to keep the calculations accurate but provide the site “as is”, without warranties.</p>
<p>The calculation libraries are open-source software released under the MIT license; see the <a href="{base}THIRD-PARTY-LICENSES.txt">open-source licenses</a>.</p>`,
  },
};
