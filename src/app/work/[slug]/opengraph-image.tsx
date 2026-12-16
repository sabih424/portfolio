import { ogCard, OG_SIZE } from "@/lib/og";
import { getProject, PROJECTS } from "@/lib/projects";
import { PERSON } from "@/lib/site";

export const alt = "Project case study by Sabih Khalid with a measured result";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return PROJECTS.map((p) => ({ slug: p.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) return ogCard({ title: PERSON.name, line: "Project not found" });
  const m = p.measures[0];
  const note = m.conditions.length > 120 ? `${m.conditions.slice(0, m.conditions.lastIndexOf(" ", 117))}...` : m.conditions;
  return ogCard({ title: p.name, line: `${p.kind}. ${PERSON.name}`, value: m.value, label: m.label, note });
}
