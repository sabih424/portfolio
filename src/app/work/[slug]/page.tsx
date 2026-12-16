import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Flow } from "@/components/Flow";
import { ConditionsProvider, ConditionsToggle, MeasureList } from "@/components/Measures";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { getProject, PROJECTS } from "@/lib/projects";

export function generateStaticParams() {
  return PROJECTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) return {};
  const description = `${p.summary.split(". ")[0]}.`;
  return {
    title: p.name,
    description,
    alternates: { canonical: `/work/${p.slug}` },
    openGraph: { title: p.name, description, url: `/work/${p.slug}`, type: "article" },
  };
}

export default async function CaseStudy({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) notFound();
  const index = PROJECTS.indexOf(p);
  const prev = PROJECTS[index - 1];
  const next = PROJECTS[index + 1];

  return (
    <div className="page">
      <SiteHeader current="work" />
      <main id="main">
        <header className="case-head">
          <Link className="back" href="/#work">
            All work
          </Link>
          <h1>{p.name}</h1>
          <p className="kind">{p.kind}</p>
          <p className="summary">{p.summary}</p>
          <ul className="stack" aria-label="Built with">
            {p.stack.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </header>

        <div className="showcase">
          {p.image ? (
            <figure className="shot">
              <Image src={p.image.src} alt={p.image.alt} width={p.image.width} height={p.image.height} sizes="(max-width: 76rem) 100vw, 70rem" preload />
              <figcaption>{p.image.caption}</figcaption>
            </figure>
          ) : (
            <Flow stages={p.flow} label={`${p.name} data path`} />
          )}
        </div>

        <ConditionsProvider>
          <section className="section" aria-labelledby="results">
            <div className="section-head">
              <h2 id="results">Results</h2>
              <ConditionsToggle />
            </div>
            <MeasureList measures={p.measures} />
          </section>
        </ConditionsProvider>

        {p.image ? (
          <section className="section" aria-labelledby="how">
            <div className="section-head">
              <h2 id="how">How it works</h2>
            </div>
            <Flow stages={p.flow} label={`${p.name} data path`} />
          </section>
        ) : null}

        <section className="section" aria-labelledby="decisions">
          <div className="section-head">
            <h2 id="decisions">Key decisions</h2>
          </div>
          <div className="decisions">
            {p.decisions.map((d) => (
              <article key={d.title}>
                <h3>{d.title}</h3>
                <p>{d.body}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="section" aria-labelledby="testing">
          <div className="section-head">
            <h2 id="testing">Testing</h2>
          </div>
          <p className="prose">{p.testing}</p>
        </section>

        <section className="section" aria-labelledby="limits">
          <div className="section-head">
            <h2 id="limits">Limits and lessons</h2>
          </div>
          <ul className="limits">
            {p.limits.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
        </section>

        {p.playground || p.repo ? (
          <div className="case-links section">
            {p.playground ? <Link href={p.playground.href}>{p.playground.label}</Link> : null}
            {p.repo ? <a href={p.repo}>Source on GitHub</a> : null}
          </div>
        ) : null}

        <nav className="pager" aria-label="More projects">
          {prev ? (
            <Link href={`/work/${prev.slug}`}>
              <span>Previous</span>
              {prev.name}
            </Link>
          ) : null}
          {next ? (
            <Link className="next" href={`/work/${next.slug}`}>
              <span>Next</span>
              {next.name}
            </Link>
          ) : null}
        </nav>
      </main>
      <SiteFooter />
    </div>
  );
}
