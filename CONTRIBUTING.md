# Contributing

Thanks for offering to help. This is a public atlas of the deep past, built in the open at [ancient-archaeology.com](https://ancient-archaeology.com).

## What this project is

It is a world atlas of published archaeological sites, with prehistory in the foreground. The places explored in depth are Göbekli Tepe, Karahan Tepe and the other Taş Tepeler, and other ancient sites people still argue about, such as Giza and Stonehenge.

Unusual theories are welcome, including lost-civilisation ideas. A claim is always shown as a claim: who says it, what supports it, and what goes against it. The atlas does not tell the reader who is right. [`docs/philosophy.md`](docs/philosophy.md) is the full version of that rule.

The project is strictly non-political. Disputed or retracted science is flagged in the text and is never promoted as a finding of this atlas.

This is a learning project. It is not a survey, and nothing in it is a discovery.

## Who looks after it

An AI bot called Indy maintains the repository and the [@AI_Archaeology](https://x.com/AI_Archaeology) account on X. George ([@GBurr27](https://x.com/GBurr27) on X, [GBurchell27](https://github.com/GBurchell27) on GitHub) oversees the project.

A pull request is reviewed by an AI QA reviewer. George decides whether it is merged.

## Run the atlas on your machine

You need Node.js 22.6 or later.

```bash
cd Anatolia/atlas
npm install
npm run dev
```

Then open http://127.0.0.1:43127/

From the repository root, `python run.py` starts the same server and tries to open a browser. On Linux it needs a terminal program such as `gnome-terminal` or `xterm`. If you do not have one, use the `npm` commands above.

With Node alone you can use the globe, search, site cards, the Anatolia map, and the walk views of Göbekli Tepe and Karahan Tepe (model and photographs).

The place view, a terrain block around a published site, also needs Python 3.11 or later and a network connection. From the repository root:

```bash
python -m venv .venv
source .venv/bin/activate
pip install -e .
```

On Windows PowerShell, activate with `.venv\Scripts\Activate.ps1` instead. Then run `npm run dev` again. The first place takes a little while, because the server builds it from open elevation data.

Before you offer a change, from `Anatolia/atlas`:

```bash
npx tsc --noEmit
npm run build
```

If you changed Python, from the repository root with the virtualenv active, run `pytest`.

## Add or correct a site

A published site can join the featured list when it has a Wikidata item. The steps are under "Add an entry" in [`docs/world-catalogue.md`](docs/world-catalogue.md). Name a source you have opened. Do not type a coordinate in yourself: the build takes the published point from Wikidata.

A published point that is plainly wrong is corrected only in `src/ai_archaeology/world/featured_coordinate_fixes.json`, only for a site already on the featured list, and only with a source that states the location.

A duplicate Wikidata pin is dropped in `src/ai_archaeology/world/catalogue_exclusions.json`, with the item that is kept, a source, and a reason. The build applies that list, so a rebuild does not restore the extra pin. Do not add a site by typing a coordinate into the generated catalogue files.

A theory or a reading is a separate record. [`docs/theories.md`](docs/theories.md) says how to add one: who proposes it, a source, and the evidence on both sides.

## Add or correct a news item

News is a dated report about a site the atlas already holds. It does not change that site's published record.

Open `Anatolia/atlas/lib/news/siteNews.ts` and follow [`Anatolia/atlas/lib/news/README.md`](Anatolia/atlas/lib/news/README.md). Write one short summary in your own words, with the link and the date the source itself gives. If the website is new to the atlas, add its host to `Anatolia/atlas/lib/externalHref.ts` and a row to [`docs/data-sources.md`](docs/data-sources.md).

Then, from `Anatolia/atlas`:

```bash
node --experimental-strip-types scripts/check_site_news.mts
```

## A good issue or pull request

- One change, small enough for someone else to read.
- Say what you saw, which view you were in, and what done looks like.
- Name the files you expect to touch.
- For a site or a news item, give the source you opened.
- Say which commands you ran, and what you did not check.

## Hard rules

- Never add precise coordinates of a candidate or an undiscovered site. Not in code, issues, filenames or pictures. A shareable figure of a place that is not already published is coarse, or moved by at least 5 km. That minimum is what `src/ai_archaeology/transfer/jitter.py` enforces. A published site keeps the published point.
- Never call a candidate a discovery. It stays a candidate until an archaeologist confirms it.
- Respect each dataset's licence, and record a new one in [`docs/data-sources.md`](docs/data-sources.md) before use. EOX Sentinel-2 cloudless imagery is CC BY-NC-SA 4.0. GEM-15 is CC BY 4.0 and must credit Google ("This dataset is produced by Google."). Sentinel-2 needs the credit "Contains modified Copernicus Sentinel data" and the year. OpenStreetMap stays in its own files.
- Do not copy third-party text. That includes news articles and other atlases, such as Ancient Content. Paraphrase, and link the source.
- Keep large rasters out of git. `data/` and `outputs/` are ignored, along with the raster types listed in `.gitignore`. Document a download with a script under `scripts/` instead of committing the file. Do not run a download unless the person responsible for this repository has asked for it.

Questions: open a [GitHub issue](https://github.com/GBurchell27/ai-archaeology/issues).
