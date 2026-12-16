import Image from "next/image";
import Link from "next/link";
import { Flow } from "@/components/Flow";
import { ConditionsProvider, ConditionsToggle, MeasureList } from "@/components/Measures";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { EXPERIENCE, PROJECTS } from "@/lib/projects";
import { PERSON, SITE_URL } from "@/lib/site";

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: PERSON.name,
  url: SITE_URL,
  ...(PERSON.email ? { email: `mailto:${PERSON.email}` } : {}),
  jobTitle: "Computer Engineering student",
  affiliation: { "@type": "CollegeOrUniversity", name: "Toronto Metropolitan University" },
  address: { "@type": "PostalAddress", addressRegion: "ON", addressCountry: "CA" },
  sameAs: [PERSON.github, PERSON.linkedin],
};

export default function Home() {
  return (
    <div className="page">
      <SiteHeader />
      <main id="main">
        <section className="hero" aria-labelledby="name">
          <h1 id="name">{PERSON.name}</h1>
          <p className="lede">
            I study Computer Engineering at Toronto Metropolitan University and build backends, machine learning services and
            firmware. Each number on this site has a note on how it was measured.
          </p>
          <p className="status">{PERSON.availability}</p>
        </section>

        <ConditionsProvider>
          <section id="work" className="section" aria-labelledby="work-title">
            <div className="section-head">
              <h2 id="work-title">Work</h2>
              <ConditionsToggle />
            </div>
            <ul className="work-list">
              {PROJECTS.map((p, i) => (
                <li key={p.slug} className="work-item">
                  <div>
                    <h3>
                      <Link href={`/work/${p.slug}`}>{p.name}</Link>
                    </h3>
                    <p className="kind">{p.kind}</p>
                    <p className="blurb">{p.summary.split(". ")[0]}.</p>
                    <MeasureList measures={p.measures.slice(0, 2)} compact />
                    <Link className="open" href={`/work/${p.slug}`}>
                      Read the {p.name} case study
                    </Link>
                  </div>
                  <div className="work-visual">
                    {p.image ? (
                      <figure className="shot">
                        <Image
                          src={p.image.src}
                          alt={p.image.alt}
                          width={p.image.width}
                          height={p.image.height}
                          sizes="(max-width: 52rem) 100vw, 40rem"
                          loading={i === 0 ? "eager" : "lazy"}
                        />
                      </figure>
                    ) : (
                      <Flow stages={p.flow} label={`${p.name} data path`} thumb />
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </ConditionsProvider>

        <section className="section" aria-labelledby="play-title">
          <div className="section-head">
            <h2 id="play-title">Playground</h2>
          </div>
          <div className="prose">
            <p>
              Two pieces of my projects, running in your browser. Build a sensor frame the way my STM32 firmware does and
              corrupt it one byte at a time, or import the same bank CSV twice and watch LedgerLite&apos;s duplicate check
              skip every row.
            </p>
            <p>
              <Link href="/playground">Open the playground</Link>
            </p>
          </div>
        </section>

        <section id="experience" className="section" aria-labelledby="exp-title">
          <div className="section-head">
            <h2 id="exp-title">Experience</h2>
          </div>
          <ul className="roles">
            {EXPERIENCE.map((r) => (
              <li key={r.org} className="role">
                <div>
                  <h3>{r.org}</h3>
                  <p className="when">
                    {r.role}
                    <br />
                    {r.when}, {r.where}
                  </p>
                </div>
                <ul>
                  {r.points.map((pt) => (
                    <li key={pt}>{pt}</li>
                  ))}
                </ul>
              </li>
            ))}
            <li className="role">
              <div>
                <h3>Toronto Metropolitan University</h3>
                <p className="when">
                  Bachelor of Engineering, Computer Engineering
                  <br />
                  Sep 2024 to Apr 2028
                </p>
              </div>
              <ul>
                <li>
                  Coursework includes Algorithms and Data Structures, Software Systems, Object-Oriented Analysis and Design,
                  and Discrete Mathematics.
                </li>
              </ul>
            </li>
          </ul>
        </section>

        <section id="contact" className="section" aria-labelledby="contact-title">
          <div className="section-head">
            <h2 id="contact-title">Contact</h2>
          </div>
          <div className="prose">
            <p>{PERSON.availability}</p>
            <p>
              {PERSON.email ? (
                <>
                  Email <a href={`mailto:${PERSON.email}`}>{PERSON.email}</a>, or find me on{" "}
                </>
              ) : (
                <>Find me on </>
              )}
              <a href={PERSON.linkedin}>LinkedIn</a> and <a href={PERSON.github}>GitHub</a>.
            </p>
          </div>
        </section>
      </main>
      <SiteFooter />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }} />
    </div>
  );
}
