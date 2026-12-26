In 2014, more than half of the 69,000 works in Tate's collection were by one man. J.M.W. Turner had about 38,000, and the next artist, George Jones, had about 1,000. Tate, which runs the national collection of British art and of modern art in the UK, last updated this open catalogue of its works and artists in October 2014.

## What stands out

- **Turner's share was mostly paper.** The nation accepted the contents of his studio in 1856, and [Tate counts each page of his sketchbooks as a separate work](https://github.com/tategallery/collection/issues/16). About 5,500 of his entries are titled just "Blank" or "[blank]". Leave those out and he still had just over half of the collection.
- **About one artist in seven is a woman.** Of the 3,416 artists whose gender is recorded, 521 are women. Among those born before 1850 it is about 4%; among those born in the 1960s and 1970s it is a third.
- **Works by women were a growing part of what Tate acquired, up to 2013.** They were 7% of the works acquired in the 1970s, 8% in the 1980s, 11% in the 1990s, 15.5% in the 2000s and 22% in 2010 to 2013.
- **Half of the artists were born in the UK.** Of the 3,040 with a recorded birthplace, about 1,500 were born there, some 450 of them in London. The United States comes next with about 340.

## Data

The works are in three files with the same columns, so you can stack them. Turner's are kept apart because they swamp everyone else's.

| File | What is in it |
|---|---|
| `data/works-other-artists.csv` | 29,812 works by everyone except Turner |
| `data/works-turner-before-1820.csv` | Works listed under Turner and dated before 1820 |
| `data/works-turner-1820-on.csv` | Works listed under Turner and dated 1820 or later, or with no date |
| `data/artists.csv` | 3,532 artists: gender, dates, places of birth and death, number of works |
| `data/top-artists.csv` | The ten artists with most works |
| `data/women-by-decade.csv` | Works acquired each decade, by women and by men |

Main columns of the works files:

| Column | Meaning |
|---|---|
| `accession_number` | Tate's own number for the work |
| `title`, `medium` | Title, and materials and technique |
| `artist`, `artist_id` | The artist the work is listed under; `artist_id` joins to `artists.csv` |
| `artist_role` | "artist" if they made it; "after" if someone else copied or engraved their work; also "attributed to", "pupil of" and others |
| `date_text`, `year` | The date as Tate writes it, and its first year |
| `acquisition_year`, `credit_line` | When and how the work entered the collection |
| `height_mm`, `width_mm`, `depth_mm` | Size in millimetres, taken from Tate's own text in `dimensions` |
| `url` | The work's page on Tate's website |

## Caveats

- **This is the collection in October 2014, and it has grown since.** Works acquired from 2014 on are missing: the last acquisitions listed are from 2013. [Tate's 2025–26 accounts](https://www.tate.org.uk/documents/2469/Tate_Gallery_Annual_Report_and_Accounts_2025-26.pdf) give about 78,000 works, so Turner's share today is probably lower. Tate says it has no plans to update the data.
- **A work is a catalogue entry, not a finished picture.** Sketchbook pages, prints from one set and blank sheets each count as one.
- **Not everything listed under Turner is by him.** 1,459 of his 39,389 entries have another role, mostly prints made after his work. The figure of 38,000 and the top ten count only the role "artist". The top ten also leaves out 388 works by unnamed artists listed as "British (?) School".
- **Height and width are corrected.** Tate's file has the two the wrong way round, as [Tate confirmed](https://github.com/tategallery/collection/issues/35), and drops the first number of some sizes. We read them again from `dimensions`, which gives height first. If a work has several parts or a frame, the columns hold the first size given. They are empty for about 2,800 works, nearly all of which have no height and width in the source.
- **Birth and death years are left empty for 98 entries whose dates are not one person's life.** For them Tate gives years of activity, the founding of a group, only a century, or the births of two or more people. What Tate gives is in `dates` or, for two Art & Language entries, in `name`. For a few artists the birth year disagrees with `dates`, and we left both as they are.
- **Gender is as Tate recorded it.** It is missing for 116 entries, some of them groups or unnamed artists. The share of women counts works with the role "artist", and leaves out those whose artist has no gender recorded. Users have [reported gaps and one error](https://github.com/tategallery/collection/issues/34).
- **Some works are shared.** Those whose number starts with AR belong to ARTIST ROOMS, which Tate owns jointly with the National Galleries of Scotland. Some others are shared too; `credit_line` says so.
- **Some entries are odd at the source, and kept.** 20 works have a date after the year they were acquired, 45 have no acquisition year, and for 86 `year` is not the first year in `date_text`. Four artists with six works between them are not in the artist file, and 194 artists in it have no work listed.
- **Links are from 2014.** We have not checked that each one still opens.

## Source and licence

[Tate's collection metadata on GitHub](https://github.com/tategallery/collection), files `artwork_data.csv` and `artist_data.csv`, copied on 26 December 2026. The same place has a richer version as JSON files, with the subjects shown in each work, which is not included here.

Tate released it under [CC0](https://creativecommons.org/publicdomain/zero/1.0/): "The metadata here is released under the Creative Commons Public Domain CC0 licence." You may use it for any purpose. Tate [asks, but does not require](https://github.com/tategallery/collection#usage), that you credit Tate and say when you have changed the data. We changed it: sizes and life dates as described above, spacing tidied, links moved to https, and image links, image copyright lines and the "date inscribed" mark left out. Tate does not endorse this version.

Images of the works are not included and are not covered by CC0.

## Upkeep

This is a frozen snapshot. Tate stopped updating the source in October 2014 and says it has no plans to resume, so there is nothing to refresh.
