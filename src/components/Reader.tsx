"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  Copy,
  Minus,
  Plus,
} from "lucide-react";
import { Work, Book, Chapter, Place, placeUrl } from "@/lib/catalog";
import { saveProgress } from "@/lib/readingProgress";
const integer = (s: string | null) =>
  Math.max(1, Number.isSafeInteger(Number(s)) ? Number(s) : 1);
export default function Reader({ work }: { work: Work }) {
  const params = useSearchParams();
  const router = useRouter();
  const edition =
    work.editions.find((e) => e.id === params.get("edition")) ||
    work.editions[0];
  const book = integer(params.get("book"));
  const chapter = integer(params.get("chapter"));
  const [books, setBooks] = useState<Book[]>([]);
  const passageKey = `${work.id}/${edition.id}/${book}-${chapter}`;
  const [loaded, setLoaded] = useState<{ key: string; data: Chapter } | null>(
    null,
  );
  const data = loaded?.key === passageKey ? loaded.data : null;
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [size, setSize] = useState(21);
  const [status, setStatus] = useState("");
  const [marked, setMarked] = useState("");
  const passageRef = useRef<HTMLElement>(null);
  const currentPlace = useRef<Place | null>(null);
  const trackedScrollY = useRef(0);
  const verseLabel =
    work.verseLabel ?? (work.id === "quran" ? "Ayah" : "Verse");
  const wholeSection = work.wholeSection;
  const bookName = books[book - 1]?.name;
  const navigate = (b: number, c: number, e = edition.id) => {
    router.push(`/read/${work.id}?edition=${e}&book=${b}&chapter=${c}`);
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  const changeEdition = async (id: string) => {
    // Book order and chapter numbering can differ between editions.
    try {
      const response = await fetch(`/texts/${work.id}/${id}.json`);
      if (!response.ok) throw new Error("Edition unavailable");
      const target: Book[] = await response.json();
      const name = books[book - 1]?.name;
      const index = target.findIndex((candidate) => candidate.name === name);
      const targetBook = index < 0 ? 1 : index + 1;
      const targetChapter =
        index < 0 ? 1 : Math.min(chapter, target[index].chapters.length);
      navigate(targetBook, targetChapter, id);
    } catch {
      setStatus(
        "This edition could not be opened. Check your connection and try again.",
      );
    }
  };
  useEffect(() => {
    try {
      const n = Number(localStorage.getItem("sacred-size"));
      if (n >= 18 && n <= 32) setSize(n);
    } catch {}
  }, []);
  useEffect(() => {
    const ac = new AbortController();
    setLoaded(null);
    setError("");
    setBooks([]);
    setMarked("");
    setStatus("");
    currentPlace.current = null;
    (async () => {
      try {
        const index = await fetch(`/texts/${work.id}/${edition.id}.json`, {
          signal: ac.signal,
        });
        if (!index.ok) throw Error();
        const list: Book[] = await index.json();
        setBooks(list);
        if (!list[book - 1]?.chapters[chapter - 1]) {
          setError(
            "That passage is outside this edition. Choose a book and chapter, or start at the beginning.",
          );
          return;
        }
        const r = await fetch(
          `/texts/${work.id}/${edition.id}/${book}-${chapter}.json`,
          { signal: ac.signal },
        );
        if (!r.ok) throw Error();
        const d: Chapter = await r.json();
        setLoaded({ key: passageKey, data: d });
      } catch (e) {
        if (!ac.signal.aborted)
          setError(
            "We couldn’t open this passage. Check your connection and try again.",
          );
      }
    })();
    return () => ac.abort();
  }, [work.id, edition.id, book, chapter, passageKey, retry]);
  const save = useCallback(
    (verse: string, explicit = false) => {
      if (!data || !bookName) return;
      const label = [
        bookName !== work.title ? bookName : null,
        data.title,
        wholeSection ? null : `${verseLabel} ${verse}`,
      ]
        .filter(Boolean)
        .join(" · ");
      const place: Place = {
        id: work.id,
        edition: edition.id,
        book,
        chapter,
        verse,
        label,
      };
      trackedScrollY.current = window.scrollY;
      currentPlace.current = place;
      try {
        saveProgress(place);
        if (explicit) setStatus("Place saved on this device.");
      } catch {
        if (explicit)
          setStatus(
            "Device storage is unavailable. Copy the link to keep your place.",
          );
      }
      if (explicit) {
        setMarked(verse);
        history.replaceState(null, "", placeUrl(place));
      }
    },
    [
      book,
      bookName,
      chapter,
      data,
      edition.id,
      verseLabel,
      wholeSection,
      work.id,
      work.title,
    ],
  );

  useEffect(() => {
    const passage = passageRef.current;
    if (!data || !passage) return;
    const verses = Array.from(
      passage.querySelectorAll<HTMLElement>("[data-verse]"),
    );
    const followLink = () => {
      const target = verses.find((el) => `#${el.id}` === location.hash);
      target?.scrollIntoView({ block: "center", behavior: "instant" });
      save(target?.dataset.verse ?? data.verses[0].n);
    };
    followLink();

    const track = () => {
      if (trackedScrollY.current === window.scrollY || !passage.isConnected)
        return;
      trackedScrollY.current = window.scrollY;
      // Follow the text in the upper third of the screen, including on tall phones.
      const readingLine = window.innerHeight / 3;
      if (verses[0].getBoundingClientRect().top > readingLine) return;
      const atEnd =
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 2;
      const verse = atEnd
        ? verses.at(-1)
        : verses.find((el) => el.getBoundingClientRect().bottom > readingLine);
      const number = verse?.dataset.verse;
      if (number && number !== currentPlace.current?.verse) save(number);
    };
    window.addEventListener("scroll", track, { passive: true });
    window.addEventListener("pagehide", track);
    window.addEventListener("hashchange", followLink);
    return () => {
      window.removeEventListener("scroll", track);
      window.removeEventListener("pagehide", track);
      window.removeEventListener("hashchange", followLink);
    };
  }, [data, save]);

  const resize = (delta: number) => {
    const n = Math.max(18, Math.min(32, size + delta));
    setSize(n);
    try {
      localStorage.setItem("sacred-size", String(n));
    } catch {}
  };
  const copy = async () => {
    try {
      const place = currentPlace.current;
      const url = place
        ? new URL(placeUrl(place), location.origin).href
        : location.href;
      if (place) history.replaceState(null, "", url);
      await navigator.clipboard.writeText(url);
      setStatus("Reading link copied.");
    } catch {
      setStatus("Copy the address from your browser to share this passage.");
    }
  };
  const prev =
    chapter > 1
      ? [book, chapter - 1]
      : book > 1
        ? [book - 1, books[book - 2]?.chapters.length]
        : null;
  const next =
    chapter < (books[book - 1]?.chapters.length || 0)
      ? [book, chapter + 1]
      : book < books.length
        ? [book + 1, 1]
        : null;
  return (
    <main id="main" className="reader">
      <Link href="/" className="back-link">
        <ArrowLeft size={17} /> All texts
      </Link>
      <div className="reader-title">
        <div>
          <p className="eyebrow">{work.tradition}</p>
          <h1>{work.title}</h1>
        </div>
        <span className="reader-native" dir="auto">
          {work.native}
        </span>
      </div>
      <details className="edition-note">
        <summary>About this text & its editions</summary>
        <p>{work.note}</p>
        <p>
          {edition.note}{" "}
          <a href={edition.source} target="_blank" rel="noreferrer">
            View source ↗
          </a>
        </p>
      </details>
      <section className="reader-controls" aria-label="Reading controls">
        <label className="edition-select">
          Language & edition
          <select
            value={edition.id}
            onChange={(e) => changeEdition(e.target.value)}
          >
            {work.editions.map((e) => (
              <option value={e.id} key={e.id}>
                {e.name}
              </option>
            ))}
          </select>
        </label>
        {books.length > 1 && (
          <label>
            {work.bookLabel ?? "Book"}
            <select value={book} onChange={(e) => navigate(+e.target.value, 1)}>
              {books.map((b, i) => (
                <option value={i + 1} key={i}>
                  {b.name}
                </option>
              ))}
            </select>
          </label>
        )}
        {!!books[book - 1] && books[book - 1].chapters.length > 1 && (
          <label>
            {work.sectionLabel ?? (work.id === "quran" ? "Surah" : "Chapter")}
            <select
              value={chapter}
              onChange={(e) => navigate(book, +e.target.value)}
            >
              {books[book - 1]?.chapters.map((c, i) => (
                <option value={i + 1} key={i}>
                  {c}
                </option>
              ))}
            </select>
          </label>
        )}
      </section>
      <div className="reading-tools">
        <span>
          {edition.language}
          {edition.dir === "rtl" ? " · Right to left" : ""}
        </span>
        <div>
          {data && !wholeSection && (
            <label className="verse-jump">
              <span className="sr-only">
                Jump to {work.verseLabel?.toLowerCase() ?? "verse"}
              </span>
              <select
                aria-label={`Jump to ${work.verseLabel?.toLowerCase() ?? "verse"}`}
                value=""
                onChange={(e) => {
                  const n = e.target.value;
                  document
                    .getElementById(`verse-${n}`)
                    ?.scrollIntoView({ block: "start", behavior: "instant" });
                  save(n, true);
                }}
              >
                <option value="" disabled>
                  {verseLabel}
                </option>
                {data.verses.map((v) => (
                  <option key={v.n} value={v.n}>
                    {v.n}
                  </option>
                ))}
              </select>
            </label>
          )}
          <button
            className="icon-button"
            disabled={size <= 18}
            onClick={() => resize(-2)}
            aria-label="Smaller text"
          >
            <Minus size={17} />
          </button>
          <span aria-hidden="true">Aa</span>
          <button
            className="icon-button"
            disabled={size >= 32}
            onClick={() => resize(2)}
            aria-label="Larger text"
          >
            <Plus size={17} />
          </button>
          <button className="copy-button" onClick={copy}>
            <Copy size={16} /> Copy link
          </button>
        </div>
      </div>
      <p className="reader-status" role="status">
        {status}
      </p>
      {error ? (
        <div className="empty" role="alert">
          <h2>Let’s find your passage</h2>
          <p>{error}</p>
          <button onClick={() => setRetry(retry + 1)}>Try again</button>{" "}
          <button onClick={() => navigate(1, 1)}>Go to the beginning</button>
        </div>
      ) : !data ? (
        <p className="loading" role="status">
          Opening your text…
        </p>
      ) : (
        <>
          <article
            ref={passageRef}
            className="passage"
            style={{ fontSize: size }}
          >
            <header>
              <p className="eyebrow">{books[book - 1]?.name}</p>
              <h2>{data.title}</h2>
              <p className="edition-caption">{edition.name}</p>
            </header>
            <div lang={edition.lang} dir={edition.dir || "ltr"}>
              {data.verses.map((v) => (
                <section
                  className={`verse ${marked === v.n ? "marked" : ""}`}
                  data-verse={v.n}
                  id={`verse-${v.n}`}
                  key={v.n}
                >
                  {!wholeSection && (
                    <span
                      className="verse-number"
                      aria-label={`${verseLabel} ${v.n}`}
                    >
                      {v.n}
                    </span>
                  )}
                  <p>{v.text}</p>
                  <button
                    className="verse-save"
                    onClick={() => save(v.n, true)}
                    aria-label={`Save place at ${wholeSection ? data.title : `${verseLabel.toLowerCase()} ${v.n}`}`}
                    title="Save this place"
                  >
                    {marked === v.n ? (
                      <Check size={17} />
                    ) : (
                      <Bookmark size={17} />
                    )}
                  </button>
                </section>
              ))}
            </div>
          </article>
          {(prev || next) && (
            <nav className="chapter-nav" aria-label="Passage navigation">
              <button
                disabled={!prev}
                onClick={() => prev && navigate(prev[0], prev[1])}
              >
                <ArrowLeft size={18} /> Previous
              </button>
              <span>
                {chapter} of {books[book - 1]?.chapters.length}
              </span>
              <button
                disabled={!next}
                onClick={() => next && navigate(next[0], next[1])}
              >
                Next <ArrowRight size={18} />
              </button>
            </nav>
          )}
          <p className="source-credit">
            {edition.note}{" "}
            <a href={edition.source} target="_blank" rel="noreferrer">
              Text source ↗
            </a>
          </p>
          <p className="save-hint">
            Your place in this text is saved automatically on this device. Tap a
            bookmark beside a passage to save a precise link.
          </p>
        </>
      )}
    </main>
  );
}
