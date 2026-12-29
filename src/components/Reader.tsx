"use client";
import { useEffect, useState } from "react";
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
  const [data, setData] = useState<Chapter | null>(null);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [size, setSize] = useState(21);
  const [status, setStatus] = useState("");
  const [marked, setMarked] = useState("");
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
    setData(null);
    setError("");
    setBooks([]);
    setMarked("");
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
        setData(d);
      } catch (e) {
        if (!ac.signal.aborted)
          setError(
            "We couldn’t open this passage. Check your connection and try again.",
          );
      }
    })();
    return () => ac.abort();
  }, [work.id, edition.id, book, chapter, retry]);
  const save = (verse: string, explicit = false) => {
    if (!data) return;
    const p: Place = {
      id: work.id,
      edition: edition.id,
      book,
      chapter,
      verse,
      title: work.title,
      label: `${books[book - 1]?.name} · ${data.title}${work.id === "tao" ? "" : ` · ${verse}`}`,
    };
    try {
      localStorage.setItem("sacred-place", JSON.stringify(p));
      if (explicit) setStatus("Place saved on this device.");
    } catch {
      if (explicit)
        setStatus(
          "Device storage is unavailable. Copy the link to keep your place.",
        );
    }
    if (explicit) {
      setMarked(verse);
      history.replaceState(null, "", placeUrl(p));
    }
  };
  useEffect(() => {
    if (!data) return;
    const hash = location.hash.startsWith("#verse-")
      ? location.hash.slice(7)
      : "";
    const target = data.verses.some((v) => v.n === hash)
      ? hash
      : data.verses[0].n;
    const timer = setTimeout(() => {
      if (location.hash)
        document
          .getElementById(`verse-${target}`)
          ?.scrollIntoView({ block: "center" });
      save(target);
    }, 100);
    let active = false;
    let scrolling: ReturnType<typeof setTimeout>;
    const enable = setTimeout(() => {
      active = true;
    }, 500);
    const track = () => {
      if (!active) return;
      clearTimeout(scrolling);
      scrolling = setTimeout(() => {
        const els = Array.from(document.querySelectorAll("[data-verse]"));
        const el = els.find((el) => el.getBoundingClientRect().bottom > 100);
        if (el) save(el.getAttribute("data-verse") || target);
      }, 180);
    };
    window.addEventListener("scroll", track, { passive: true });
    return () => {
      clearTimeout(timer);
      clearTimeout(enable);
      clearTimeout(scrolling);
      window.removeEventListener("scroll", track);
    }; /* data changes with the passage */
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);
  const resize = (delta: number) => {
    const n = Math.max(18, Math.min(32, size + delta));
    setSize(n);
    try {
      localStorage.setItem("sacred-size", String(n));
    } catch {}
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(location.href);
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
            Book
            <select value={book} onChange={(e) => navigate(+e.target.value, 1)}>
              {books.map((b, i) => (
                <option value={i + 1} key={i}>
                  {b.name}
                </option>
              ))}
            </select>
          </label>
        )}
        <label>
          {work.id === "quran" ? "Surah" : "Chapter"}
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
      </section>
      <div className="reading-tools">
        <span>
          {edition.language}
          {edition.dir === "rtl" ? " · Right to left" : ""}
        </span>
        <div>
          {data && work.id !== "tao" && (
            <label className="verse-jump">
              <span className="sr-only">Jump to verse</span>
              <select
                aria-label="Jump to verse"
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
                  {work.id === "quran" ? "Ayah" : "Verse"}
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
          <article className="passage" style={{ fontSize: size }}>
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
                  <span
                    className="verse-number"
                    aria-label={`${work.id === "quran" ? "Ayah" : "Verse"} ${v.n}`}
                  >
                    {v.n}
                  </span>
                  <p>{v.text}</p>
                  <button
                    className="verse-save"
                    onClick={() => save(v.n, true)}
                    aria-label={`Save place at ${work.id === "quran" ? "ayah" : "verse"} ${v.n}`}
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
          <p className="source-credit">
            {edition.note}{" "}
            <a href={edition.source} target="_blank" rel="noreferrer">
              Text source ↗
            </a>
          </p>
          <p className="save-hint">
            Your place is kept automatically on this device. Tap a bookmark
            beside a passage to save a precise link.
          </p>
        </>
      )}
    </main>
  );
}
