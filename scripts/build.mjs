// Source: https://github.com/tategallery/collection (artwork_data.csv, artist_data.csv; last data commit 27 October 2014)
// Retrieved: 2026-12-26, into archive/
// Terms: "The metadata here is released under the Creative Commons Public Domain CC0 licence." archive/README.md, archive/LICENCE
// Run: npm ci && node scripts/build.mjs   (reads archive/ only, no network)
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "csv-parse/sync";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const assert = (ok, msg) => { if (!ok) throw new Error(msg); };

/** The archived file, with git's own hash of it checked against the one GitHub lists, so a cut-off download can't pass. */
function read(file, blob, header) {
  const buf = readFileSync(join(ROOT, "archive", file));
  const sha = createHash("sha1").update(`blob ${buf.length}\0`).update(buf).digest("hex");
  assert(sha === blob, `${file}: not the file Tate published (${sha})`);
  const rows = parse(buf, { bom: true, columns: true });
  assert(Object.keys(rows[0]).join() === header, `${file}: header changed`);
  return rows;
}
const srcWorks = read("artwork_data.csv", "8338938ae0bcb88e09a642d849c5ba1d6666b9d3",
  "id,accession_number,artist,artistRole,artistId,title,dateText,medium,creditLine,year,acquisitionYear,dimensions,width,height,depth,units,inscription,thumbnailCopyright,thumbnailUrl,url");
const srcArtists = read("artist_data.csv", "7a47fe57205af5bb5ea57bae760540f7fe781853",
  "id,name,gender,dates,yearOfBirth,yearOfDeath,placeOfBirth,placeOfDeath,url");

const clean = (s) => s.replace(/[\s\u00a0\u200b]+/g, " ").trim();
const https = (u) => { assert(u.startsWith("http://www.tate.org.uk/"), `odd link ${u}`); return u.replace("http://", "https://"); };

// Whole years only: "no date" is empty, "c.1997-9" is 1997 (the first year, as in every other row).
function year(s, id) {
  if (s === "" || s === "no date") return "";
  if (s === "c.1997-9") return "1997";
  assert(/^\d{4}$/.test(s) && +s >= 1400 && +s <= 2014, `${id}: odd year ${s}`);
  return s;
}

// The source's own `width` column holds the height and `height` the width (Tate confirmed it: issue 35 in
// their repo), and it drops the first number of sizes with no label. So read the first size in `dimensions`:
// height x width x depth, in mm (a few leave the unit out; one is in feet and stays empty).
const NUM = "(\\d+(?:[.,]\\d+)?)";
const SIZE = new RegExp(`${NUM}(?: ?mm)? ?x ?${NUM}(?:(?: ?mm)? ?x ?${NUM})?`);
const WHOLE = /^\d+(\.\d+)?$/;
let agree = 0, differ = 0;
function size(r) {
  const m = /\dft/.test(r.dimensions) ? null : r.dimensions.match(SIZE);
  if (!m) { assert(!WHOLE.test(r.width) || !WHOLE.test(r.height), `${r.accession_number}: size not read`); return ["", "", ""]; }
  if (WHOLE.test(r.width) && WHOLE.test(r.height)) (m[1] === r.width && m[2] === r.height && (m[3] ?? "") === r.depth) ? agree++ : differ++;
  return [m[1], m[2], m[3] ?? ""].map((n) => n.replace(",", "."));
}

const ROLES = new Set(srcWorks.map((r) => r.artistRole));
assert(ROLES.size === 19 && ROLES.has("artist") && ROLES.has("after"), "artist roles changed");
const works = srcWorks.map((r) => {
  const [height_mm, width_mm, depth_mm] = size(r);
  assert(r.units === "" || r.units === "mm", `${r.accession_number}: unit ${r.units}`);
  return {
    accession_number: r.accession_number, title: clean(r.title), artist: clean(r.artist), artist_id: r.artistId, artist_role: r.artistRole,
    date_text: clean(r.dateText), year: year(r.year, r.accession_number), acquisition_year: year(r.acquisitionYear, r.accession_number),
    medium: clean(r.medium), credit_line: clean(r.creditLine), dimensions: clean(r.dimensions), height_mm, width_mm, depth_mm, url: https(r.url),
  };
}).sort((a, b) => (a.accession_number < b.accession_number ? -1 : 1));
assert(works.length === 69201 && new Set(works.map((w) => w.accession_number)).size === 69201, "works: rows or key");
assert(agree === 65791 && differ === 42, `sizes: ${agree} agree, ${differ} differ`);
const byNo = new Map(works.map((w) => [w.accession_number, w]));
// Read off the source by eye. Ophelia is a wide picture, Maman a 9 m spider.
for (const [no, artist, y, acq, h, w, d] of [
  ["N01506", "Millais, Sir John Everett, Bt", "1851", "1894", "762", "1118", ""],
  ["T12625", "Bourgeois, Louise", "1999", "2008", "9271", "8915", "10236"],
  ["T00897", "Lichtenstein, Roy", "1963", "1966", "1727", "4064", ""],
  ["N01836", "Stothard, Thomas", "", "1900", "152", "190", ""],
]) { const r = byNo.get(no); assert([r.artist, r.year, r.acquisition_year, r.height_mm, r.width_mm, r.depth_mm].join("|") === [artist, y, acq, h, w, d].join("|"), `${no} wrong`); }

