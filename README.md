# Lucky Almanac – Lunar Calendar & Astrology

A static English-language website, displayed as **Lucky Almanac**, for the domain **luckyalmanac.com**. (Change the name in `name` in `site.config.json`; the logo, footer, titles, structured data for Google, share cards, manifest and 404 page all follow it.) It covers today's Chinese lunar calendar, auspicious days, the 12 Chinese zodiac signs, Zi Wei Dou Shu, BaZi, the I Ching, tarot, birth charts, numerology, palm reading and face reading. Every calculation runs in the visitor's browser; no server is needed (only the optional visitor counter uses a small Cloudflare function, see "Visitor counter").

## What the website includes

- **Home page "Chinese Calendar Today"**, in this order on phones: lunar and solar date, calendar region and day verdict → **lucky hours right below the lunar date** → things to do and to avoid → details (12 double hours, 7-activity table) → **Latest Articles** (the 4 newest posts) → 4 shortcuts.
- **Blog** at `/blog/` (12 posts per page, newest first). Each post lives at `/blog/<slug>/` and has a button to the related tool. See "Writing posts" below.
- **About 14,500 SEO-ready pages**: a page for every day from 2000 to 2035, monthly and yearly calendars, lucky days by activity (December 2026 onward), zodiac pages by birth year 1940–2030, the 12 zodiac animals, Chinese New Year 2024–2035, 64 hexagrams, 78 tarot cards, Zi Wei stars and palaces, 12 Western zodiac signs, the numerology numbers, 78 zodiac compatibility pages (one per pair of signs, such as `/chinese-zodiac-compatibility/rat-and-dragon/`; the reverse order redirects there) and a full moon calendar for each year 2025–2030.
- **Reference pages** (built by `scripts/reference.mjs`): the 10 BaZi Day Masters (`/bazi/day-master/`), the Ten Gods (`/bazi/ten-gods/`), the 60 Jiazi pillars (`/bazi/pillars/`), the 24 solar terms with dates and times 2024–2035 (`/solar-terms/`), the 12 Chinese hours (`/chinese-hours/`), the Kua number calculator and the 8 Kua numbers (`/kua-number/`), the traditional festivals with a page per festival and per year 2027–2031 (`/festivals/`), and the Chinese horoscope 2027 for each sign (`/chinese-horoscope/2027/`). Day pages link their pillars, solar terms and lucky hours to these pages.
- **Seasonal tools**: the **Lunar age calculator** (`/lunar-age-calculator/`) and the **Chinese gender calendar** (`/chinese-gender-calendar/`). Their titles name the coming year from October on ("Chinese Gender Calendar 2027" from October 2026).
- **Add to calendar**: every lucky day can be added to Google Calendar or downloaded as an .ics file (Apple Calendar, Outlook), and each lucky-days month page offers one .ics file with all its days (`dist/calendar-files/`).
- **"Today" follows the visitor's device clock**; the lunar date follows the calendar set in `calendar` in `site.config.json` (China, UTC+8, by default). Visitors can switch to the Vietnamese or Korean calendar, and every part of the page (top card, details, countdown, the "Today's calendar page" link) changes together. Example, February 6, 2027: the Chinese calendar shows Lunar New Year's Day, the Korean calendar still shows the 30th of the 12th month, and the link opens the right day for the chosen region.
- **Birth profiles have two time-zone modes**: Automatic recalculates whenever the birthplace, date or time changes (including daylight saving time, e.g. Seoul in July 1988 was UTC+10); Manual keeps exactly the number you enter, including UTC+0.
- **Fonts are served by the site itself** (no Google Fonts), so pages load in every country, including China.
- **Light pages**: calendar pages use the `cal.js` bundle (about 70 KB compressed); each heavier tool (Zi Wei, BaZi, birth chart, numerology, I Ching, tarot, palm and face reading) has its own bundle in `assets/p/` (about 55–100 KB compressed) with only the code it needs. The About page and stand-alone use keep the full `app.js`.
- **Dates are always written in US English** ("Jan 15, 2027"), whatever language the visitor's device uses.

## Publishing with GitHub Desktop

1. Extract this package **over** your project folder (`D:\Lunar-Almanac`, the folder linked to GitHub Desktop), replacing existing files.
2. Delete any file that this package no longer contains (GitHub Desktop lists the changes; for example `LICH-DANG-BAI-THANG-12.txt` was replaced by `DECEMBER-2026-POSTING-SCHEDULE.txt`).
3. In GitHub Desktop, type a one-line summary (for example "English-only source") → **Commit to main** → **Push origin**.
4. Cloudflare Pages rebuilds automatically after every push (about 2–3 minutes).

