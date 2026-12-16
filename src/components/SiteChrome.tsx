import Link from "next/link";
import { PERSON } from "@/lib/site";

export function SiteHeader({ current }: { current?: "work" | "playground" }) {
  return (
    <header className="site-header">
      <Link className="home" href="/">
        {PERSON.name}
      </Link>
      <nav aria-label="Main">
        <ul>
          <li>
            <Link href="/#work" aria-current={current === "work" ? "page" : undefined}>
              Work
            </Link>
          </li>
          <li>
            <Link href="/playground" aria-current={current === "playground" ? "page" : undefined}>
              Playground
            </Link>
          </li>
          <li>
            <Link href="/#experience">Experience</Link>
          </li>
          <li>
            <a href={PERSON.github}>GitHub</a>
          </li>
          <li>
            <a href={PERSON.linkedin}>LinkedIn</a>
          </li>
          {PERSON.email ? (
            <li>
              <a href={`mailto:${PERSON.email}`}>Email</a>
            </li>
          ) : null}
        </ul>
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <p>
        {PERSON.name}, {PERSON.location}
      </p>
      {PERSON.email ? (
        <p>
          <a href={`mailto:${PERSON.email}`}>{PERSON.email}</a>
        </p>
      ) : null}
    </footer>
  );
}
