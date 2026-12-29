import Link from "next/link";
export default function NotFound() {
  return (
    <main id="main" className="prose">
      <h1>That text isn’t in the library.</h1>
      <p>Return to the collection to choose a text.</p>
      <Link className="primary" href="/">
        Browse all texts →
      </Link>
    </main>
  );
}
