# What remains

Write a few lines. They are pressed into simulated clay in the Ugaritic alphabet, then up to 5,000 years pass. A reader that never sees your text tries to work out what it said.

```sh
xdg-open dist/index.html          # the page: one file, works offline
./build.sh                        # rebuild the page and the command-line tool
./build/remains 'we were here' --years 4000 --fate burned --words data/en.txt --png tablet.png
./build/remains 'كنا هنا' --arabic --words data/ar.txt
blood test
```

| File | What it does |
|---|---|
| `src/signs.blood` | The 30 signs as reed strokes, and the English and Arabic mappings |
| `src/clay.blood` | The clay: pressing, wear, silt, flakes, fire, flood, breakage |
| `src/light.blood` | The renderer: relief shading and cast shadows |
| `src/reader.blood` | Sign recognition from the surface, then word restoration |
| `src/web.blood`, `src/cli.blood` | WebAssembly exports and the command-line tool |
| `web/` | Page and worker; JavaScript only handles the interface |

## Limits

- Wear rates are tuned by eye, not measured. The years are a story.
- The reader knows the sign list, the language, the ruled lines and the sign grid. It never gets the text.
- The survival chart uses 40 tablets per fate (seeds 100-139) with the opening text. Reproduce it with `./build/remains --trial 40 --seed 100 --fate burned '<text>'`; each line has `right,misread,lost` every 500 years.
- Numbers and punctuation have no signs and are left out.

Word lists are cut from [FrequencyWords](https://github.com/hermitdave/FrequencyWords) (CC BY-SA 4.0).