Profiles, the calendar region and the light/dark theme that visitors saved in their browser are kept; all old addresses keep working.

## Connecting Cloudflare Pages

1. Cloudflare → **Workers & Pages** → **Create** → **Pages** tab → **Connect to Git** → choose the repository.
2. Framework preset: **None**. Build command: `node scripts/generate.mjs`. Build output directory: `dist`.
3. **Environment variables** (Production): `SITE_URL` = the real address (before you have a domain, use `https://your-project.pages.dev`), `BASE_PATH` = `/`, `NODE_VERSION` = `22`.
   Note: on Cloudflare's "create application" screen, click the **Continue to Pages** line at the very bottom (not "Connect GitHub" in the middle, which creates a Worker).
4. Click **Save and Deploy**.

The `...pages.dev` address and the preview build of every push are marked `noindex` automatically, so they never compete with the main domain on Google. When you attach your own domain, change `SITE_URL` to that domain and rebuild.

**Daily rebuilds (recommended):** Cloudflare only builds when you push code. For scheduled posts to appear on their own and "this year" links to stay correct, follow the instructions at the top of `.github/workflows/cloudflare-rebuild.yml` (create a Deploy hook in Cloudflare and paste it into the GitHub secret `CF_DEPLOY_HOOK`). It runs six times a day, timed for US readers: 01:07, 02:07, 03:07, 04:07, 05:07 and 06:07 New York time (15:07 to 20:07 Korea time; one hour later in New York during US summer time). GitHub's scheduled runs are often late or skipped, so the later runs are backups: only the first run of the day that gets through rebuilds the site, and the others see that and stop without building. On a normal day that is one Cloudflare build (about 30 a month); at most six a day if runs keep failing, well below the free plan's limit of 500. **Run workflow** always rebuilds. To rebuild right away: GitHub → **Actions** → **Cloudflare rebuild** → **Run workflow**.

Keep the deploy hook URL private: anyone who has it can trigger builds.

## Writing posts (blog)

Each post is a Markdown file in `content/posts/`; cover images go in `content/images/`.

1. Copy `content/posts/_template.md` to a new file, for example `what-is-a-solar-term.md` (files starting with `_` are never published).
2. Fill in the header:
   - `title`: the title, ideally under 60 characters.
   - `slug`: the post address, lowercase with hyphens. **Never change the slug after publishing.**
   - `publishedAt`: date and time **with the time zone**, for example `"2026-12-05T09:00:00+09:00"` (Korea time). Posts on the same day are ordered by this time, newest first.
   - `description`: 1–2 sentences, under 160 characters (shown on Google and when shared). Over 155 characters gives a warning; over 200 stops the build.
   - `image`: the image file name in `content/images/` (1200×630 recommended); `imageAlt`: a description of the image.
   - `tool`: the related tool, one of `today`, `chinese-calendar`, `lunar-date-converter`, `auspicious-days`, `zi-wei-dou-shu`, `bazi`, `chinese-zodiac`, `chinese-zodiac-compatibility`, `chinese-new-year`, `birth-chart`, `numerology`, `i-ching`, `tarot`, `lunar-age-calculator`, `chinese-gender-calendar`, `moon-calendar`, `lucky-days`.
   - `draft`: `true` for a draft (shown nowhere), `false` to publish.
   - `updatedAt` (optional): add this line only when you make a real change to a post that is already published, for example `updatedAt: "2027-01-10T09:00:00+09:00"`. The post then shows "Updated January 10, 2027", and Google is told the new date (see "Sitemap" below). Leave it out for new posts, and don't change it for typo fixes. A date in the future is ignored until that time arrives.
3. Write the body below: `## Subheading`, paragraphs, `- ` lists, links `[text](/lunar-date-converter/)`, images `![description](image-name.jpg)`, tables `| a | b |`.
4. Push with GitHub Desktop.

