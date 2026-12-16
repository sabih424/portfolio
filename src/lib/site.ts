// One place for the site's address and contact links.
// Set NEXT_PUBLIC_SITE_URL in Vercel once the real domain is known.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://sabihkhalid.vercel.app").replace(/\/$/, "");

export const PERSON = {
  name: "Sabih Khalid",
  role: "Computer Engineering student at Toronto Metropolitan University",
  location: "Greater Toronto Area, Ontario",
  // Kept out of the public repo: set NEXT_PUBLIC_CONTACT_EMAIL in Vercel to show an email link.
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "",
  github: "https://github.com/sabih424",
  linkedin: "https://www.linkedin.com/in/sabih-khalid",
  availability: "Looking for a co-op or internship starting January 2027, in the GTA or remote.",
};

export const SITE_DESCRIPTION =
  "Sabih Khalid, Computer Engineering student at TMU. Backend, full-stack, ML and embedded projects, each with measured results and notes on how they were measured.";
