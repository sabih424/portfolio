import { ogCard, OG_SIZE } from "@/lib/og";
import { PERSON } from "@/lib/site";

export const alt = "Sabih Khalid, Computer Engineering student at TMU: projects with measured results";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogCard({
    title: PERSON.name,
    line: "Computer Engineering at TMU. Backends, machine learning services and firmware, each with measured results.",
    value: "5",
    label: "projects, each number with how it was measured",
  });
}