- **Unpublish a post**: set `draft: true` and push. The post disappears from the home page, `/blog/` and the sitemap.
- **Schedule a post**: set `publishedAt` in the future and `draft: false`. The post appears in the first build after that time (daily rebuilds must be on, see above). Builds run between 01:07 and 06:07 New York time (15:07 to 20:07 Korea time). A post set for 09:00 Korea time (19:00 New York the evening before) appears in the 01:07 New York run, before the US morning; a post set after 20:07 Korea time appears the next day.
- **Draft versus scheduled**: a `draft: true` post never appears, even after its date. A `draft: false` post with a future date is **scheduled**: hidden now, shown automatically when its time comes. The build log counts each kind, for example "Blog: 4 published, 0 draft(s), 29 scheduled".
- **Links to scheduled posts**: a post may link to another post that is still scheduled, such as `[Ben Ming Nian](/blog/ben-ming-nian/)`. Until the target is published, the link text shows as plain text; the first build after the target's `publishedAt` turns it into a real link, so no live page ever links to a missing article. A `/blog/` link to a slug that no post uses is reported as a warning in the build log.
- **Preview the blog as of another date** (on a computer with Node.js): `BLOG_NOW=2027-01-01T00:00:00+09:00 node scripts/generate.mjs` builds as if today were that date.
- **Sitemap**: every build rewrites `sitemap.xml` (an index of three files: `sitemap-pages.xml`, `sitemap-calendar-days.xml`, `sitemap-blog.xml`). A post enters `sitemap-blog.xml` in the first build after its `publishedAt`, the same build that puts it on the home page and `/blog/`. Each post carries a `<lastmod>` date (`updatedAt` if set and already past, otherwise `publishedAt`); `/blog/`, its later pages and the home page carry the date of the newest post they list, and the index carries the newest date of each file. Other pages have no `<lastmod>` on purpose, because a date that changes on every build without a real change teaches Google to ignore it. Submit `sitemap.xml` to Search Console once; Google rereads it on its own.
- **"On this page" box**: a post with four or more `## Subheading` lines automatically gets a box listing its sections under the cover image (open on computers, folded on phones). Each `##` heading gets an address from its text, so a link such as `/blog/lantern-festival-2027/#tangyuan-or-yuanxiao` jumps straight to that section.
- **Tables**: every table row starts with `|`. A row missing its closing `|` still displays correctly, and the build log warns you so you can fix it.
- **If a post has an error** (missing title, empty description, duplicate slug, invalid date, missing image, unknown tool name), the build stops and the Cloudflare build log names the file and the problem; the live website keeps the previous version. Errors in drafts only give a warning.
- Images used only by drafts are not uploaded until the post is published.
- Faster pictures: after adding or replacing a cover image, run `python3 scripts/webp.py` (needs Pillow) to make its small WebP copies in `content/images/webp/`. Phones then download a picture about a fifth the size. A picture without WebP copies still works, as JPEG only.

All December 2026 posts are set to `draft: false`. December 1 has three posts (09:00, 15:00 and 20:30 Korea time); from December 2 to 31 there is one post a day at 09:00. Builds run from 15:07 to 20:07 Korea time (01:07 to 06:07 New York), so a post set for 20:30 Korea time appears with the next day's first build. The full schedule is in `DECEMBER-2026-POSTING-SCHEDULE.txt`. Post file names start with the publishing date (for example `2026-12-24-...md`) so they are easy to find. The file name does not affect the post address; the address comes from `slug`.

## Old addresses from the first (Vietnamese) version

Old addresses (for example `/lich-am/2026/12/01/`, `/la-so-tu-vi/`, `/kinh-dich/que-1-thuan-can/`) redirect to the matching English pages. Every old address has been checked and leads to a page that exists.

- On **Cloudflare Pages**: the `_redirects` file creates permanent (301) redirects, which is what Google recommends when addresses change.
- On **GitHub Pages**: the 404 page sends visitors to the new address (GitHub Pages does not support 301 redirects).

The mapping lives in `scripts/redirects.mjs`. Those old Vietnamese slugs are the only Vietnamese words the site still serves, and only as redirect addresses that visitors never see.

## Preview builds are hidden from Google

A build is marked `noindex` and gets no sitemap when any of these is true:
- `SITE_URL` is a `...github.io` or `...pages.dev` address;
- Cloudflare is building a **branch other than `main`** (a branch preview). The generator reads the `CF_PAGES_BRANCH` variable that Cloudflare provides, so the build stays hidden even when `SITE_URL` is already the real domain. If your production branch is not called `main`, add a `PRODUCTION_BRANCH` variable with its name;
- the variable `PREVIEW=true` is set.

