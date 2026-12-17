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
<p>Browse the calendar year by year in the <a href="{base}calendar/">calendar archive</a>, or see the dates of the <a href="{base}festivals/">traditional festivals</a> and the <a href="{base}solar-terms/">24 solar terms</a>.</p>`,
  },
  {
    key: "convert", path: "lunar-date-converter/",
    title: "Lunar Date Converter: Chinese Lunar to Gregorian & Back",
    desc: "Convert a Gregorian date to the Chinese lunar calendar or a lunar date to Gregorian, with leap months, 1901–2099. Chinese, Vietnamese and Korean calendars.",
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
    article: `<h2 id="ld-how">How days are scored</h2>
<ul><li>Yellow Path day +2, Black Path day −2.</li><li>A day officer that favors the activity +2; one that is unfavorable for it −3.</li><li>Lucky lunar mansion +1, unlucky mansion −1.</li><li>San Niang Sha days (lunar days 3, 7, 13, 18, 22 and 27): −3 for weddings, groundbreaking and travel, −1 for other activities.</li><li>Moon taboo days (lunar days 5, 14 and 23) −2.</li><li>A day that clashes with your zodiac sign −3 (only when you add a birth profile).</li></ul>
<p>A total of +4 or more is rated Very good, +2 or +3 Good, 0 or +1 Neutral, −1 to −3 Poor and below −3 Avoid. Each day in the results lists the rules behind its score.</p>
<p>These are the common rules of the traditional almanac. Classical books such as the <i>Xie Ji Bian Fang Shu</i> add many more and sometimes disagree, so use the results as cultural guidance alongside practical needs.</p>
<p>Prefer a ready-made list? See <a href="{base}lucky-days/">lucky days by month</a>.</p>`,
  },
  {
    key: "zi-wei", path: "zi-wei-dou-shu/",
    title: "Free Zi Wei Dou Shu Chart (Purple Star Astrology) Calculator",
    desc: "Free Zi Wei Dou Shu (Purple Star Astrology) chart with a plain-English reading: life-area scores, a 10-year timeline, monthly outlook and flying stars.",
    h1: "Zi Wei Dou Shu Chart",
    lead: "Create a birth profile (date, time, gender and place) and get your full chart with a plain-English reading. Tap any palace to read its stars, its score and where its flying stars land.",
    article: `<h2>What is Zi Wei Dou Shu?</h2>
<p>Zi Wei Dou Shu, or Purple Star Astrology, is a Chinese system that places more than 100 stars into 12 palaces according to your lunar birth date and birth hour. Each palace stands for an area of life such as career, wealth, marriage or health, and the stars in it describe how that area tends to unfold.</p>
<h2>Why is the birth time needed?</h2>
<p>The birth hour decides where the Life palace and the Body palace fall, so a Zi Wei chart cannot be cast without it. If you don't know your birth time, you can still use BaZi with three pillars, the Chinese zodiac and numerology.</p>
<h2>How are the 10-year periods read?</h2>
<p>Each 10-year period runs through one palace, which acts as your Life palace for those years. The reading looks at the stars in that palace (or in the opposite palace when it has no major star), the Four Transformations set off by the palace's heavenly stem, and the palaces in three-harmony with it. Inside each period, every year has its own palace, the palace of the year's branch, and its own Hua Lu and Hua Ji from the year's stem.</p>
<h2>What do the life-area scores mean?</h2>
<p>Each palace gets a score from −10 to +10, where 0 is a typical palace. It is an open tally of rules from the classic manuals: the brightness of the major stars, the lucky and malefic stars, the Four Transformations and the Xun and Jie voids, read with the palace's "three directions and four corners" (its opposite and trine palaces). Every point is listed on the page, so you can check it. It shows where a chart is well supported and where it asks for care; it is not a forecast.</p>
<h2>What are flying stars (Fei Xing)?</h2>
<p>In the Flying Star school (飛星派) every palace has its own heavenly stem, and that stem sends out its own Four Transformations. Where they land shows how one area of life acts on another: Hua Lu from your Career palace landing in Wealth, for example, is read as work that brings money. A transformation that lands back in its own palace is a self-transformation. Switch the chart lines to "Flying stars" to see the arrows.</p>
<p>Learn the meaning of the <a href="{base}zi-wei-dou-shu/guide/">14 major stars and 12 palaces</a>.</p>`,
  },
  {
    key: "bazi", path: "bazi/",
    title: "Free BaZi Calculator: Four Pillars of Destiny Chart",
    desc: "Free BaZi calculator (Four Pillars of Destiny): your eight characters, Day Master strength, Useful God and favorable elements, Ten Gods, and every 10-year luck pillar.",
    h1: "BaZi (Four Pillars of Destiny)",
    lead: "BaZi describes your birth moment with four pillars (year, month, day and hour), each made of a heavenly stem and an earthly branch: eight characters in all.",
    article: `<h2>What is the Day Master?</h2>
