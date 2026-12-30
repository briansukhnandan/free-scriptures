import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen } from "lucide-react";
import { Analytics } from "@vercel/analytics/next";
import MainNav from "@/components/MainNav";
import "./globals.css";
export const metadata: Metadata = {
  title: {
    default: "Free Scriptures — A place to read",
    template: "%s · Free Scriptures",
  },
  description:
    "A quiet, open library of religious texts. Read original-language editions and English translations, and return to where you left off.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <header className="header">
          <Link className="brand" href="/" aria-label="Free Scriptures home">
            <BookOpen size={25} strokeWidth={1.4} />
            <span>Free Scriptures</span>
          </Link>
          <MainNav />
        </header>
        {children}
        <footer>
          <Link className="footer-brand" href="/">
            Free Scriptures
          </Link>
          <span>
            <a href="https://briansukhnandan.xyz">See more of my work ↗</a>
          </span>
          <Link href="/about">Our approach & sources ↗</Link>
        </footer>
        {process.env.VERCEL_ENV === "production" && <Analytics />}
      </body>
    </html>
  );
}
