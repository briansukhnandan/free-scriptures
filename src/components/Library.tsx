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
import { forgetProgress, readProgress } from "@/lib/readingProgress";

const allReligions = "All Religions";

export default function Library() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState(allReligions);
  const [saved, setSaved] = useState<Place[]>([]);
  const [resumeError, setResumeError] = useState("");
  useEffect(() => {
    const refresh = () => setSaved(readProgress());
    refresh();
    window.addEventListener("storage", refresh);
    window.addEventListener("pageshow", refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("pageshow", refresh);
    };
  }, []);
  const shown = works.filter(
    (w) =>
      (filter === allReligions || w.tradition === filter) &&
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
            Religious Texts: free &amp; available for all. No account needed.
          </p>
          <a href="#collection" className="primary">
            Find a text <ArrowRight size={18} />
          </a>
        </div>
        <div
          className="book-art"
          role="img"
          aria-label="An illustration of books standing together"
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
      {saved.length > 0 && (
        <section className="resume" aria-labelledby="resume-title">
          <h2 id="resume-title">Continue reading</h2>
          {resumeError && <p role="status">{resumeError}</p>}
          <ul>
            {saved.map((place) => {
              const title = findWork(place.id)?.title;
              return (
                <li key={place.id}>
                  <Link
                    href={placeUrl(place)}
                    aria-label={"Continue reading " + title}
                  >
                    <Bookmark size={20} strokeWidth={1.5} aria-hidden="true" />
                    <span>
                      <strong>{title}</strong>
                      <span className="resume-location">{place.label}</span>
                    </span>
                    <ArrowRight size={19} aria-hidden="true" />
                  </Link>
                  <button
                    className="icon-button"
                    aria-label={"Forget saved place in " + title}
                    onClick={() => {
                      try {
                        setSaved(forgetProgress(place.id));
                        setResumeError("");
                      } catch {
                        setResumeError("Couldn’t remove this saved place.");
                      }
                    }}
                  >
                    <X size={16} />
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}
      <section id="collection" className="collection">
        <div className="collection-heading">
          <div>
            <p className="eyebrow">THE COLLECTION</p>
            <h2>Where would you like to begin?</h2>
          </div>
          <span className="count">{works.length} texts · Listed A–Z</span>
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
              {[
                allReligions,
                ...Array.from(new Set(works.map((w) => w.tradition))).sort(),
              ].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="book-grid">
          {shown.map((w) => {
            const place = saved.find((entry) => entry.id === w.id);
            return (
              <Link
                href={place ? placeUrl(place) : `/read/${w.id}`}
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
                    {place ? "Resume" : "Read"} <ArrowRight size={17} />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
        {!shown.length && (
          <div className="empty">
            <h3>No texts found</h3>
            <p>Try a title like “Torah” or a tradition like “Buddhism”.</p>
            <button
              onClick={() => {
                setQuery("");
                setFilter(allReligions);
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
          <h3>Room for every religion</h3>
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
            Each text remembers your last passage on this device. Copy a link to
            open that passage elsewhere.
          </p>
        </div>
      </section>
    </main>
  );
}
