# Map Memory

A web app for learning maps: the 50 US states, Canada's 10 provinces and 3 territories, Mexico's 31 states and Mexico City, and India's 28 states and 8 union territories.

## Maps

Pick the map at the top, next to the title. Every mode works on all four, and each map keeps its own progress, best scores, history and daily challenge.

- **US States:** the 50 states, in four regions (Northeast, Midwest, South, West), with Alaska and Hawaii moved beside the West when it's zoomed in.
- **Canada:** the 10 provinces and 3 territories, in four regions (Atlantic, Central, Western, Northern), drawn with Statistics Canada's projection. Prince Edward Island, too small to click on the full map, has a box beside it.

- **Mexico:** the 31 states and Mexico City, in five regions (Northwest, Northeast, West, Center, South and Southeast), drawn with INEGI's projection. The quizzes call all 32 "federal entities", Mexico's official term (*entidades federativas*), since Mexico City is not a state. It has no separate capital, so the Capitals quiz leaves it out. Names follow English Wikipedia (Michoacán, Nuevo León, State of Mexico), and typed answers work without the accents. Mexico City, Tlaxcala and Morelos, too small to click on the full map, have boxes beside it. Mexico has no official regions; these five follow common usage.
- **India:** the 28 states and 8 union territories, in its six zonal regions (Northern, Central, Eastern, Western, Southern, Northeastern; the Andaman and Nicobar Islands and Lakshadweep, in none, are with the Southern one, whose council they're invited to), drawn with India's Lambert conformal conic projection. The borders are India's official ones, as on the Survey of India's maps: Jammu and Kashmir and Ladakh include the areas administered by Pakistan and China that India claims. Punjab and Haryana share a capital, Chandigarh: in the Capitals quiz either one counts (even once it's been answered), and the options never show it twice. Chandigarh itself (a city, with no separate capital) is left out of the Capitals quiz. Six places too small to click on the full map (Chandigarh, Delhi, Goa, Puducherry, Lakshadweep, and Dadra and Nagar Haveli and Daman and Diu) have boxes beside it.

The modes below describe the US map; on Canada, read "province or territory" for "state"; on Mexico, "federal entity"; and on India, "state or union territory".

## Modes

- **Explore**: hover a state for its name and capital; click it (or pick it from the A–Z / by-region list) to zoom in and see its capital, facts, a few "Did you know?" fun facts with links to their sources, and four photos: state flag, flower, bird and a famous landmark. Capitals are marked with ★, with names shown for the selected state and once zoomed in. "Color by how well I know them" shades each state by your quiz results.
- **Daily**: the same 10 states for everyone each day, in the same order: find each on the map (every state is clickable). Your first finished run of the day counts, and each answer is saved as you go: reloading continues the attempt (with its misses and time so far) instead of starting over. An attempt is played in one tab at a time; continuing it in another tab takes it over. You get a 🟩🟨🟧🟥 result to copy and share, and a streak for playing on consecutive days. Replays are practice and don't change the day's result. A new challenge starts at your local midnight.
- **Find it**: you're given a name; click the state.
- **Name it**: a state is highlighted; type its name or pick from four options. The wrong options are bordering states where possible, so they're easy to mix up.
- **Shapes**: a state's outline on its own, with no map around it; type its name or pick from four.
- **Neighbors**: name every state that borders the one asked about, by typing them or picking them from a list that mixes in nearby states that don't border it. The map shows only the state asked about, and each neighbor appears as you name it, so the map never gives the answers away. A wrong state costs a try; after three, the ones left are shown. States that only meet at a corner (Arizona and Colorado, at Four Corners) or across water (Michigan and Illinois) don't count, and Alaska and Hawaii, which border no state, aren't asked.
- **Drag & drop**: drag every name onto its state, or tap a name, then tap the state.
- **Capitals**: a state is highlighted and named; type its capital or pick from four, where the wrong ones are capitals of bordering states where possible. Or switch to **On the map**: you're given a capital and click its state. Only shown for maps that have capital data.
- **History**: every finished quiz run, newest first, filterable by quiz and region. Expand a run to see which states you got on the 1st, 2nd or 3rd try or didn't get.
- **Region badges**: ace a quiz in a region (every state on the first try — for Capitals, every state that has a capital, and for Neighbors, every state that has a neighbor — in a full run of that region or of the whole map) and the region earns a 🏅 badge for that quiz. Badges show on the region headings in Explore's list (switch it to **By region**).

### How quizzes work

- **Starting and timing:** press **Start quiz** to begin (in Daily, **Start today's challenge**, or **Continue** for one already under way). The timer pauses on **Pause**, when you leave the browser window (press **Resume quiz** to continue), and while you're on another tab. Switching tabs keeps your progress.
- **Regions:** Find it, Name it, Shapes, Neighbors, Drag & drop and Capitals can be limited to one region, and the map zooms to fit it. (Daily always uses the day's states, from the whole map.) Explore, Find it, Daily and Capitals' **On the map** style can also be zoomed (scroll, pinch, drag to pan, or the +/− buttons).
- **Answering:** you get 3 tries per state (in Neighbors, per state asked about), and results are colored by try (1st, 2nd, 3rd, didn't get). Typed answers forgive one-letter typos and "St." for "Saint".
- **Summary:** the end-of-quiz summary shows counts and percentages per try, and offers to practice the states you didn't get on the first try. Practice runs are marked in History and never count as best scores.
- **Sounds:** right and wrong answers play a sound. Mute with 🔊 in the header.
- **Keyboard:** Tab to a state and press Enter to pick it. In Drag & drop, press Enter on a name, then Enter on its state.

### Install and play offline

- **Install:** the app can be installed like an app. In Chrome or Edge, use the install button in the address bar. On an iPhone or iPad, open it in Safari and choose **Share → Add to Home Screen**; on Android, **Install app** in Chrome's menu. It then opens in its own window with its own icon.
- **Offline:** after the first visit, the whole app (every map, quiz, Daily and History) works without a connection. Photos come from Wikimedia, so they show only when online; without a connection Explore just leaves them out.
- **New versions:** when a new version has been published, the app says so, with **Reload** and **Later**. It never reloads by itself, since that would end a quiz in progress. If you choose Later, the new version takes over the next time the app is opened. An open app checks for a new version every hour.
- This needs the site to be served over HTTPS (or from localhost, as with `npm run preview`).

### Settings and saved data

- **Theme:** choose **Light**, **Dark** or **Auto** (follows your system) in the header. The browser's bar (or the installed app's title bar) matches it.
- **Saved in the browser**, so it stays on that device and browser:
  - in IndexedDB: per-state results (kept separately for the map quizzes, including Daily and Shapes; the Capitals quiz; and the Neighbors quiz), best scores, quiz history, daily challenge results (for the streak) and daily challenges in progress (so a reload continues them). Every change is a single transaction, so several open tabs can't overwrite each other's progress, and each tab updates as soon as another saves. Progress saved by older versions (in localStorage) is moved over the first time a map opens.
  - in localStorage: your theme and mute choice
  - If the browser won't allow IndexedDB (or another tab is holding it up), the app says so. If saving works again before anything changes, it carries on as normal; once you've answered something in the meantime, that tab keeps its progress in memory only until it's closed or reloaded (switching back would overwrite what you did), and the notice says so.
  - If saving fails (e.g. storage is full), or a tab can't reload what's saved, the app says so until it works again.
  - Resetting progress also stops quizzes already under way, in every open tab: they start fresh (the other tabs say why), and nothing from before the reset is saved after it.
- **Explore coloring** counts the Capitals quiz only while its Capitals checkbox is on, and never the Neighbors quiz, which tests the states around each one (each state's card shows its Neighbors record instead). Its note says which quizzes are included.
- **Reset progress** (in Explore) clears results, best scores, history, daily challenge results and daily challenges in progress, all at once.

## Run

Needs Node 26, the version in `.nvmrc` (with [nvm](https://github.com/nvm-sh/nvm), `nvm use` picks it). The tests on GitHub use the same file.

```sh
npm install
npm run dev      # local dev server
npm run build    # type-check and build to dist/
npm run lint     # oxlint
npm run preview  # serve the built app
```

## Test

```sh
npm test            # unit tests (Vitest), about a second
npm run test:smoke  # smoke tests (Playwright) in Chrome, Firefox and WebKit, about two minutes
npm run test:all    # both
npm run test:watch  # unit tests, rerun on every change
npm run test:size        # builds, then checks the download size against its budgets
npm run test:lighthouse  # builds, then checks the Lighthouse scores
npm run test:visual      # screenshot tests (see below: on a computer, only for comparing your own changes)
```

The smoke tests need Playwright's Firefox and WebKit, installed once after `npm install` (and again after Playwright is updated): `npx playwright install firefox webkit`. To run just one browser, add `-- --project=chrome` (or `firefox`, or `webkit`).

- **Unit tests** (`src/**/*.test.ts`) check the app's logic directly:
  - the daily challenge's picks, streaks and dates
  - typed-answer matching
  - the options in Name it and Capitals (never the same answer twice, as with Punjab's and Haryana's shared capital)
  - the Neighbors quiz's rules (typed neighbors, and the names offered to choose from)
  - each map's borders, against known facts and each state's Wikipedia article (Missouri's eight neighbors, Four Corners in the US and Canada, borders across water, Mexico City's two neighbors, India's 2014 Andhra Pradesh–Telangana line and Puducherry's enclaves)
  - each map's data: a shape for every place, every capital inside its place, a credit and license for every photo, and a source for every fun fact
  - answer sounds staying silent, without errors, when the browser won't start audio
  - saved progress, run against an in-memory IndexedDB: saving and reloading, best scores, the daily challenge's rules (first result wins, takeovers), reset, moving old localStorage progress, and working without IndexedDB
- **Smoke tests** (`e2e/`) play through the main flows in the built app: every tab, Explore's details, each quiz (including a perfect Neighbors run, and checks that its map shows only the states named), switching to Canada and back, Mexico (a perfect Find it run, the click boxes, and "the State of Mexico" in a sentence), India (every Find it question, the click boxes, its map credit, and a shared capital in Capitals' On the map), the daily challenge (reload, finish, share or copy by hand, reset), and two open tabs (taking over a daily challenge, progress showing in the other tab).
  - **Accessibility:** every tab, each quiz in each answer style, and the result screens are scanned with [axe](https://github.com/dequelabs/axe-core) against WCAG 2.1 A and AA, in both themes. Any problem (low contrast, a missing label, and so on) fails the test and names the element.
  - **Install and offline:** the manifest and icons, playing offline after a first visit, and a new version (the notice, Later, and Reload switching to it).
  - **Browsers:** Chrome (the one installed on your machine), Firefox and WebKit (Safari's engine). WebKit is close to Safari but not the same, so it's still worth a check on a real iPhone now and then.
  - They build the app first and serve it on port 4790.
  - Photos (from Wikimedia) are blocked during the tests. Any other console error fails a test, including a resource that fails to load.
- **Size budgets** (`scripts/check-size.mjs`): the main script must stay under 125 KB and everything downloaded on a first visit (every map, since the offline copy saves them all) under 310 KB, gzipped (about 103 KB and 258 KB now). A change that makes the app much bigger fails, so it's noticed; if the growth is intended (a new map, say), raise the budget in that file.
- **Lighthouse** (`lighthouserc.json`): Google's [Lighthouse](https://developer.chrome.com/docs/lighthouse) loads the built app as a mid-range phone on a slow connection, five times, and the middle result must score at least 90 for Performance and 100 for Accessibility, Best Practices and SEO (now 98, 100, 100, 100). Reports are saved in `.lighthouseci/`, never sent to Lighthouse's public report server; when the check fails on GitHub, they're attached to the run (open one in a browser to see what was slow). Five runs, not one, because GitHub's shared machines sometimes run slowly: one build scored 79, 81 and 97 there, and 98 every time on a computer.
- **Screenshot tests** (`e2e/visual.spec.ts`): 26 screens (every tab and quiz in the light theme, and Canada, Mexico and India each with and without a place selected; seven in the dark theme; two at phone size) are compared with saved screenshots in `e2e/screenshots/`, so any change to how the app looks fails until it's checked. The date, the time and the order of questions are fixed, so the screens are the same on every run. They use Liberation Sans (shaped like Arial) instead of the system font, which in Playwright's Docker image has no bold.
  - **Where they run:** the saved screenshots only match on the system they were taken on (fonts and drawing differ), so they're taken and compared on GitHub, in [Playwright's Docker image](https://playwright.dev/docs/docker). On a computer, `npm run test:visual` saves its own set the first time (git ignores them) and compares later runs with those, handy for checking a change locally. It needs Playwright's Chromium: `npx playwright install chromium`.
  - **When a change to the look is intended:** the `visual` check fails on the pull request; its run has the new screenshots and how they differ attached. Run **Actions → Update screenshots → Run workflow** on the pull request's branch: it retakes the screenshots, commits them to the branch (check them in the pull request's **Files** tab), and runs the tests again.
  - **By hand instead:** a failed `visual` run's attachment (**screenshot-results**) includes, in `e2e/screenshots/`, a screenshot for every screen that didn't have one yet; copying those into the repo and committing them saves them. (Needed when the Update screenshots workflow isn't on `main` yet, since GitHub only offers **Run workflow** for workflows on `main`.)
- **On GitHub:** `.github/workflows/test.yml` runs on every push to `main` and every pull request, in two checks: `test` (lint, the unit tests, the size budgets, Lighthouse, and the smoke tests in all three browsers) and `visual` (the screenshot tests). Results show on the repo's **Actions** tab, and if a smoke test fails, its screenshots and trace are attached to that run.

## Dependency updates

`.github/dependabot.yml` has Dependabot check once a month for new versions of the npm packages and of the actions the workflow uses, and open pull requests for them, which the tests then run on:

- For both the npm packages and the actions, minor and patch updates come together in one pull request, and each major version comes in its own, since those are the ones most likely to need changes.
- Only versions released at least a week earlier are proposed, so a broken or hijacked release is usually pulled before it reaches here.
- Nothing changes until a pull request is merged. Merge one when its tests pass; if they fail, the update needs changes here first.
- **Playwright updates** need one change by hand: the Docker image the screenshot tests run in is named with Playwright's version (`mcr.microsoft.com/playwright:v1.65.1-noble`, in `test.yml` and `update-screenshots.yml`), and Dependabot doesn't update it. The `visual` check fails with a message saying so; change the version in both files to match. A new Playwright can draw slightly differently, so the screenshots may need updating too (see above).

Security fixes are separate: with **Dependabot alerts** and **Dependabot security updates** on (in the repo's **Settings → Advanced Security**), known vulnerabilities get their own pull requests straight away.

## Adding another map (e.g. world countries)

`src/datasets/canada/` is the simplest example to copy: a map drawn with a projection at load time, with its own shapes file.

Each map is a self-contained dataset under `src/datasets/<id>/`, registered in `src/datasets/registry.ts`. A map picker appears once there's more than one. Shapes, places and photos load only when that map is opened.

- **`places.json`** lists the places:
  - `id` must match the feature id in the map file.
  - `name`, `code` and `group` (region or continent) are required.
  - `nameInSentence` is optional, for names that read differently inside a sentence: e.g. `"the Northwest Territories"`, so quizzes say "Click on the Northwest Territories". Typed answers are accepted with or without a leading "the".
  - `capital` and `capitalLocation` (`[longitude, latitude]`) are optional.
  - `facts` is an optional object of extras shown in Explore, label to value, in order: e.g. `{ "Nickname": "Lone Star State", "Statehood": "1845" }`.
  - `funFacts` is an optional list of `{ text, source }` trivia for Explore's "Did you know?" section, where `source` is the page the fact was checked against.

  The Capitals quiz, the capital stars and the other capital controls appear only when places have a `capital`. Places without one are left out of the Capitals quiz.
- **`index.ts`** holds a `DatasetConfig`:
  - titles, groups, and the TopoJSON to load
  - `projection`, or for a pre-projected map like `us-atlas`'s Albers files, `pointProjection` (used to place capitals)
  - `viewBox`
  - `labelOverrides`, for label positions the geometric center gets wrong
  - `callouts`, for clickable boxes beside places too small to click: one column, or several (India has three, near where its small places are)
  - `insets`, for places drawn away from their region, like Alaska and Hawaii, which move next to it when the region is zoomed
  - `extraBorders`, for borders the shapes shrink to a single point at the map's level of detail, which would otherwise count as corners (each confirmed by a source)
  - `credit`, for map data whose license asks for a credit (shown under the map in Explore)
- **`images.json`** (optional, via `loadImages`): photos per place id. Each entry has a caption, image links, the credit and license, and source links. Graphics such as flags and emblems set `plain` to be shown whole on a gray tile; dark line art also sets `light` to keep a light tile in the dark theme, where the gray would hide it. If it fails to load, the map still works without photos.

## Data sources

### US States

- **Shapes** come from [us-atlas](https://github.com/topojson/us-atlas) (US Census Bureau boundaries).
- **State facts** (capital, largest city, statehood, nickname) were checked against Wikipedia's US state lists.
- **State flowers and birds** were checked against Wikipedia and [50states.com](https://www.50states.com/).
- **Fun facts** (three per state) were each checked against the Wikipedia article they link to.
- **Capital locations** come from Wikidata, and each was confirmed to fall inside its state.

### Canada

- **Shapes** come from [Natural Earth](https://www.naturalearthdata.com/)'s 1:10m provinces (public domain). Canada's largest lakes (the Great Lakes, Great Bear, Great Slave and Winnipeg) are cut out using Natural Earth's lakes, islands under 100 km² are left out, and the result is simplified with [mapshaper](https://github.com/mbloch/mapshaper) to 8% of its points (about 28 KB gzipped).
- **Facts** (capital, largest city, year joined Confederation) were checked against each province's and territory's Wikipedia article.
- **Flowers and birds** were checked against Wikipedia's [list of provincial and territorial symbols](https://en.wikipedia.org/wiki/List_of_Canadian_provincial_and_territorial_symbols). New Brunswick's purple violet is *Viola cucullata*, as its own articles say (the list links a different species).
- **Fun facts** (three per place) were each checked against the Wikipedia article they link to.
- **Capital locations** come from Wikidata. Each falls inside its province or territory, except that Halifax and Victoria, on the coast, are within a few kilometers of it at this map's level of detail.

### Mexico

- **Shapes** come from Natural Earth's 1:10m states (public domain), with Lake Chapala cut out, islands under 50 km² and two remote island groups (the Revillagigedo Islands, 700 km out in the Pacific, and Guadalupe Island) left out, simplified to 10% of their points (about 9 KB gzipped). At this level of detail two short borders, Zacatecas–Nuevo León and Zacatecas–Guanajuato, shrink to a single point; both states' Wikipedia articles confirm each, so the map lists them as borders (`extraBorders`).
- **Facts** (capital, statehood, 2020 census population, area) were checked against each state's Wikipedia article. Largest cities are left out: Mexican sources often mix up cities and municipalities.
- **Fun facts** (three per state) were each checked against the Wikipedia article they link to.
- **Capital locations** come from Wikidata, and each falls inside its state.

### India

- **Shapes** come from [DataMeet India](https://projects.datameet.org/maps/states/)'s state boundaries (via [geoBoundaries](https://www.geoboundaries.org/)), licensed [CC BY 2.5 India](https://creativecommons.org/licenses/by/2.5/in/), so the app credits them under the map. They follow India's official boundaries and the 2014 line between Andhra Pradesh and Telangana (Natural Earth's still draws the line from before 2014, with Telangana reaching Odisha). Islands under 1 km² are left out, and each piece of a place is simplified separately, so small ones (Puducherry's enclaves, Lakshadweep's islands) aren't lost (about 20 KB gzipped).
- **Facts** (capital, statehood, 2011 census population, area) come from Wikipedia's [States and union territories of India](https://en.wikipedia.org/wiki/States_and_union_territories_of_India) table, so they're consistent across places (2011 is India's latest census); capitals use their official names (Sri Vijaya Puram, renamed from Port Blair in 2024, with the old name as a fact), except Pondicherry, which is officially Puducherry but keeps English Wikipedia's name so a capital question doesn't give away the union territory of Puducherry. Second capitals (Jammu, Kargil, Nagpur, Gairsain) are listed as facts.
- **Birds and flowers** were checked against Wikipedia's [list of Indian state symbols](https://en.wikipedia.org/wiki/List_of_Indian_state_symbols) and each state's symbols article.
- **Fun facts** (three per place) were each checked against the Wikipedia article they link to.
- **Capital locations** come from Wikidata; each falls inside its place, except Chandigarh, Punjab's and Haryana's capital, which is next to both.

## Photos

All photos are freely licensed images from [Wikimedia Commons](https://commons.wikimedia.org/), linked rather than bundled. Each photo's photographer and license are shown with it, as the licenses require.

- **Flags:** each state's, province's or territory's official flag image, as used on Wikipedia. All are public domain or free use.
- **Birds and flowers (US):** the photos from each state's row in Wikipedia's [state bird](https://en.wikipedia.org/wiki/List_of_U.S._state_birds) and [state flower](https://en.wikipedia.org/wiki/List_of_U.S._state_and_territory_flowers) lists, or the species' own article where that photo was too small or uncredited.
- **Birds and flowers (Canada):** the main photo of each species' Wikipedia article, or, where that photo was too small, uncredited or not a clear view of the species, a Wikidata or Commons "quality image" instead.
- **Mexico:** most states have no official flag, flower or bird, so each has its coat of arms (from its Wikipedia article), a landmark, a natural site, and a traditional food or craft whose Wikipedia article ties it to the state (cochinita pibil in Yucatán, nachos in Coahuila, alebrijes in Mexico City). For four states English Wikipedia documents no food or craft tied to them, so they have a second site instead: Baja California Sur (Isla Espíritu Santo), Quintana Roo (Cozumel), Tamaulipas (El Zacatón) and Zacatecas (its cathedral).
- **India:** each place's emblem or seal (from Wikipedia's state symbols list or the state's emblem article), state bird and state flower (each species' own photo, as the list's photos are sometimes of another species), and a landmark. Where there's no freely licensed emblem (Arunachal Pradesh, Chandigarh, Lakshadweep, Meghalaya, Telangana), no official bird or flower (Dadra and Nagar Haveli and Daman and Diu), or no photo of the flower (the Andaman and Nicobar Islands), there's a second landmark or natural site instead.
- **Landmarks and natural sites:** each one is confirmed on Wikidata to be located in its state, province or territory.
- **Image sizes:** photos load at Wikimedia's standard thumbnail sizes, which Wikimedia allows sites to link to directly.
