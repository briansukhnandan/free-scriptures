# Free Scriptures

A warm, dark-by-default, mobile-first, equal-footing reading library built with Next.js, React, and TypeScript. Eleven complete works, identified editions, original-language reading, English translations, and Spanish Bible reading. No accounts, database, API keys, or runtime text-provider dependency.

## Run

Use Node.js 22 or newer.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. Production: `npm run build` then `npm start`.

## Collection and edition limits

| Work          | Included editions                                                                                                         | Navigation                                                      |
| ------------- | ------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| Bhagavad Gita | Sanskrit in Devanagari; Annie Besant English (1922)                                                                       | 18 chapters, 701 verses in this edition                         |
| Bible         | ASV English (1901), Douay–Rheims Catholic English, Reina-Valera Spanish (1909), WLC Hebrew/Aramaic, Textus Receptus Greek | Books, chapters, verses; each edition retains its own numbering |
| Dhammapada    | Mahāsaṅgīti Pāli in Roman transliteration; Bhikkhu Sujato English                                                         | 26 chapters, 423 verses                                         |
| Gathas | [Old Avestan in Roman transliteration](https://wikisource.org/wiki/Avesta/Yasna) and [L. H. Mills’s English translation (1887)](https://archive.org/details/zendavesta03darm) | Five Gathas, 17 Yasna chapters, 238 stanzas |
| Heart Sutra | [Sanskrit in Roman transliteration and Ānandajoti Bhikkhu’s English translation](https://ancient-buddhist-texts.net/Texts-and-Translations/Short-Pieces-in-Sanskrit/Prajnaparamita-Hrdaya.htm) | Complete short recension |
| Isha Upanishad | [Kāṇva Sanskrit in Devanagari](https://sa.wikisource.org/wiki/ईशोपनिषत्) and [Max Müller’s English translation (1879)](https://en.wikisource.org/wiki/Sacred_Books_of_the_East/Volume_1/V%C3%A2gasaneyi-samhit%C3%A2-upanishad) | 18 mantras in Vājasaneyi Saṃhitā 40 |
| Japji Sahib   | Gurmukhi from [Shabad OS](https://github.com/shabados/database) and [Max Arthur Macauliffe’s English translation (1909)](https://en.wikisource.org/wiki/The_Sikh_Religion/Volume_1/Japji) | Opening, 38 pauris, and closing salok |
| Kena Upanishad | [Sanskrit in Devanagari](https://moderntranslationproject.com/upanishads/kena/sanskrit/) and [Max Müller’s English translation (1879)](https://en.wikisource.org/wiki/Sacred_Books_of_the_East/Volume_1/Talavak%C3%A2ra-upanishad) | Four khaṇḍas, 35 passages in these editions |
| Qur’an        | Uthmani Arabic; Pickthall English (1930)                                                                                  | 114 surahs, 6,236 ayahs                                         |
| Tao Te Ching  | Received Classical Chinese in simplified characters; James Legge English (1891)                                           | 81 chapters                                                     |
| Torah         | WLC Hebrew; Jewish Publication Society English (1917)                                                                     | Five books, chapters, verses                                    |

ASV and Reina-Valera have 66 books. Douay–Rheims has the Catholic collection (73 books). Original-language deuterocanonical books and broader Orthodox canons are not included. Torah parashah selection is not yet included. Original language denotes a transmitted textual edition, not an autograph. These limits are disclosed in the reader. Spanish Reina-Valera is explicitly labeled Protestant, not presented as a Catholic translation.

The collection is alphabetic and uses the same card treatment for all traditions. No comparative judgments or AI-generated translations. Digital editions have structural validation but still need scholarly/native-language proofreading. The Gita source records transcription corrections. Historical translations can use dated language. See `/about`, `src/lib/catalog.ts`, and [SOURCES.md](SOURCES.md).

## Reading and privacy

- Native, accessible selectors for edition, book, and the divisions each text uses, including surahs, pauris, khaṇḍas, and Yasna chapters.
- Readable text size controls; correct RTL layout and language tags.
- Last visible passage in each text and text size saved in browser local storage, with graceful fallback when storage is blocked.
- Bookmark buttons add an exact verse to the URL; Copy link works across devices.
- URLs: `/read/quran?edition=ar&book=1&chapter=2#verse-255`.
- One reading position per text, saved on this device.
- Clearing browser storage removes progress; the home page also offers “Forget saved place”.
- Google Fonts supplies optional typefaces; system fonts remain usable if unavailable.

## Validate

```sh
npm test
npm run typecheck
npm run build
npx playwright install chromium
npm run test:e2e
```

To use an installed browser instead: `CHROME_PATH=/usr/bin/google-chrome npm run test:e2e`. Browser tests exercise phone and desktop navigation, RTL reading, bookmarks, all text families, malformed chapter recovery, search, and layout overflow. `npm run format` formats application code.

## Text import

The checked-in `public/texts` data is sufficient to run and deploy. To rebuild all editions, install Beautiful Soup 4 in your Python environment for the HTML source imports. Then run the following commands.

```sh
python scripts/fetch-texts.py
python scripts/build-texts.py
python scripts/build-japji.py
python scripts/build-classics.py
npm test
```

The main import uses the Python 3 standard library. `data/sources.json` records upstream URLs; `data/source-checksums.json` locks the downloaded content. The fetcher refuses changed content. Review upstream changes and licenses explicitly before accepting a new snapshot. `data/raw` is ignored. Do not manually edit or normalize the Qur’an Arabic: its source requires verbatim reproduction. Every Arabic chapter asset carries the Tanzil notice. Other builders remove source markup or group lines, without generating translation text.

To add a text, obtain a complete permitted edition, add chapter assets and edition metadata in `src/lib/catalog.ts`, document sources/limits, and extend coverage tests. Equal card sizes and alphabetical order should be retained.
