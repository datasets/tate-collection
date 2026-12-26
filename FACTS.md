# Checks

26 December 2026. Checked by an independent agent that did not build the dataset. Numbers quoted on the page: `node scripts/facts.mjs`.

- Round 1, FAIL: every row compared with the source (69,201 works, 3,532 artists), about 50 numbers in the text and 22 bar labels. Four must-fix: century ranges still given as births and deaths for unnamed "Schools" and for pairs of artists; the share of works by women counted prints after Turner; UK births missed places written without a country; blank pages are titled "Blank" or "[blank]". All fixed. 11 more sizes read, and caveats added on shared works and odd years.
- Round 2, PASS: all changed rows, the whole of `women-by-decade.csv`, about 60 numbers in the text, 22 bar labels.
- Round 3, PASS: the sentences reworded after round 2.

"Most of them sketchbook pages" rests on Tate's own statement (issues 13 and 16 in its repo); no column in the data shows it. Links to tate.org.uk were not checked one by one.