<p>The heavenly stem of the day pillar is called the Day Master and represents you. Every other character is read through its relationship with the Day Master, which gives the Ten Gods: resource, output, wealth, power and companions.</p>
<h2>When does the BaZi year begin?</h2>
<p>The year pillar changes at Start of Spring (around February 4), not on Chinese New Year, and the month pillar changes at each sectional solar term. That is why someone born in late January can belong to the previous BaZi year.</p>
<h2>How are the luck pillars read?</h2>
<p>Each 10-year luck pillar is read through the Ten God of its stem (the theme of the period) and of its branch's main hidden stem (what lies underneath). Its tone comes from your Useful God reading: a period that brings your Useful or Favorable element is supportive, one that brings your Unfavorable or Hostile element is demanding. Clashes, combinations and harms between the luck branch and your birth branches point to where change is likely. Every year inside the period gets the same treatment.</p>
<h2>How does the calculator find my Useful God?</h2>
<p>It first weighs how strong your Day Master is with the three classic tests: the season of your birth month, roots in the four branches and helpers among the other stems. Hidden stems count with their usual shares, and each element is scaled by its state in the season. A weak Day Master then takes its Resource or Companion element as the Useful God (用神); a strong one takes Wealth, Officer or Output, depending on where its strength comes from. The page also names the Favorable, Unfavorable, Hostile and Idle elements, checks the climate of the chart (调候) for summer and winter births, and flags rare "follow" and "dominant" charts. Every step is written out, so you can see why.</p>
<h2>No birth time?</h2>
<p>The calculator still builds the year, month and day pillars and shows what is missing.</p>
<h2>BaZi reference</h2>
<p>Read what your chart means: the <a href="{base}bazi/day-master/">ten Day Masters</a>, the <a href="{base}bazi/ten-gods/">Ten Gods</a> and all <a href="{base}bazi/pillars/">60 Jiazi pillars</a>, with their hidden stems and Na Yin. The month pillars change at the <a href="{base}solar-terms/">solar terms</a>, and the hour pillar follows the <a href="{base}chinese-hours/">12 Chinese hours</a>.</p>`,
  },
  {
    key: "lunar-age", path: "lunar-age-calculator/",
    title: "Lunar Age Calculator: What Is My Chinese Age in {year}?",
    desc: "Free lunar age calculator: your Chinese lunar age and Korean age from your date of birth, when it goes up at Lunar New Year, and your next lunar birthday.",
    h1: "Lunar Age Calculator",
    lead: "Enter your date of birth to see your lunar age, your Western and Korean ages, and the date of your next lunar birthday.",
    article: `<h2>What is lunar age?</h2>
