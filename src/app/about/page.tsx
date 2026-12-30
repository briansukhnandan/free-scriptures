import { works } from "@/lib/catalog";
import Link from "next/link";
export const metadata = { title: "Our approach & sources" };
export default function About() {
  return (
    <main id="main" className="prose">
      <p className="eyebrow">OUR APPROACH</p>
      <h1>
        A place to read.
        <br />
        Room for many traditions.
      </h1>
      <p>
        Free Scriptures is a free reading library for people practicing a faith,
        exploring a tradition, or simply looking for a text. No account,
        advertising, rankings, or recommended beliefs.
      </p>
      <p>
        The library is alphabetical. Every text receives the same space and the
        same reading tools. The initial collection is a beginning, not a claim
        that these works represent every community or everything a tradition
        reads.
      </p>
      <h2>Languages and editions</h2>
      <p>
        “Original language” means an identified edition in a language of the
        text’s transmission, not a claim to possess an original manuscript.
        Texts have histories, variants, and different canons. We name the
        editions and their limits so you can choose the one appropriate to your
        practice.
      </p>
      <p>
        Translations are attributed to their translators or publishers.
        Historical editions can use dated language. Spanish is included for the
        Bible to serve its many Spanish-speaking readers; the included
        Reina-Valera is a Protestant edition. Further translations and
        traditions will be added as complete, attributable editions become
        available.
      </p>
      <h2>Your place belongs to you</h2>
      <p>
        Your last passage in each text and your text size are stored in this
        browser using local storage. They are not sent to an account or shared
        across devices. Clearing browser data removes them. Private browsing or
        blocked storage may prevent saving; use “Copy link” or your browser’s
        bookmarks instead. The library’s “Forget saved place” button removes the
        reading position for that text.
      </p>
      <p>
        Every book and chapter has a link. Tap the bookmark beside a verse to
        add that verse to the address. Texts are served with this site; an
        internet connection is needed to open a new passage. This is not an
        offline application. Fonts may load from Google Fonts, with local system
        fonts as a fallback.
      </p>
      <h2>Texts and sources</h2>
      <p>
        The collection includes {works.length} works. The entries below identify
        where each edition comes from and which parts it contains.
      </p>
      {works.map((w) => (
        <section className="source-block" key={w.id}>
          <h3>
            <Link href={`/read/${w.id}`}>{w.title} ↗</Link>
          </h3>
          <p>{w.note}</p>
          <ul>
            {w.editions.map((e) => (
              <li key={e.id}>
                <a href={e.source}>{e.name}</a> — {e.note}
              </li>
            ))}
          </ul>
        </section>
      ))}
      <h2>Transcription and reuse</h2>
      <p>
        The Heart Sutra editions from Ancient Buddhist Texts are shared under{" "}
        <a href="https://creativecommons.org/licenses/by-sa/3.0/">
          CC BY-SA 3.0
        </a>
        . The Old Avestan Gathas and Sanskrit Isha Upanishad transcriptions from
        Wikisource are shared under{" "}
        <a href="https://creativecommons.org/licenses/by-sa/4.0/">
          CC BY-SA 4.0
        </a>
        .
      </p>
      <p>
        The underlying historical editions are public domain or openly licensed
        as identified above. Digital transcriptions can contain errors; this
        collection has structural checks, but has not received a complete
        scholarly or native-language review. The Gita transcription’s
        corrections are documented in{" "}
        <a href="https://github.com/chandra-79/gita-learner/blob/main/docs/TEXT.md">
          its source notes
        </a>
        . SuttaCentral’s Bilara texts are provided under{" "}
        <a href="https://suttacentral.net/licensing">CC0</a>. Source snapshots
        and checksums are recorded in the project.
      </p>
      <p>
        The Arabic text is credited to the{" "}
        <a href="https://tanzil.net">Tanzil Project</a>, © 2007–2021, under{" "}
        <a href="https://tanzil.net/docs/text_license">its text license</a>.
        Verbatim text is preserved, and the required notice accompanies each
        Arabic chapter file. Please consult Tanzil for updates.
      </p>
      <p>
        Copyright status can vary by jurisdiction. Source and edition
        information is provided so the collection can be maintained
        transparently.
      </p>
      <Link className="primary" href="/">
        Return to the Library →
      </Link>
    </main>
  );
}
