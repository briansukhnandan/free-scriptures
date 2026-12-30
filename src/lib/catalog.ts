export type Edition = {
  id: string;
  name: string;
  language: string;
  lang: string;
  dir?: "rtl";
  source: string;
  note: string;
};
export type Work = {
  id: string;
  title: string;
  native: string;
  tradition: string;
  description: string;
  count: string;
  sectionLabel?: string;
  bookLabel?: string;
  verseLabel?: string;
  wholeSection?: boolean;
  color: string;
  editions: Edition[];
  note: string;
};
const bibleSource = "https://github.com/scrollmapper/bible_databases";
const hebrew: Edition = {
  id: "original",
  name: "Hebrew / Aramaic · WLC",
  language: "Hebrew / Aramaic",
  lang: "he",
  dir: "rtl",
  source: bibleSource,
  note: "Westminster Leningrad Codex. Public-domain text; preserved Hebrew and Aramaic, not an autograph manuscript.",
};
const heartSource =
  "https://ancient-buddhist-texts.net/Texts-and-Translations/Short-Pieces-in-Sanskrit/Prajnaparamita-Hrdaya.htm";
const upanishadsEnglish =
  "https://en.wikisource.org/wiki/Sacred_Books_of_the_East/Volume_1/";
export const works: Work[] = [
  {
    id: "gita",
    title: "Bhagavad Gita",
    native: "भगवद्गीता",
    tradition: "Hinduism",
    description:
      "A dialogue between Krishna and Arjuna on action, knowledge, and devotion.",
    count: "18 chapters",
    color: "ochre",
    note: "Annie Besant’s 1922 edition has 701 verses, including Arjuna’s question at 13.1. Numbering differs from 700-verse editions. The digital Sanskrit transcription includes documented corrections.",
    editions: [
      {
        id: "en",
        name: "English · Annie Besant, 1922",
        language: "English",
        lang: "en",
        source: "https://en.wikisource.org/wiki/Bhagavad-Gita_(Besant_4th)",
        note: "Public-domain 1922 edition. Digitized by Gita Learner; transcription corrections are linked on the About page.",
      },
      {
        id: "sa",
        name: "Sanskrit · Devanagari",
        language: "Sanskrit",
        lang: "sa",
        source:
          "https://github.com/chandra-79/gita-learner/blob/main/docs/TEXT.md",
        note: "Sanskrit in Devanagari, following the Besant edition and the source’s documented transcription corrections.",
      },
    ],
  },
  {
    id: "bible",
    title: "Bible",
    native: "בִּיבְלִיָּה · Βίβλος",
    tradition: "Christianity",
    description:
      "Collections of writings read across the many Christian traditions.",
    count: "Books & chapters",
    color: "cranberry",
    note: "Collections and numbering vary by tradition. ASV and Reina-Valera contain 66 books; Douay–Rheims includes the Catholic deuterocanonical books. Hebrew / Aramaic covers the Hebrew Bible; Greek covers the New Testament. Original-language editions for the deuterocanonical books and broader Orthodox canons are not yet included. Verse numbers are edition-specific.",
    editions: [
      {
        id: "en",
        name: "English · American Standard, 1901",
        language: "English",
        lang: "en",
        source: bibleSource,
        note: "American Standard Version (1901), 66-book Protestant collection. Public domain.",
      },
      {
        id: "catholic",
        name: "English · Douay–Rheims (Catholic)",
        language: "English",
        lang: "en",
        source: bibleSource,
        note: "Douay–Rheims, Challoner revision. Catholic collection translated from the Latin Vulgate. Public domain.",
      },
      {
        id: "es",
        name: "Español · Reina-Valera, 1909",
        language: "Español",
        lang: "es",
        source: bibleSource,
        note: "Reina-Valera (1909), 66-book Protestant collection. Public domain. This is not a Catholic Spanish edition.",
      },
      hebrew,
      {
        id: "grc",
        name: "Greek · Textus Receptus",
        language: "Greek",
        lang: "grc",
        source: bibleSource,
        note: "Textus Receptus (1550/1894), New Testament. Public-domain Greek edition; one textual tradition among several.",
      },
    ],
  },
  {
    id: "dhammapada",
    title: "Dhammapada",
    native: "Dhammapada",
    tradition: "Buddhism",
    description:
      "Verses on the mind, conduct, and the path of practice in the Pāli tradition.",
    count: "26 chapters",
    color: "rust",
    note: "The Pāli Dhammapada, organized into 26 chapters and 423 verses. Pāli is shown in Roman transliteration. Other Buddhist traditions preserve related collections in different languages.",
    editions: [
      {
        id: "en",
        name: "English · Bhikkhu Sujato",
        language: "English",
        lang: "en",
        source: "https://suttacentral.net/dhp",
        note: "Bhikkhu Sujato’s translation, provided by SuttaCentral under CC0.",
      },
      {
        id: "pli",
        name: "Pāli · Mahāsaṅgīti edition",
        language: "Pāli",
        lang: "pi",
        source: "https://github.com/suttacentral/bilara-data",
        note: "Mahāsaṅgīti Pāli text, Roman transliteration, from SuttaCentral Bilara (CC0).",
      },
    ],
  },
  {
    id: "gathas",
    title: "Gathas",
    native: "Gāthās",
    tradition: "Zoroastrianism",
    description:
      "Five groups of hymns traditionally attributed to Zarathushtra, preserved in the Yasna.",
    count: "5 Gathas · 17 Yasna chapters",
    color: "ochre",
    bookLabel: "Gatha",
    sectionLabel: "Yasna chapter",
    verseLabel: "Stanza",
    note: "Includes Yasna 28–34, 43–51, and 53, grouped into the five Gathas. Old Avestan is shown in Roman transliteration. Both editions follow the same 238-stanza numbering. Yasna 28 excludes the liturgical preface that Mills numbers as his first stanza.",
    editions: [
      {
        id: "en",
        name: "English · L. H. Mills, 1887",
        language: "English",
        lang: "en",
        source: "https://archive.org/details/zendavesta03darm",
        note: "Lawrence Heyworth Mills, The Zend-Avesta, Part III (1887), via the Internet Sacred Text Archive transcription. Public-domain translation. Commentary and footnotes are omitted.",
      },
      {
        id: "ae",
        name: "Old Avestan · Roman transliteration",
        language: "Old Avestan",
        lang: "ae-Latn",
        source: "https://wikisource.org/wiki/Avesta/Yasna",
        note: "Multilingual Wikisource transcription, CC BY-SA 4.0. Presents the numbered Gathic stanzas and omits apparatus keys and repeated recitations.",
      },
    ],
  },
  {
    id: "heart-sutra",
    title: "Heart Sutra",
    native: "प्रज्ञापारमिताहृदयम्",
    tradition: "Buddhism",
    description:
      "A short Mahāyāna Buddhist teaching on emptiness and the perfection of wisdom.",
    count: "Short recension",
    color: "plum",
    wholeSection: true,
    note: "The short Sanskrit recension includes the opening homage, mantra, and closing line. The Sanskrit is presented in Roman transliteration. Other traditions use Chinese, Tibetan, or longer recensions.",
    editions: [
      {
        id: "en",
        name: "English · Ānandajoti Bhikkhu",
        language: "English",
        lang: "en",
        source: heartSource,
        note: "Translation by Ānandajoti Bhikkhu from Ancient Buddhist Texts, CC BY-SA 3.0. The interlinear source is separated into two reading editions.",
      },
      {
        id: "sa",
        name: "Sanskrit · Roman transliteration",
        language: "Sanskrit",
        lang: "sa-Latn",
        source: heartSource,
        note: "Edward Conze’s Sanskrit text with Ānandajoti Bhikkhu’s adjustments, as presented by Ancient Buddhist Texts under CC BY-SA 3.0.",
      },
    ],
  },
  {
    id: "isha-upanishad",
    title: "Isha Upanishad",
    native: "ईशोपनिषत्",
    tradition: "Hinduism",
    description:
      "Eighteen mantras on the Self, action, and knowledge at the close of the Vājasaneyi Saṃhitā.",
    count: "18 mantras",
    color: "copper",
    sectionLabel: "Reading",
    verseLabel: "Mantra",
    note: "The Sanskrit follows the Kāṇva recension of the Vājasaneyi Saṃhitā, chapter 40. Max Müller’s 1879 English edition calls it the Vâgasaneyi-samhitâ-upanishad. Text and readings can differ across recensions.",
    editions: [
      {
        id: "en",
        name: "English · Max Müller, 1879",
        language: "English",
        lang: "en",
        source: upanishadsEnglish + "V%C3%A2gasaneyi-samhit%C3%A2-upanishad",
        note: "Max Müller, The Upanishads, Part I (1879), public-domain translation via Wikisource. Only the numbered text is included.",
      },
      {
        id: "sa",
        name: "Sanskrit · Kāṇva recension",
        language: "Sanskrit",
        lang: "sa",
        source: "https://sa.wikisource.org/wiki/ईशोपनिषत्",
        note: "Kāṇva recension in Devanagari from Sanskrit Wikisource, CC BY-SA 4.0. The numbered mantras are included.",
      },
    ],
  },
  {
    id: "japji",
    title: "Japji Sahib",
    native: "ਜਪੁਜੀ ਸਾਹਿਬ",
    tradition: "Sikhism",
    description:
      "The opening composition of the Guru Granth Sahib and a Sikh morning prayer.",
    count: "38 pauris",
    sectionLabel: "Pauri or passage",
    wholeSection: true,
    color: "copper",
    note: "Read the opening, all 38 pauris (stanzas), and the closing salok. The Gurmukhi follows the Shabad OS text of the Guru Granth Sahib, angs 1–8. The English uses Macauliffe’s historical 1909 translation.",
    editions: [
      {
        id: "en",
        name: "English · Max Arthur Macauliffe, 1909",
        language: "English",
        lang: "en",
        source:
          "https://en.wikisource.org/wiki/The_Sikh_Religion/Volume_1/Japji",
        note: "Max Arthur Macauliffe, The Sikh Religion, vol. 1 (1909). Public-domain translation via Wikisource. Footnotes are omitted.",
      },
      {
        id: "pa",
        name: "Gurmukhi · Shabad OS",
        language: "Gurmukhi",
        lang: "pa-Guru",
        source: "https://github.com/shabados/database",
        note: "Guru Granth Sahib, angs 1–8. Public-domain Gurbani transcription from Shabad OS via Nifkit, grouped by pauri.",
      },
    ],
  },
  {
    id: "kena-upanishad",
    title: "Kena Upanishad",
    native: "केनोपनिषत्",
    tradition: "Hinduism",
    description:
      "An inquiry into what gives the mind and senses their power, followed by a story about the gods and Brahman.",
    count: "4 khaṇḍas",
    color: "walnut",
    sectionLabel: "Khaṇḍa",
    verseLabel: "Passage",
    note: "The four khaṇḍas contain 35 numbered passages in these editions. The Sanskrit verses are in Devanagari. The English is Max Müller’s 1879 Talavakâra-upanishad translation.",
    editions: [
      {
        id: "en",
        name: "English · Max Müller, 1879",
        language: "English",
        lang: "en",
        source: upanishadsEnglish + "Talavak%C3%A2ra-upanishad",
        note: "Max Müller, The Upanishads, Part I (1879), public-domain translation via Wikisource. Only numbered passages are included.",
      },
      {
        id: "sa",
        name: "Sanskrit · Devanagari",
        language: "Sanskrit",
        lang: "sa",
        source:
          "https://moderntranslationproject.com/upanishads/kena/sanskrit/",
        note: "Public-domain Sanskrit passages from the Limaye and Vadekar text as transcribed by the Modern Translation Project. Commentary and modern translations are excluded.",
      },
    ],
  },
  {
    id: "quran",
    title: "Qur’an",
    native: "القرآن",
    tradition: "Islam",
    description:
      "The Qur’an in Arabic, with an English translation of its meanings.",
    count: "114 surahs",
    color: "walnut",
    note: "Arabic uses the Uthmani text distributed through AlQuran Cloud. English is Marmaduke Pickthall’s 1930 translation. Navigation follows surahs and ayahs.",
    editions: [
      {
        id: "en",
        name: "English · Marmaduke Pickthall, 1930",
        language: "English",
        lang: "en",
        source: "https://alquran.cloud/api",
        note: "The Meaning of the Glorious Koran (1930), Marmaduke Pickthall. Public-domain edition supplied by AlQuran Cloud.",
      },
      {
        id: "ar",
        name: "Arabic · Uthmani",
        language: "Arabic",
        lang: "ar",
        dir: "rtl",
        source: "https://tanzil.net",
        note: "Tanzil Quran Text © 2007–2021 Tanzil Project. CC BY 3.0 with verbatim-copy conditions. Text preserved as supplied by AlQuran Cloud. See tanzil.net for updates.",
      },
    ],
  },
  {
    id: "tao",
    title: "Tao Te Ching",
    native: "道德经",
    tradition: "Taoism",
    description:
      "Eighty-one short chapters on the Tao, virtue, and living in harmony.",
    count: "81 chapters",
    wholeSection: true,
    color: "maple",
    note: "The received Chinese text attributed to Laozi, in simplified Chinese characters. James Legge’s 1891 English translation. Historical editions and interpretations differ.",
    editions: [
      {
        id: "en",
        name: "English · James Legge, 1891",
        language: "English",
        lang: "en",
        source: "https://github.com/laozdao/TaoTeChing-Research/tree/main/text",
        note: "James Legge (1891), public domain. Digital transcription from TaoTeChing-Research.",
      },
      {
        id: "zh",
        name: "Classical Chinese · received text",
        language: "Chinese",
        lang: "zh-Hans",
        source: "https://github.com/laozdao/TaoTeChing-Research/tree/main/text",
        note: "Wang Bi received text, displayed in simplified characters. Public domain.",
      },
    ],
  },
  {
    id: "torah",
    title: "Torah",
    native: "תּוֹרָה",
    tradition: "Judaism",
    description:
      "The Five Books of Moses, in Hebrew with a Jewish English translation.",
    count: "5 books",
    color: "plum",
    note: "Genesis, Exodus, Leviticus, Numbers, and Deuteronomy. English uses the Jewish Publication Society’s 1917 translation. Chapter and verse navigation is provided; weekly parashah navigation is not yet included.",
    editions: [
      {
        id: "en",
        name: "English · Jewish Publication Society, 1917",
        language: "English",
        lang: "en",
        source: bibleSource,
        note: "Jewish Publication Society (1917). Public domain.",
      },
      {
        ...hebrew,
        name: "Hebrew · Westminster Leningrad Codex",
        language: "Hebrew",
      },
    ],
  },
];
export const findWork = (id: string) => works.find((w) => w.id === id);
export type Book = { name: string; chapters: string[] };
export type Chapter = { title: string; verses: { n: string; text: string }[] };
export type Place = {
  id: string;
  edition: string;
  book: number;
  chapter: number;
  verse: string;
  label: string;
};
export const placeUrl = (p: Place) =>
  `/read/${p.id}?edition=${p.edition}&book=${p.book}&chapter=${p.chapter}#verse-${p.verse}`;