<p>Lunar age (虛歲, xu sui) is the traditional way of counting age in China and Vietnam. A baby is <b>one year old at birth</b>, and everyone adds a year together at <b>Lunar New Year</b>, not on their own birthday. That is why your lunar age is usually one year more than your Western age, and two years more between Lunar New Year and your birthday. For someone born in January or early February, before that year's Lunar New Year, the gap can even reach three years for a few weeks.</p>
<h2>An example</h2>
<p>Someone born on <b>March 10, 1998</b> was born in the lunar year 1998. On <b>December 7, 2026</b> their Western age is 28, and their lunar age is 2026 − 1998 + 1 = <b>29</b>. At Chinese New Year on February 6, 2027 the lunar age becomes 30, while the Western age only turns 29 on March 10.</p>
<h2>Born in January or February?</h2>
<p>The lunar year starts on Chinese New Year, between January 21 and February 20. If you were born before that year's New Year, your lunar birth year is the previous one, and so is your <a href="{base}chinese-zodiac/">zodiac sign</a>. The calculator takes care of this for you.</p>
<h2>Korean age</h2>
<p>The traditional Korean count also starts at one, but everyone adds a year on January 1. Since June 28, 2023, South Korea uses Western age for legal and official purposes, though many people still mention the traditional count in daily life.</p>
<h2>Lunar birthdays</h2>
<p>Many families celebrate birthdays on the lunar date, so the Gregorian date moves every year. If you were born in a leap month, the birthday is usually kept in the regular month of the same number in years without that leap month; if you were born on the 30th, it moves to the 29th in a short month. Convert any lunar date with the <a href="{base}lunar-date-converter/">lunar date converter</a>.</p>
<h2>Where lunar age is used</h2>
<p>Lunar age appears in traditional customs and in the <a href="{base}chinese-gender-calendar/">Chinese gender calendar</a>, which reads the mother's lunar age at conception. BaZi and Zi Wei Dou Shu also count luck periods in lunar years.</p>`,
  },
  {
    key: "gender", path: "chinese-gender-calendar/",
    title: "Chinese Gender Calendar {year}: Baby Gender Predictor Chart",
    desc: "Free Chinese gender predictor for {year}: enter the mother's birth date and the conception or due date to read the traditional baby gender chart, boy or girl.",
    h1: "Chinese Gender Calendar {year}",
    lead: "The traditional Chinese birth chart guesses a boy or a girl from the mother's lunar age and the lunar month of conception. Enter your dates and the chart is read for you.",
    article: `<h2>How the Chinese gender calendar works</h2>
<p>The chart has two inputs, both in the Chinese lunar calendar: the <b>mother's lunar age at conception</b> (rows 18 to 45) and the <b>lunar month of conception</b> (columns 1 to 12). The cell where they meet reads B (boy) or G (girl). Because both numbers are lunar, using your Western age and the Gregorian month often gives the wrong cell; the calculator converts them for you.</p>
<h2>How to use it</h2>
<ol><li>Enter the mother's date of birth.</li><li>Enter the conception date. If you only know the due date, choose “the due date” and the conception date is estimated 38 weeks earlier; from the first day of the last period it is estimated 2 weeks later.</li><li>Read the result and see your cell highlighted in the chart. If conception was close to the start or end of a lunar month, the calculator also shows what the neighboring month would say.</li></ol>
<h2>Where does the chart come from?</h2>
<p>The chart is known in Chinese as the Qing palace chart (清宮表). A popular legend says it was found in a royal tomb near Beijing and kept by the imperial court for centuries. There is no historical evidence for this story, and several slightly different versions of the chart are in circulation. This page uses the common Chinese version.</p>
<h2>Is it accurate?</h2>
<p>No more than a coin toss. A study of 2,840,755 births in Sweden (Villamor and colleagues, <i>Paediatric and Perinatal Epidemiology</i>, 2010) compared the chart's predictions with real outcomes and found agreement no better than chance, roughly 50%. Enjoy it as a tradition and a bit of fun, not as a test.</p>
<h2>Reliable ways to know</h2>
<p>A blood test (NIPT) from around 10 weeks of pregnancy and the mid-pregnancy ultrasound scan, usually at 18 to 22 weeks, can show the baby's sex. Ask your doctor or midwife what is offered where you live.</p>`,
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
<p>Signs in the same trine (for example Rat, Dragon and Monkey) and the six harmony pairs (such as Rat and Ox) are traditionally good matches. Opposite signs, six apart, clash. The Na Yin elements of the two birth years add a second layer: elements that feed each other are favorable and elements that control each other bring friction.</p>
<p>Each pair of signs also has its own page, with a summary score, love and marriage, friendship and work, and the outlook for the coming year: open a sign in the list above.</p>`,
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
    desc: "Free Pythagorean numerology calculator: Life Path, Expression, Soul Urge and Personality numbers, personal year, pinnacles, challenges and birth date grid.",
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
    title: "Palm Reading Online: Read Your Palm Step by Step",
    desc: "Read your own palm in 11 quick steps: hand shape, thumb, heart, head, life and fate lines and mounts. Get a full reading and compare both hands.",
    h1: "Palm Reading",
    lead: "Answer 11 quick questions about your hand and get a full reading: your hand type, how your lines work together and what your two hands say. Based on Cheiro's classic Palmistry for All.",
    article: `<h2>How to read your palm</h2>
<ol><li>Choose your hand. Palm readers read the dominant hand (the one you write with) for the life you are building, and the other hand for what you were born with.</li>
<li>Find your hand type from the shape of the palm and the length of the fingers.</li>
<li>Look at the thumb, then at the four main lines: heart, head, life and fate. Good light and a slightly cupped hand make the lines easier to see.</li>
<li>Finish with the sun and Mercury lines and the mounts, the fleshy pads around the palm.</li></ol>
<p>The tool draws your answers onto a diagram of the hand, so you can check that it matches your palm. Your answers are saved only on this device.</p>
<h2>A note of caution</h2>
<p>Palmistry is folk tradition. A short or broken line says nothing about your health or how long you will live.</p>`,
  },
  {
    key: "face", path: "face-reading/",
    title: "Chinese Face Reading: Face Shape, Features & Age Map",
    desc: "Describe your face shape and features for a Chinese face reading: your five-element face type, the three zones and this year's point on the age map.",
    h1: "Chinese Face Reading",
    lead: "Pick your face shape and features for a personal reading from the classic Shen Xiang Quan Bian, find the point of the face that rules this year on the age map, and explore the twelve palaces. No photos are used.",
    article: `<h2>How Chinese face reading works</h2>
<p>Classical face reading (面相, mian xiang) looks at the face in layers: the overall shape, read through the five elements; the three zones, linked with youth, middle age and later life; the five features (eyebrows, eyes, nose, mouth and ears); and the twelve palaces, which map areas of life such as career and wealth onto parts of the face.</p>
<p>The age map (流年部位) adds time: every year of life, from 1 to 99, has its own point on the face, starting at the ears in childhood and moving down to the chin in later life.</p>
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
<li><b>Leap months.</b> The lunar month that contains the Winter Solstice is always month 11. Count the lunar months from one month 11 up to, but not including, the next month 11. If there are 13, the first of them that contains no principal solar term (zhongqi, such as the Winter Solstice or the Spring Equinox) is the leap month; in a 12-month span, a month without a principal term stays a regular month. This is the rule of the modern Chinese calendar (GB/T 33661-2017). Example: the 8th month of 2033 (from August 25) has no principal term but stays regular, while the month from December 22, 2033 becomes the leap 11th month.</li>
<li><b>Three calendars.</b> The Chinese calendar uses China Standard Time (UTC+8), the Vietnamese calendar UTC+7 and the Korean calendar UTC+9. Because a new moon can fall on different dates in different time zones, the three calendars occasionally start a month one day apart. Date tools such as the calendar and the converter let you switch between the three calendars. Some tools use a specific calendar and explain that choice on the page, for example the Chinese gender calendar.</li>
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
<li><b>Zi Wei Dou Shu</b> and <b>BaZi</b> charts are computed with open-source libraries that implement the classical rules. For <b>BaZi</b>, the year pillar, the month pillar and the luck pillars use the exact moment of birth compared with the solar terms, while the day and hour pillars follow the local clock of the birth place. The first luck pillar starts after the classical "three days to a year": the days from birth to the next solar term (forward) or from the last one (backward) are multiplied by four months, so one day is four months and two hours are ten days, and that many years, months and days are added to the birth date. We check these dates against the open-source lunar-javascript library. <b>Zi Wei Dou Shu</b> uses the lunar birth date and the birth hour.</li>
<li id="zi-wei-conventions"><b>Zi Wei Dou Shu conventions.</b> Zi Wei manuals and apps differ on a few rules, so another site can show a different chart for the same birth. Our charts follow these choices:
<ul>
<li><b>Late Zi hour.</b> A birth from 23:00 to midnight keeps the date you enter: the day does not change at 23:00, and 23:30 and 00:30 on the same date give the same chart. Some apps move 23:00–23:59 to the next day; to follow them, enter the next day's date. Our BaZi chart does turn the day at 23:00, so for these births the two tools can give different days.</li>
<li><b>Leap months.</b> A birth in a leap lunar month is read as the month it repeats, for the whole month. Other schools split the leap month at day 15 (from day 16 it counts as the next month) or count the whole leap month as the next month.</li>
<li><b>Four Transformations.</b> The Geng (庚) row is the main difference between tables. We follow the Quan Shu, as most Chinese and English-language sources do: Sun Hua Lu, Military Song Hua Quan, Moon Hua Ke and Celestial Blessing Hua Ji. Vietnamese manuals (Huyen Vi, Thien Luong) swap the last two, giving Hua Ke to Celestial Blessing and Hua Ji to the Moon; Wang Tingzhi's Zhongzhou school gives Hua Ke to the Celestial Treasury. The other nine stems follow the common table (Wu: Right Assistant Hua Ke; Ren: Left Assistant Hua Ke, where a few modern schools use the Celestial Treasury instead).</li>
<li><b>Fire and Bell stars</b> both count forward from their starting palaces, as in the Quan Shu. The Vietnamese Tan Bian counts the Fire Star forward and the Bell Star backward for a man born in a yang year or a woman born in a yin year, the other way round otherwise.</li>
<li><b>Celestial Leader and Halberd</b> (天魁, 天鉞) follow the Quan Shu verse 甲戊庚牛羊: a Geng year puts them in Chou and Wei. Vietnamese charts treat Geng like Xin and put them in Wu and Yin.</li>
<li><b>Celestial Kitchen</b> (天廚) for a Gui year sits in the Hai palace, as in the Chinese texts (Vietnamese charts put it in Xu).</li>
<li><b>Life and Body Masters.</b> The Life Master comes from the branch of the Life palace and the Body Master from the birth-year branch; some charts take the Life Master from the birth-year branch instead, and the chart page shows both.</li>
<li><b>Yearly readings.</b> Lunar months of a year are placed with the Dou Jun (斗君) rule. In a year with a leap month, the leap month is read in the same palace as the month it repeats (some schools split it at day 15 instead); the chart marks that palace M+L. Yearly readings start in the lunar birth year: a year before it shows as before birth. Ages use the Chinese count.</li>
<li><b>Life-area scores</b> on the chart page are an open tally of traditional rules; the page lists every point and explains the method.</li>
</ul></li>
<li id="bazi-useful-god"><b>BaZi Day Master strength and Useful God.</b> The BaZi page weighs the chart openly: the three visible stems other than the Day Master count 1 each; each branch counts 1 and the month branch 2.5, shared among its hidden stems (one stem 100%; two 70% and 30%; three 60%, 30% and 10%); then each element is scaled by its state in the season of the month branch (旺相休囚死: at its peak ×1.2, rising ×1.1, resting ×1, confined ×0.9, at its lowest ×0.8). The Day Master's support is the share of its own element and its Resource element. Two of the five elements support it, so an even chart scores 40%, the balance point: under 18% is very weak, 18–33% weak, 33–47% balanced, 47–65% strong and over 65% very strong. The Useful God follows the support-and-control method (扶抑): a weak Day Master takes its Companion element when Wealth weighs on it most, and its Resource element when Officer or Output does; a strong one takes Wealth when its strength comes mostly from Resource, otherwise Officer, or Output when the chart holds little Officer. The Favorable God feeds or works with the Useful God; the Unfavorable, Hostile and Idle Gods are the remaining elements, ordered by how much they work against it. For a birth in the Si, Wu or Wei month (summer) or the Hai, Zi or Chou month (winter) with little Water or Fire, the page adds a climate check (调候) and says when the two methods disagree. Charts under 12% with no root, or over 80%, are flagged as possible "follow" or "dominant" patterns, where the usual advice reverses. Practitioners weigh combinations and special patterns differently, so the result is a reasoned starting point, not a final verdict.</li>
<li><b>Birth times</b> are converted with the full history of each time zone, including daylight saving time and old local mean times, to the minute. A clock time that never existed (when clocks jumped forward) is flagged with the size of the jump: you either correct it or save the time the clocks actually showed. A time that happened twice (when clocks went back) lets you choose which one.</li>
<li><b>Solar-term times</b> are given to the minute. From 1901 to 2099 they agree with a precise astronomical calculation (Astronomy Engine) to within about one minute, so for a birth within a minute or two of a solar term, either side of the boundary is possible.</li>
<li><b>Western birth charts</b> use Astronomy Engine for planet positions, with a choice of whole-sign or equal houses.</li>
<li><b>Numerology</b> uses the Pythagorean system and keeps the master numbers 11, 22 and 33. The Life Path adds every digit of the full birth date.</li>
<li><b>I Ching</b> readings use the three-coin method; <b>tarot</b> readings draw cards at random from the 78-card deck.</li>
</ul>
<h2>6. Moon phases, lunar age and the gender chart</h2>
<ul>
<li><b>Moon phases, distances and eclipses</b> on the <a href="{base}moon-calendar/">moon calendar</a> are computed with Astronomy Engine and rounded to the nearest minute (published almanacs may differ by a minute). Full moon names follow the traditional North American almanac names, grouped by US Eastern Time; the Harvest Moon is the full moon closest to the September equinox.</li>
<li><b>Lunar age</b> is the lunar year of the date minus the lunar year of birth, plus one. <b>Korean age</b> is the Gregorian year minus the birth year, plus one.</li>
<li>The <b>Chinese gender calendar</b> uses the common Chinese version of the Qing palace chart, read with the mother's lunar age at conception and the lunar month of conception in the Chinese calendar (a leap month counts as the month it repeats). It is folklore with no predictive value.</li>
<li><b>Zodiac compatibility scores</b> start at 60 and add or subtract points for the traditional relations of the two signs: trine and six harmony (+25 each), same sign (+8), clash (−35), six harm (−20), punishment (−15, or −10 for self-punishment), destruction (−10), and the fixed elements (+8 when one feeds the other, +4 when they match, −8 when one controls the other).</li>
</ul>
<h2>7. Classical sources</h2>
<ul>
<li>Xie Ji Bian Fang Shu (欽定協紀辨方書), the Qing imperial treatise on date selection</li>
<li>San Ming Tong Hui (三命通會) and Di Tian Sui (滴天髓) for BaZi</li>
<li>Zi Wei Dou Shu Quan Shu (紫微斗數全書)</li>
<li>The Zhou Yi (周易), translated by James Legge (1882)</li>
<li>Ptolemy, Tetrabiblos; A. E. Waite, The Pictorial Key to the Tarot (1910)</li>
</ul>
<p>All explanations on this site are original summaries in our own words. Calculation libraries are listed in the <a href="{base}THIRD-PARTY-LICENSES.txt">open-source licenses</a>.</p>
<h2>8. Limits</h2>
<p>Almanacs differ slightly between schools and regions, and we follow one consistent set of rules. Calendar and astrology content is offered for cultural interest and reflection. It is not medical, financial, legal or psychological advice. If you spot something that looks wrong, please <a href="{base}contact/">tell us</a>.</p>`,
  },
  "editorial-policy/": {
    title: "Editorial Policy: How We Write and Check Our Content", h1: "Editorial policy",
    desc: "How {name} writes, checks and corrects its articles and reference pages: calculated data, original text, sources, AI assistance, advertising and corrections.",
    body: `<p>{name} publishes calendars, reference pages and articles about the Chinese lunar calendar and Chinese astrology. This page explains how that content is made, what we promise and what we do not.</p>
<h2>1. Calculated, not copied</h2>
<p>Every date, time, pillar and rating on the site is calculated by the same open-source libraries that run our tools: lunar dates and the 24 solar terms from astronomical models, festival dates from the lunar calendar of each country's time zone, BaZi pillars from the exact moment of each solar term. Tables are generated when the site is built, so a page about the Mid-Autumn Festival and the calendar page for the same day always agree. <a href="{base}methodology/">How we calculate</a> lists the rules in detail.</p>
<h2>2. Original text</h2>
<ul>
<li>Explanations, articles and summaries are written for this site in our own words. We do not copy text from other websites or books; classical works are paraphrased and cited by name.</li>
<li>Where traditions differ between schools or regions, we say so and state which one we follow (for example, the 23rd or 24th of the twelfth month for Little New Year, or the hidden stems of the four Earth branches in BaZi).</li>
<li>We keep folklore and belief clearly separate from fact. Old beliefs, such as some of the pentads of the solar terms, are reported as the calendar records them, not as natural history.</li>
</ul>
<h2>3. How we use software and AI</h2>
<p>Drafts may be prepared with the help of AI writing tools. Nothing is published as written by a tool alone: every date, name and number in a draft is checked against our calculations before it goes online, Chinese characters and names are checked against the sources we cite, and text that cannot be verified is cut.</p>
<h2>4. Sources</h2>
<p>Our main references are the classical texts listed on the <a href="{base}methodology/">methodology page</a>, the documentation of the calculation libraries we use, and official sources for public holidays. Articles link to the tools and reference pages where you can check each figure for yourself.</p>
<h2>5. What this content is, and is not</h2>
<p>Chinese astrology, feng shui and almanac traditions are presented for cultural interest and reflection. They are not predictions, and nothing on the site is medical, financial, legal or psychological advice. We avoid fear-based language: a 'clash' or an 'inauspicious' day is explained as tradition sees it, never as a reason for alarm.</p>
<h2>6. Updates and corrections</h2>
<ul>
<li>Pages with dates are regenerated several times a day, so countdowns and "next date" boxes stay current.</li>
<li>When we correct an article, we change the text and show an "Updated" date at the top of it.</li>
<li>If you find a mistake, please <a href="{base}contact/">write to us</a> with the page address. We check every report against our calculations.</li>
</ul>
<h2>7. Advertising and independence</h2>
<p>The site is free and is supported by advertising. Advertisers have no say in what we write, ads are visually separate from the content, and we do not publish paid articles or sponsored rankings. See the <a href="{base}privacy/">privacy policy</a> for how ads use cookies.</p>`,
  },
  "privacy/": {
    title: "Privacy Policy", h1: "Privacy Policy",
    desc: "How {name} handles your data: birth profiles stay in your browser, no account is needed, and what cookies or counters the site may use.",
    body: `<p><b>Your birth data stays on your device.</b> Birth profiles, names and dates you enter are stored only in your browser's local storage. They are never sent to our servers, because all calculations run in your browser.</p>
<h2>No account</h2><p>The site has no sign-up and no login.</p>
<h2 id="visitor-counter">Visitor counter</h2><p>The small “online · today” button counts visitors anonymously. It appears once a day reaches a minimum number of visitors; counting works the same way before that. Your browser keeps one random ID (letters and numbers, not linked to you) in its local storage and sends it to our counter on Cloudflare about every two minutes while a page is open and visible. The counter stores only that ID, when it was last seen and the day of the visit. “Online” means active in the last 5 minutes; “today” counts each browser once per day, from midnight UTC; the total adds up those daily counts. The IDs are deleted after at most two days; only the daily totals are kept. No name, birth data, IP address or page address is stored, and search-engine bots are not counted. Clearing the site data in your browser removes the ID.</p>
{ads}
{clarity}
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
