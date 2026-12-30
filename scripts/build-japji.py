"""Build the Japji Sahib editions from checked source snapshots (requires beautifulsoup4)."""

import hashlib
import json
import re
from pathlib import Path

from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "data" / "raw"
OUTPUT = ROOT / "public" / "texts" / "japji"
TITLE = "Japji Sahib"
ROMS = ("I II III IV V VI VII VIII IX X XI XII XIII XIV XV XVI XVII XVIII XIX XX "
        "XXI XXII XXIII XXIV XXV XXVI XXVII XXVIII XXIX XXX XXXI XXXII XXXIII "
        "XXXIV XXXV XXXVI XXXVII XXXVIII").split()
TITLES = ["Opening", *(f"Pauri {n}" for n in range(1, 39)), "Closing salok"]


def english_sections(html):
    source = BeautifulSoup(html, "html.parser").select_one(".prp-pages-output")
    sections = [[]]
    headings = []
    for node in source.find_all(["p", "div"], recursive=False):
        for note in node.select("sup, .pagenum, .ws-noexport"):
            note.decompose()
        for br in node.find_all("br"):
            br.replace_with("\x0b")
        raw = node.get_text().replace("\u200b", "").strip()
        if not raw or raw.startswith("DIVINE SERVICES BY"):
            continue
        if raw in ROMS or raw == "SLOK":
            headings.append(raw)
            sections.append([])
            continue
        if sections[-1] and 8 <= len(sections) - 1 <= 13 and re.match(r"^\d+ ", raw):
            # The page-199 footnotes run into the last three lines of Pauri 10.
            if len(sections) - 1 != 10 or "By hearing the Name the mind" not in raw:
                continue
            raw = raw[raw.index("By hearing the Name the mind"):]
        if 8 <= len(sections) - 1 <= 13:
            raw = re.sub(r" (?<!\d)[1-5](?=\s|$)", "", raw)
        sections[-1].append("\n".join(" ".join(line.split()) for line in raw.split("\x0b")))
    assert headings == [*ROMS, "SLOK"]
    return ["\n".join(section) for section in sections]


def gurmukhi_sections(raw):
    passages = json.loads(raw)["sections"][0]["verses"]
    ids = [str(item["n"]) for item in passages]
    assert ids[:3] == ["mool", "jap", "salok-1"] and ids[3:41] == [str(n) for n in range(1, 39)]
    assert len(ids) == 42 and ids[-1].startswith("salok")
    return ["\n".join(item["text"] for item in passages[:3]), *(item["text"] for item in passages[3:])]


def write_edition(edition, sections):
    assert len(sections) == len(TITLES) and all(section.strip() for section in sections)
    directory = OUTPUT / edition
    directory.mkdir(parents=True, exist_ok=True)
    output = {OUTPUT / f"{edition}.json": [{"name": TITLE, "chapters": TITLES}]}
    for index, (title, text) in enumerate(zip(TITLES, sections), 1):
        output[directory / f"1-{index}.json"] = {"title": title, "verses": [{"n": "1", "text": text}]}
    for path, data in output.items():
        path.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")


if __name__ == "__main__":
    checksums = json.loads((ROOT / "data" / "source-checksums.json").read_text())
    for name, edition, parser in [
        ("japji-en.html", "en", english_sections), ("japji-pa.json", "pa", gurmukhi_sections)
    ]:
        raw = (SOURCE / name).read_bytes()
        assert hashlib.sha256(raw).hexdigest() == checksums[name], f"Source changed: {name}"
        write_edition(edition, parser(raw.decode("utf-8")))
