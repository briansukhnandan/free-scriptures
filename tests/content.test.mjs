import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
const read = (p) =>
  JSON.parse(fs.readFileSync(`public/texts/${p}.json`, "utf8"));
const editions = {
  gita: ["en", "sa"],
  bible: ["en", "es", "catholic", "original", "grc"],
  dhammapada: ["en", "pli"],
  japji: ["en", "pa"],
  quran: ["en", "ar"],
  tao: ["en", "zh"],
  torah: ["en", "original"],
};
test("every indexed chapter exists with unique, nonempty numbered passages", () => {
  for (const [id, eds] of Object.entries(editions))
    for (const ed of eds) {
      const books = read(`${id}/${ed}`);
      assert.ok(books.length);
      books.forEach((b, bi) => {
        assert.ok(b.chapters.length);
        b.chapters.forEach((title, ci) => {
          const c = read(`${id}/${ed}/${bi + 1}-${ci + 1}`);
          assert.equal(c.title, title);
          assert.ok(c.verses.length);
          assert.equal(new Set(c.verses.map((v) => v.n)).size, c.verses.length);
          for (const v of c.verses) {
            assert.ok(v.text.trim());
            assert.ok(/^\d+$/.test(v.n));
          }
        });
      });
    }
});
test("complete canonical collection counts", () => {
  assert.equal(read("bible/en").length, 66);
  assert.equal(read("bible/grc").length, 27);
  assert.equal(read("bible/original").length, 39);
  assert.equal(read("torah/en").length, 5);
  assert.equal(read("quran/ar")[0].chapters.length, 114);
  assert.equal(read("gita/sa")[0].chapters.length, 18);
  assert.equal(read("tao/zh")[0].chapters.length, 81);
  assert.equal(read("dhammapada/pli")[0].chapters.length, 26);
  for (const [id, ed, expected] of [
    ["quran", "ar", 6236],
    ["quran", "en", 6236],
    ["gita", "en", 701],
    ["gita", "sa", 701],
    ["dhammapada", "en", 423],
    ["dhammapada", "pli", 423],
  ]) {
    let n = 0;
    read(`${id}/${ed}`)[0].chapters.forEach(
      (_, i) => (n += read(`${id}/${ed}/1-${i + 1}`).verses.length),
    );
    assert.equal(n, expected, `${id}/${ed}`);
  }
});
test("Tanzil notice preserved and source text is unchanged", () => {
  for (let c = 1; c <= 114; c++) {
    const chapter = read(`quran/ar/1-${c}`);
    assert.match(chapter.notice, /CHANGING IT IS NOT ALLOWED/);
    if (fs.existsSync("data/raw/quran-ar.json")) {
      const source = JSON.parse(
        fs.readFileSync("data/raw/quran-ar.json", "utf8"),
      ).data.surahs[c - 1];
      assert.deepEqual(
        chapter.verses.map((v) => v.text),
        source.ayahs.map((v) => v.text),
      );
    }
  }
});

test("both Japji Sahib editions contain the opening, all pauris, and the closing salok", () => {
  const sections = [
    "Opening",
    ...Array.from({ length: 38 }, (_, i) => `Pauri ${i + 1}`),
    "Closing salok",
  ];
  for (const edition of ["en", "pa"]) {
    assert.deepEqual(read(`japji/${edition}`)[0].chapters, sections);
    assert.equal(read(`japji/${edition}/1-40`).title, "Closing salok");
  }
  assert.match(read("japji/pa/1-1").verses[0].text, /^ੴ/);
  assert.match(read("japji/en/1-40").verses[0].text, /The air is the guru/);
});
