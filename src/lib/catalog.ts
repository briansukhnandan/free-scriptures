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
    id: "japji",
    title: "Japji Sahib",
    native: "ਜਪੁਜੀ ਸਾਹਿਬ",
    tradition: "Sikhism",
    description:
      "The opening composition of the Guru Granth Sahib and a Sikh morning prayer.",
    count: "38 pauris",
    sectionLabel: "Pauri or passage",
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