To force indexing (rarely needed), set `PREVIEW=false`.

On Cloudflare Pages every deployment is also reachable at `lunar-almanac.pages.dev` and at a per-deployment address such as `f33190f9.lunar-almanac.pages.dev`. Those are copies of the real site, so the build writes a `_headers` file that sends `X-Robots-Tag: noindex` on every `*.pages.dev` address (the pattern Cloudflare documents for this). The real domain, luckyalmanac.com, is not affected.

## Configuration (`site.config.json`)

The site still builds with default values if this file is missing.

| Key | Meaning |
| --- | --- |
| `name`, `tagline` | Display name and tagline |
| `contact` | Contact email; fill it in before applying for AdSense |
| `googleSiteVerification` | Google Search Console verification code |
| `adsenseClient` | AdSense ID such as `ca-pub-1234567890123456`. When set, the site adds the ad code, creates `ads.txt` and adds an advertising section to the Privacy page |
| `calendar` | Default calendar: `CN` (China), `VN` (Vietnam) or `KR` (Korea) |
| `calendarFrom`, `calendarTo` | Range of years with a page for every day |
| `indexDaysFrom`, `indexDaysTo` | Only these years are offered to Google; other years can still be viewed but are marked `noindex` (to avoid thin content) |
| `ageFrom`, `ageTo` | Range of birth years with zodiac pages |
| `luckyDaysFrom`, `luckyDaysTo` | Range of months with lucky-day pages by activity |
| `newYearFrom`, `newYearTo` | Range of years with their own Chinese New Year page |
| `preview` | `true` to always hide from Google, `false` to always show |
| `visitorCounter` | `true` shows the "online · today" button (needs the D1 database, see "Visitor counter"); `false` removes it |
| `moonFrom`, `moonTo` | Range of years with a full moon calendar page |

## Visitor counter ("online · today")

A small button in the bottom-left corner shows how many people are on the site now and how many visited today; tapping it opens a short explanation with the total. If the counter cannot be reached for about 6 minutes, the button hides itself rather than show old numbers. It only appears once the counter answers, so it never shifts the page.

How it works: `functions/api/visit.js` is a Cloudflare Pages Function. Each browser keeps one random ID in its local storage and sends it every 2 minutes while a page is open. The function stores the ID, the time it was last seen and the day, in a free Cloudflare **D1** database. "Online" means seen in the last 5 minutes; "today" counts each browser once per UTC day (9:00 Korea time is the daily reset); the total adds up those daily counts. Visitor IDs are deleted after at most two days (only the daily totals are kept). No IP address, name or birth data is stored, and search-engine bots are not counted. A visit is recorded in one database transaction, so a failed write is simply retried at the next ping and never counted twice; several open tabs share one request per minute.

**One-time setup (about 3 minutes):**
1. Cloudflare → **Storage & databases** → **D1 SQL database** → **Create database**. Name: `luckyalmanac-stats` (any name works) → **Create**. You do not need to create tables; the function does it on the first visit.
2. Cloudflare → **Workers & Pages** → the `lunar-almanac` project → **Settings** → **Bindings** → **Add** → **D1 database**. Variable name: `DB` (exactly, in capitals). Database: `luckyalmanac-stats`. **Save**.
3. Rebuild: **Deployments** → the latest deployment → **⋯** → **Retry deployment** (or push anything).
4. Check: open `https://luckyalmanac.com/api/visit`. You should see something like `{"online":0,"today":0,"total":0}`. If it says the database is missing, check that the variable name is `DB`.

Free-plan limits: 100,000 function requests and 100,000 database writes a day, which covers several thousand visitors a day. If a limit is ever reached, the button simply hides until the next day; the website itself is never affected. To remove the button, set `"visitorCounter": false` in `site.config.json`.