const TURNER = "558";
const counts = new Map();
for (const w of works) { const c = counts.get(w.artist_id) ?? { all: 0, own: 0 }; c.all++; if (w.artist_role === "artist") c.own++; counts.set(w.artist_id, c); }

// The source fills birth and death years from any date it has. Where `dates` gives years of activity, founding or a
// century, or a span no one could live, or the dates of two or more people, they are not one person's birth and
// death: leave them empty (`dates` keeps the text).
const NOT_A_LIFE = /^(active|exhibited|established|founded)\b|century|^\d{4}–\d\d born|born .*born |, born /;
const NOT_A_PERSON = /\bcentury$|born \d{4}.*born \d{4}/;
let emptied = 0;
const artists = srcArtists.map((r) => {
  let birth_year = year(r.yearOfBirth, r.name), death_year = year(r.yearOfDeath, r.name);
  if (NOT_A_LIFE.test(r.dates) || NOT_A_PERSON.test(r.name) || (birth_year && death_year && death_year - birth_year > 110)) {
    if (birth_year || death_year) emptied++;
    birth_year = ""; if (!/died \d{4}$/.test(r.dates)) death_year = "";
  }
  const c = counts.get(r.id) ?? { all: 0, own: 0 };
  assert(["Male", "Female", ""].includes(r.gender), `gender ${r.gender}`);
  return {
    artist_id: r.id, name: clean(r.name), gender: r.gender.toLowerCase(), dates: clean(r.dates), birth_year, death_year,
    place_of_birth: clean(r.placeOfBirth), place_of_death: clean(r.placeOfDeath), works_listed: c.all, works_as_artist: c.own, url: https(r.url),
  };
}).sort((a, b) => a.artist_id - b.artist_id);
const artist = new Map(artists.map((a) => [a.artist_id, a]));
assert(artist.size === 3532, "artists: rows or key");
for (const w of works) assert(!artist.has(w.artist_id) || artist.get(w.artist_id).name === w.artist, `${w.accession_number}: name and id disagree`);
const orphans = new Set(works.filter((w) => !artist.has(w.artist_id)).map((w) => w.artist));
assert(orphans.size === 4, `works by artists not in the artist file: ${[...orphans]}`);

// The ten people with most works to their own name.
const SHORT = { 558: "J.M.W. Turner", 300: "George Jones", 1659: "Henry Moore", 138: "William Daniell", 747: "Joseph Beuys", 1738: "Eduardo Paolozzi",
  186: "John Flaxman", 1764: "Tom Phillips", 2121: "Andy Warhol", 108: "John Constable", 118: "Alexander Cozens", 492: "Thomas Stothard" };
const topArtists = artists.filter((a) => a.gender).sort((a, b) => b.works_as_artist - a.works_as_artist || a.artist_id - b.artist_id).slice(0, 10)
  .map((a, i) => { assert(SHORT[a.artist_id], `no short name for ${a.artist_id} ${a.name}`); return { rank: i + 1, artist: SHORT[a.artist_id], artist_id: a.artist_id, works: a.works_as_artist }; });
assert(topArtists[0].works === 37930, "Turner's count moved");

const decades = new Map();
for (const w of works) {
  if (!w.acquisition_year || w.artist_role !== "artist") continue;   // as in the top ten: not copies after an artist
  const d = Math.floor(w.acquisition_year / 10) * 10, g = artist.get(w.artist_id)?.gender ?? "";
  const o = decades.get(d) ?? { works: 0, women: 0, men: 0 };
  o.works++; if (g === "female") o.women++; if (g === "male") o.men++;
  decades.set(d, o);
}
const women = [...decades].sort((a, b) => a[0] - b[0]).map(([d, o]) => ({
  decade: d === 2010 ? "2010–13" : `${d}s`, decade_start: d, works_as_artist: o.works, works_by_women: o.women, works_by_men: o.men, works_gender_not_recorded: o.works - o.women - o.men,
  women_share_pct: (100 * o.women / (o.women + o.men)).toFixed(1),
}));

const q = (v) => (/[",\n\r]/.test(String(v)) ? `"${String(v).replaceAll('"', '""')}"` : String(v));
function write(file, rows) {
  const cols = Object.keys(rows[0]);
  const text = [cols, ...rows.map((r) => cols.map((c) => r[c]))].map((r) => r.map(q).join(",")).join("\n") + "\n";
  mkdirSync(join(ROOT, "data"), { recursive: true });
  writeFileSync(join(ROOT, "data", file), text);
  console.log(`${file}: ${rows.length} rows, ${(Buffer.byteLength(text) / 1e6).toFixed(1)} MB`);
}
// Turner's file would be over 10 MB, so it is two. Undated works go in the second.
const early = (w) => w.year !== "" && +w.year < 1820;
write("works-turner-before-1820.csv", works.filter((w) => w.artist_id === TURNER && early(w)));
write("works-turner-1820-on.csv", works.filter((w) => w.artist_id === TURNER && !early(w)));
write("works-other-artists.csv", works.filter((w) => w.artist_id !== TURNER));
write("artists.csv", artists);
write("top-artists.csv", topArtists);
write("women-by-decade.csv", women);
console.log(`${emptied} artists whose dates are not a birth and a death`);
