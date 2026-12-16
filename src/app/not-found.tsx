import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";

export default function NotFound() {
  return (
    <div className="page">
      <SiteHeader />
      <main id="main" className="case-head">
        <h1>Page not found</h1>
        <p className="summary">
          There is nothing at this address. <Link href="/">Go to the home page</Link> to see every project.
        </p>
      </main>
      <SiteFooter />
    </div>
  );
}
