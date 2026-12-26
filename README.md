# Sabih Khalid: portfolio

[![CI](https://github.com/sabih424/portfolio/actions/workflows/ci.yml/badge.svg)](https://github.com/sabih424/portfolio/actions/workflows/ci.yml)

Personal site built with Next.js 16 (App Router), plain CSS and no UI library. It shows five projects as case studies.
Each measured number has a "How it was measured" note, and one switch opens every note on the page. The playground
runs two pieces of the projects in the browser.

## Run it

```powershell
npm install
```

```powershell
npm run dev
```

Open http://localhost:3000.

## Check it

```powershell
npm test
```

```powershell
npm run build
```

`npm test` runs 25 Vitest tests on the code ported from the projects. The STM32 frame encoder must reproduce the
firmware's golden frame byte for byte, every single-bit flip must fail the CRC check, and the LedgerLite amount parser
and re-import keys must behave like the Java originals.

## Where things live

| What | File |
|---|---|
| Name, links, site address | `src/lib/site.ts` (contact email comes from `NEXT_PUBLIC_CONTACT_EMAIL`) |
| Project text, numbers and their conditions | `src/lib/projects.ts` |
| Colors, type scale, layout | `src/app/globals.css` |
| Link preview images (og:image) | `src/app/opengraph-image.tsx`, `src/app/work/[slug]/opengraph-image.tsx` |
| SEO | `src/app/sitemap.ts`, `src/app/robots.ts`, metadata in each page |
| Playground | `src/components/FrameBuilder.tsx`, `src/components/ReimportDemo.tsx` |

Every number in `projects.ts` comes from the project's results file or my own notes. Keep each number's conditions
when you edit it.

## Deploy on Vercel

1. Push this folder to a new GitHub repository.
2. Import the repository at vercel.com/new. The defaults work.
3. Once the site has its address, set `NEXT_PUBLIC_SITE_URL` (for example `https://your-domain.com`) under
   Settings > Environment Variables, then redeploy. The sitemap, canonical links and link previews use it.
   Until it's set they point to `https://sabihkhalid.vercel.app`.
   Set `NEXT_PUBLIC_CONTACT_EMAIL` there too if you want an email link on the site; it is kept out of this repo.
4. To link a project's code, make its repository public and add `repo: "https://github.com/..."` to that project
   in `projects.ts`. A "Source on GitHub" link appears on its page.

## License

Code is MIT (see [LICENSE](LICENSE)). The writing and images about my projects are mine; please do not reuse them as your own.
