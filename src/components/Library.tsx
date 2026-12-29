"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bookmark,
  Search,
  BookOpen,
  Languages,
  History,
  X,
} from "lucide-react";
import { works, Place, placeUrl, findWork } from "@/lib/catalog";
export default function Library() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All traditions");
  const [saved, setSaved] = useState<Place | null>(null);
  useEffect(() => {
    try {
      const p = JSON.parse(localStorage.getItem("sacred-place") || "null");
      if (
        p &&
        findWork(p.id)?.editions.some((e) => e.id === p.edition) &&
        Number.isInteger(p.book) &&
        Number.isInteger(p.chapter)
      )
        setSaved(p);
    } catch {}
  }, []);
  const shown = works.filter(
    (w) =>
      (filter === "All traditions" || w.tradition === filter) &&
      `${w.title} ${w.native} ${w.tradition} ${w.id} ${w.id === "quran" ? "quran koran qur an" : ""}`
        .toLowerCase()
        .includes(query.toLowerCase().trim()),
  );
  return (
    <main id="main" className="library">
      <section className="hero">
        <div className="hero-copy">
          <h1>
            Words carried
            <br />
            through <em>generations.</em>
          </h1>
          <p className="intro">
            Sacred Texts: free &amp; available for all. No account needed.
          </p>
          <a href="#collection" className="primary">
            Find a text <ArrowRight size={18} />
          </a>
        </div>
        <div
          className="book-art"
          role="img"
          aria-label="An illustration of six books standing together"
        >
          <div className="book-shelf">
            {works.map((work, i) => (
              <div className={`spine spine-${i} ${work.color}`} key={work.id}>
                <span className="spine-lines" />
                <span className="spine-title">{work.title}</span>
                <span className="spine-mark">✦</span>
              </div>
            ))}
          </div>
          <div className="shelf-line" />
        </div>
      </section>
      {saved && (
        <section className="resume" aria-label="Continue reading">
          <Bookmark size={24} strokeWidth={1.5} />
          <div>
            <p className="eyebrow">YOUR PLACE IS KEPT</p>
            <h2>
              {saved.title} <span>· {saved.label}</span>
            </h2>
          </div>
          <Link href={placeUrl(saved)}>
            Continue reading <ArrowRight size={19} />
          </Link>
          <button
            className="icon-button"
            aria-label="Forget saved place"
            onClick={() => {
              try {
                localStorage.removeItem("sacred-place");
              } catch {}
              setSaved(null);
            }}
          >
            <X size={16} />
          </button>
        </section>
      )}
      <section id="collection" className="collection">
        <div className="collection-heading">
          <div>
            <p className="eyebrow">THE COLLECTION</p>
            <h2>Where would you like to begin?</h2>
          </div>
          <span className="count">6 texts · Listed A–Z</span>
        </div>
        <div className="library-tools">
          <label className="search">
            <Search size={20} />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Find a text or tradition"
              aria-label="Find a text or tradition"
            />
          </label>
          <label className="filter-label">
            <span className="sr-only">Filter by tradition</span>
            <select value={filter} onChange={(e) => setFilter(e.target.value)}>
              {["All traditions", ...works.map((w) => w.tradition).sort()].map(
                (t) => (
                  <option key={t}>{t}</option>
                ),
              )}
            </select>
          </label>
        </div>
        <div className="book-grid">
          {shown.map((w, i) => (
            <Link
              href={`/read/${w.id}`}
              className={`book-card ${w.color}`}
              key={w.id}
            >
              <div className="card-top">
                <span className="tradition">{w.tradition}</span>
                <span className="catalog-number">
                  {String(works.indexOf(w) + 1).padStart(2, "0")}
                </span>
              </div>
              <div className="card-title">
                <h3>{w.title}</h3>
                <span className="native" dir="auto">
                  {w.native}
                </span>
              </div>
              <p>{w.description}</p>
              <div className="card-languages">
                {[...new Set(w.editions.map((e) => e.language))].join(" · ")}
              </div>
              <div className="card-bottom">
                <span>{w.count}</span>
                <span>
                  Read <ArrowRight size={17} />
                </span>
              </div>
            </Link>
          ))}
        </div>
        {!shown.length && (
          <div className="empty">
            <h3>No texts found</h3>
            <p>Try a title like “Torah” or a tradition like “Buddhism”.</p>
            <button
              onClick={() => {
                setQuery("");
                setFilter("All traditions");
              }}
            >
              Show all texts
            </button>
          </div>
        )}
      </section>
      <section className="principles">
        <div>
          <BookOpen />
          <h3>Room for every tradition</h3>
          <p>
            No rankings or recommendations. Each text has an equal place in the
            library.
          </p>
        </div>
        <div>
          <Languages />
          <h3>Read across languages</h3>
          <p>
            Original-language editions and attributed translations, with sources
            always in reach.
          </p>
        </div>
        <div>
          <History />
          <h3>Come back to your place</h3>
          <p>
            Your last passage stays on this device. A reading link lets you take
            it elsewhere.
          </p>
        </div>
      </section>
    </main>
  );
}
