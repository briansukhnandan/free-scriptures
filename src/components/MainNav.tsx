"use client";

import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";

export default function MainNav() {
  const segment = useSelectedLayoutSegment();

  return (
    <nav aria-label="Main navigation">
      <Link href="/" aria-current={segment === null ? "page" : undefined}>
        The library
      </Link>
      <Link
        href="/about"
        aria-current={segment === "about" ? "page" : undefined}
      >
        About
      </Link>
    </nav>
  );
}
