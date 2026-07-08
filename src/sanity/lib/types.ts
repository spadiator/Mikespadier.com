import type { PortableTextBlock } from "@portabletext/react";
import type { Image } from "sanity";

export type Cta = { label?: string; href?: string };
export type Stat = { value?: string; label?: string };
export type Metric = { value?: string; label?: string };

export type NavItem = { label?: string; href?: string };
export type Social = { platform?: string; url?: string };

export type Settings = {
  title?: string;
  tagline?: string;
  nav?: NavItem[];
  ctaLabel?: string;
  ctaHref?: string;
  email?: string;
  socials?: Social[];
  footerNote?: string;
};

export type ProjectCard = {
  _id: string;
  title: string;
  slug: string;
  role?: string;
  period?: string;
  category?: string;
  summary?: string;
  url?: string;
  featured?: boolean;
  coverImage?: Image & { alt?: string };
  metrics?: Metric[];
};

export type Project = ProjectCard & {
  body?: PortableTextBlock[];
};

export type HomePage = {
  eyebrow?: string;
  heading?: string;
  subheading?: string;
  primaryCta?: Cta;
  secondaryCta?: Cta;
  portrait?: Image;
  introHeading?: string;
  introBody?: PortableTextBlock[];
  stats?: Stat[];
  featuredHeading?: string;
  featuredProjects?: ProjectCard[];
  clientsHeading?: string;
  clients?: string[];
  ctaHeading?: string;
  ctaBody?: string;
  ctaButton?: Cta;
};

export type ServicesPage = {
  eyebrow?: string;
  heading?: string;
  intro?: PortableTextBlock[];
  offeringsHeading?: string;
  offerings?: { title?: string; description?: string }[];
  processHeading?: string;
  process?: { title?: string; description?: string }[];
  faqHeading?: string;
  faq?: { question?: string; answer?: string }[];
  ctaHeading?: string;
  ctaBody?: string;
  ctaButton?: Cta;
};

export type AboutPage = {
  heading?: string;
  portrait?: Image;
  bio?: PortableTextBlock[];
  timelineHeading?: string;
  timeline?: { year?: string; title?: string; description?: string }[];
  ctaHeading?: string;
  ctaBody?: string;
  ctaButton?: Cta;
};