(The site's first version used Firebase for this. The files `firebase-rules.json` and `assets/stats.js` are no longer used and can be deleted.)

## Checks after every build

At the end of every build, `scripts/generate.mjs` checks the result. It **stops the build** (so Cloudflare keeps the previous version online and shows the deployment as failed) when a tool page is missing, a redirect points to a page that does not exist, a calendar (.ics) file does not match the days on its page, a preview build is not hidden from search engines, or the real site is marked noindex. A link in a published post that leads nowhere is printed as a warning in the build log.

**Which version is online?** Open `https://luckyalmanac.com/build.txt`: it shows the build time, the GitHub commit and the branch. Compare the commit with the newest one in GitHub Desktop (History tab).

## Connecting the domain luckyalmanac.com

The source already sets `siteUrl: "https://luckyalmanac.com"` and the email `contact@luckyalmanac.com` in `site.config.json`. After buying the domain in Cloudflare, follow these steps in order:

1. **Attach the domain to the site:** Cloudflare → **Workers & Pages** → **lunar-almanac** → **Custom domains** → **Set up a custom domain** → type `luckyalmanac.com` → **Activate domain**. Repeat for `www.luckyalmanac.com`.
2. **Change the main address:** same project → **Settings** → **Variables and Secrets** (Production) → change `SITE_URL` to `https://luckyalmanac.com` → **Save**. Then **Deployments** → latest deployment → **Retry deployment**.
   - **This step is required.** If `SITE_URL` stays a `.pages.dev` address, every page keeps `noindex` and Google will not index the site, even with the domain attached.
3. **Check:** open `https://luckyalmanac.com/robots.txt`; it must contain `Sitemap: https://luckyalmanac.com/sitemap.xml`. Opening `https://luckyalmanac.com/sitemap.xml` must show a list.
4. **Contact email:** Cloudflare → the `luckyalmanac.com` domain → **Email** → **Email Routing** → turn it on → create the address `contact` forwarding to your Gmail → confirm the email Cloudflare sends to your Gmail. Until this is done, mail sent to `contact@luckyalmanac.com` will not arrive.
5. **Google Search Console:** search.google.com/search-console → **Add property** → **Domain** → type `luckyalmanac.com`. Google gives you a TXT record; because the domain is on Cloudflare there is usually an automatic verification button. Then go to **Sitemaps** and submit `sitemap.xml`.
6. **Bing Webmaster Tools** (for Bing, Yahoo and DuckDuckGo): bing.com/webmasters → **Import from Google Search Console**.
7. **AdSense** (once the site has run steadily for a few weeks): fill in `adsenseClient` in `site.config.json`, then turn on the cookie consent message (Privacy & messaging) in your AdSense account for visitors in Europe and the UK.

To change the display name or domain later, edit `name` and `siteUrl` in `site.config.json` (and the `SITE_URL` variable on Cloudflare). The logo, footer, titles, structured data, share cards, manifest and 404 page all follow. Post cover images and `assets/og.png` contain the site name as text, so they must be redrawn.

## Trust pages

- **About** (`/about/`): who runs the site, what it offers, how it works, contact.
- **How we calculate** (`/methodology/`): how the lunar date, solar terms, lucky hours and the day score are worked out. The scoring table matches the code in `src/core.js` (function `scoreDay`); if you change the scoring, update this page in `scripts/content.mjs` too.
- **Contact** (`/contact/`): uses the email in `contact` in `site.config.json`.
- **Editorial policy** (`/editorial-policy/`): how articles and reference pages are written, checked and corrected (text in `scripts/content.mjs`).
- Every post ends with a link to "How we calculate". Tool pages and the Chinese New Year and Chinese Zodiac pages show up to 3 related posts (by the post's `tool` field).

## Chart and birth-time accuracy

- **BaZi:** the underlying library reads birth times as UTC+7. The module `src/bazi-tz.js` rebuilds the chart with the library's own steps but takes the year pillar, month pillar and luck pillars from the **real moment of birth** compared with the solar terms, and the day and hour pillars from the **birthplace's clock**. For births in UTC+7 the result matches the library exactly (checked against thousands of charts).
- **Birth time and daylight saving time:** time zones are calculated to the minute (including historical local mean time). A time that never existed (the clock jumped forward) gives a warning; a time that happened twice (the clock went back) lets the visitor choose the first or second occurrence.
- **Life Path number:** add every digit of the birth date, keeping 11, 22 and 33 in the final result. The Life Path article uses the same method.
- **Regional festival names:** the Vietnamese calendar shows "Tet"; the Korean calendar shows "Seollal" and "Chuseok".

## Speed and layout stability

- The home page's "today" card is pre-rendered when the page is built (Chinese calendar), then the script updates it for the visitor's date and calendar region, so nothing jumps.
- The live clock gives every digit a fixed-width box, because the heading font has proportional digits; without this, the clock and the text beside it would shift every second.
- Every tool box reserves its space with a minimum height in `src/extra-en.css` (the `.tc-app[data-app=...]` rules). If you later change a tool so that it becomes much shorter, lower the matching number and run `node scripts/build.mjs`.

## Moving to another host

This source package is enough to rebuild the whole website anywhere. No database, no always-on server and no `npm install` are needed: only Node.js 20 or newer.

**The latest backup is always on GitHub.** Open the repository on GitHub → green **Code** button → **Download ZIP**. That copy includes every post you add later.

**Option A: hosts that build from GitHub** (Cloudflare Pages, Netlify, Vercel, Render Static Site...)
Connect the GitHub repository and fill in the same settings as Cloudflare:
- Build command: `node scripts/generate.mjs`
- Output / publish directory: `dist`
- Environment variables: `SITE_URL` = the site's address on that host, `BASE_PATH` = `/`, `NODE_VERSION` = `22`

**Option B: hosts that only accept uploaded files** (cPanel hosting, FTP, Firebase Hosting...)
1. Install Node.js (the LTS version) from nodejs.org on your computer.
2. Open the project folder, click File Explorer's address bar, type `cmd` and press Enter.
3. Run these commands (with your own domain):
   ```
   set SITE_URL=https://your-domain.com
   set BASE_PATH=/
   node scripts/generate.mjs
   ```
4. Upload **everything inside the `dist` folder** to the host's root folder (usually `public_html`).

Notes for Option B:
- The 301 redirects from old addresses are in the `_redirects` file, which only Cloudflare and Netlify read. On other hosts, the 404 page still sends visitors to the new page.
- The visitor counter needs Cloudflare Pages Functions; on other hosts the button stays hidden. Set `"visitorCounter": false` to remove it.
- To publish a new post, run the commands in step 3 again and upload `dist` again.
- There are about 14,600 files; uploading by FTP is slow, so zip `dist`, upload the zip and extract it with the host's File Manager.

**If the site lives in a subfolder** (for example `your-domain.com/calendar/`): set `BASE_PATH=/calendar/` and `SITE_URL=https://your-domain.com/calendar`.

## Editing content

- Name and tagline: `name` and `tagline` in `site.config.json`.
- Text on the tool pages and on the Privacy and Terms pages: `scripts/content.mjs`.
- Posts: `content/posts/` (see "Writing posts").
- The 78 zodiac compatibility pages: the hand-written text for each pair (summary, love, work, a typical situation, tips and one question) is in `scripts/compat-notes/`, one entry per pair such as `"rat-and-ox"`. The relations and scores come from `scripts/compat.mjs`. Every pair must have an entry, or the build stops with a message naming the missing pair. Keep each `gist` under 150 characters: it is also the page's description in Google.
- Reference pages: the text (Day Masters, Ten Gods, Na Yin, solar-term customs and pentads, hours, Kua numbers, festivals, horoscope 2027) is in `scripts/reference-text.mjs`; dates and tables are calculated in `scripts/reference.mjs`. A festival year that already has an article (for example `dragon-boat-festival-2027`) gets no separate year page: the festival page links to the article instead (`FEST_POSTS` in `scripts/reference.mjs`).
- Readings (Zi Wei stars, 64 hexagrams, tarot, zodiac animals...): the files in `src/data/`. After editing anything in `src/`, run `node scripts/build.mjs` (requires `npm install`) to rebuild `assets/app.js`, `assets/cal.js` and `scripts/lib.mjs`.

## A note on language

All of the site's own code, comments, data and visible text are in English. Two things come from outside and keep their original names:

- **The calculation libraries** (`@nhatnguyet/am-lich`, `bat-tu`, `tu-vi`, `iching`, `than-so-hoc`) were written in Vietnamese and name some internal functions and data fields in Vietnamese. Their public functions and results are in English. Where this site has to call an internal function, it does so through English aliases in one place (the top of `src/bazi-tz.js`).
- **Chinese terms** appear with their characters and pinyin (for example 冬至, Dōngzhì), as is standard in English writing about Chinese culture.

## Licenses

The calculation libraries use the MIT license; the fonts use the SIL Open Font License. The heading font is Lora, renamed internally to "Almanac Serif" (visitors never see this name). The full texts are in `THIRD-PARTY-LICENSES.md`, which is published as `THIRD-PARTY-LICENSES.txt` and linked as "Open-source licenses" in the footer. The I Ching pages credit the CC BY 4.0 dataset as its license requires. Do not remove these parts.
