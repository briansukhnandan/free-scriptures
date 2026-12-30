"""Build the Heart Sutra, Isha, Kena and Gathas assets from verified snapshots."""

import hashlib
import json
import re
from pathlib import Path

from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parents[1]
RAW = ROOT / "data/raw"
OUT = ROOT / "public/texts"
CHECKSUMS = json.loads((ROOT / "data/source-checksums.json").read_text())

GATHAS = [
    ("Ahunavaiti Gatha", range(28, 35), [11, 11, 11, 22, 16, 14, 15]),
    ("Ushtavaiti Gatha", range(43, 47), [16, 20, 11, 19]),
    ("Spentamainyush Gatha", range(47, 51), [6, 12, 12, 11]),
    ("Vohukhshathra Gatha", [51], [22]),
    ("Vahishtoishti Gatha", [53], [9]),
]


def read(name):
    raw = (RAW / name).read_bytes()
    assert hashlib.sha256(raw).hexdigest() == CHECKSUMS[name], f"Source changed: {name}"
    return BeautifulSoup(raw, "html.parser")


def clean(text):
    return " ".join(text.replace("\u200b", "").split())


def main_text(node):
    for annotation in node.select("sup, .pagenum, [typeof='mw:Extension/ref'], [data-footnote-ref]"):
        annotation.decompose()
    return clean(node.get_text())


