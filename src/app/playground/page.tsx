import type { Metadata } from "next";
import Link from "next/link";
import { FrameBuilder } from "@/components/FrameBuilder";
import { ReimportDemo } from "@/components/ReimportDemo";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";

export const metadata: Metadata = {
  title: "Playground",
  description:
    "Two pieces of Sabih Khalid's projects running in the browser: the STM32 sensor frame with its CRC-16, and LedgerLite's duplicate check for re-imported bank files.",
  alternates: { canonical: "/playground" },
};

export default function Playground() {
  return (
    <div className="page">
      <SiteHeader current="playground" />
      <main id="main">
        <header className="case-head">
          <h1>Playground</h1>
          <p className="summary">
            Small pieces of my projects that run in your browser. The code here is ported from each project and checked
            against the same test data, so it behaves the same way. Read the full stories in the{" "}
            <Link href="/work/stm32-sensor-dashboard">STM32 dashboard</Link> and <Link href="/work/ledgerlite">LedgerLite</Link>{" "}
            case studies.
          </p>
        </header>
        <div className="showcase">
          <FrameBuilder />
          <ReimportDemo />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