def write_json(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")


def write_edition(work, edition, books, *, notice=None):
    index = []
    for book_number, (book, sections) in enumerate(books, 1):
        index.append({"name": book, "chapters": [title for title, _ in sections]})
        for section_number, (title, verses) in enumerate(sections, 1):
            assert all(text for text in verses.values()), (work, edition, title)
            chapter = {"title": title, "verses": [{"n": str(n), "text": text} for n, text in verses.items()]}
            if notice:
                chapter["notice"] = notice
            write_json(OUT / work / edition / f"{book_number}-{section_number}.json", chapter)
    write_json(OUT / work / f"{edition}.json", index)


def build_heart():
    sanskrit, english = [], []
    for line in read("heart-sutra.html").body.select("p:not(.Heading1, .Heading2)"):
        br = line.find("br")
        source = line.find("b", recursive=False)
        if not br or not source:
            continue
        base = main_text(source)
        translation = clean("".join(node.get_text() for node in br.next_siblings))
        if base and translation:
            sanskrit.append(base)
            english.append(translation)
    assert len(sanskrit) == len(english) == 32, len(sanskrit)
    assert sanskrit[0].startswith("Oṁ!") and sanskrit[-1].startswith("Iti Prajñā")
    source = "https://ancient-buddhist-texts.net/Texts-and-Translations/Short-Pieces-in-Sanskrit/Prajnaparamita-Hrdaya.htm"
    notice = ("Prajñāpāramitā-Hṛdayam, Sanskrit as edited by Edward Conze with adjustments by "
              "Ānandajoti Bhikkhu, and English by Ānandajoti Bhikkhu, Ancient Buddhist Texts. "
              f"{source} · CC BY-SA 3.0 · https://creativecommons.org/licenses/by-sa/3.0/ "
              "Interlinear text separated by language, with notes omitted.")
    for edition, lines in [("sa", sanskrit), ("en", english)]:
        write_edition("heart-sutra", edition, [("Heart Sutra", [("Short recension", {1: "\n".join(lines)})])], notice=notice)


def english_upanishad(source):
    section = {}
    sections = []
    for node in read(source).select_one(".prp-pages-output").find_all(["div", "p"], recursive=False):
        text = main_text(node)
        if node.name == "div" and re.search(r"Khanda\.", text):
            if section:
                sections.append(section)
                section = {}
        if node.name == "p" and (match := re.match(r"^(\d+)\.\s*(.+)", text)):
            number = int(match[1])
            assert number == len(section) + 1, (source, number, list(section))
            section[number] = match[2]
    return [*sections, section]


def build_upanishads():
    sanskrit = {}
    devanagari = str.maketrans("०१२३४५६७८९", "0123456789")
    for block in read("isha-sa.html").select_one(".mw-parser-output pre").get_text().split("\n\n"):
        if match := re.fullmatch(r"(.+?)\s*॥\s*([०-९]+)\s*॥", block.strip(), re.S):
            sanskrit[int(match[2].translate(devanagari))] = match[1].strip() + " ॥"
    english, = english_upanishad("isha-en.html")
    assert list(sanskrit) == list(english) == list(range(1, 19))
    notice = ("Sanskrit Wikisource contributors, ईशोपनिषत्. https://sa.wikisource.org/wiki/ईशोपनिषत् "
              "· CC BY-SA 4.0 · https://creativecommons.org/licenses/by-sa/4.0/ "
              "Numbered mantras extracted, standalone invocations omitted.")
    title = "Vājasaneyi Saṃhitā 40"
    for edition, verses in [("sa", sanskrit), ("en", english)]:
        write_edition("isha-upanishad", edition, [("Isha Upanishad", [(title, verses)])],
                      notice=notice if edition == "sa" else None)

    sanskrit_sections = []
    for chapter in range(1, 5):
        verses = {}
        for verse in read(f"kena-sa-{chapter}.html").select("main .verse > p:first-child"):
            label = verse.select_one("a.sec")
            major, number = map(int, label.get_text(strip=True).split("."))
            assert major == chapter and number == len(verses) + 1
            label.decompose()
            lines = [clean(line.get_text()) for line in verse.select("span.l")]
            verses[number] = re.sub(r"\s*॥\s*[०-९]+\s*॥$", "॥", "\n".join(lines))
        sanskrit_sections.append(verses)
    english_sections = english_upanishad("kena-en.html")
    assert list(map(len, sanskrit_sections)) == [9, 5, 12, 9]
    assert list(map(len, english_sections)) == [9, 5, 12, 9]
    for edition, sections in [("sa", sanskrit_sections), ("en", english_sections)]:
        book = [("Kena Upanishad", [(f"Khaṇḍa {n}", verses) for n, verses in enumerate(sections, 1)])]
        write_edition("kena-upanishad", edition, book)


def avestan_chapter(source, number, count):
    heading = source.select_one(f'[id^="Yasna_{number}:"]')
    verses = {}
    for node in heading.parent.next_siblings:
        if node.name == "div" and node.find("h2"):
            break
        if node.name != "p":
            continue
        match = re.match(fr"^{number}\.(\d+)\.\s*(.*)", clean(node.get_text()))
        if not match or int(match[1]) > count:
            continue
        text = match[2]
        # The electronic Yasna includes an immediate second recitation after these cues.
        text = re.split(r"\s*\((?:du\. bār|\.\.)", text, maxsplit=1)[0]
        # Digits are apparatus keys. Single periods in this transcription separate words.
        text = re.sub(r"\d+", "", text)
        text = clean(re.sub(r"(?<!\.)\.(?!\.)", " ", text))
        verses[int(match[1])] = text
    assert list(verses) == list(range(1, count + 1)), (number, list(verses))
    return verses


def mills_chapter(number):
    source = read(f"gathas-mills-{number}.html").select_one("div.contents")
    start = next(node for node in source.find_all(recursive=False)
                 if clean(node.get_text()).rstrip(".").lower() == "translation")
    verses = {}
    current = None
    preceding = None
    for node in start.find_next_siblings("p"):
        text = main_text(node).removeprefix("[paragraph continues]").strip()
        text = re.sub(r"\s+([,.;:!?])", r"\1", text)
        if not text or re.fullmatch(r"p\.\s*\d+", text):
            continue
        if number == 32 and current is None and "1. His " in text:
            text = "1. His " + text.split("1. His ", 1)[1]
        if number == 43:
            text = re.sub(r"^II\.", "11.", text)
        if number == 47:
            text = re.sub(r"^11\.", "1.", text)
        if number == 50 and text.startswith("Y. XLIX, 12."):
            preceding = text.removeprefix("Y. XLIX, 12.").strip()
            continue
        if number == 50:
            text = text.removeprefix("Y. L, ")
        match = re.match(r"^(\d+)\s*[.,]\s+(.+)", text)
        if match:
            current = int(match[1])
            assert current not in verses, (number, current)
            verses[current] = match[2]
        elif current:
            verses[current] += " " + text
    if number == 28:
        # Mills counts the liturgical preface as stanza 1. The Avestan edition starts with his stanza 2.
        verses = {n - 1: text for n, text in verses.items() if n > 1}
    return verses, preceding


def build_gathas():
    avestan_source = read("gathas-ae.html")
    english = {number: mills_chapter(number) for _, numbers, _ in GATHAS for number in numbers}
    # Mills prints Yasna 49.12 at the start of the following chapter.
    english[49][0][12] = english[50][1]
    notice = ("Multilingual Wikisource contributors, Avesta/Yasna, https://wikisource.org/wiki/Avesta/Yasna "
              "· CC BY-SA 4.0 · https://creativecommons.org/licenses/by-sa/4.0/ "
              "Numbered Gathic stanzas extracted, with apparatus keys and recitation repetitions omitted.")
    for edition in ("ae", "en"):
        books = []
        for name, numbers, counts in GATHAS:
            sections = []
            for number, count in zip(numbers, counts, strict=True):
                verses = avestan_chapter(avestan_source, number, count) if edition == "ae" else english[number][0]
                assert list(verses) == list(range(1, count + 1)), (number, list(verses))
                sections.append((f"Yasna {number}", verses))
            books.append((name, sections))
        write_edition("gathas", edition, books, notice=notice if edition == "ae" else None)


if __name__ == "__main__":
    build_heart()
    build_upanishads()
    build_gathas()
