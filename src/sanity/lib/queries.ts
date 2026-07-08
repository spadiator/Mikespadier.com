import { groq } from "next-sanity";

export const settingsQuery = groq`*[_type == "siteSettings"][0]{
  title,
  tagline,
  nav[]{label, href},
  ctaLabel,
  ctaHref,
  email,
  socials[]{platform, url},
  footerNote
}`;

const projectCardFields = groq`
  _id,
  title,
  "slug": slug.current,
  role,
  period,
  category,
  summary,
  url,
  featured,
  coverImage,
  metrics[]{value, label}
`;

export const homeQuery = groq`*[_type == "homePage"][0]{
  eyebrow,
  heading,
  subheading,
  primaryCta,
  secondaryCta,
  portrait,
  introHeading,
  introBody,
  stats[]{value, label},
  featuredHeading,
  "featuredProjects": featuredProjects[]->{${projectCardFields}},
  clientsHeading,
  clients,
  ctaHeading,
  ctaBody,
  ctaButton
}`;

export const projectsQuery = groq`*[_type == "project"] | order(order asc, period desc){
  ${projectCardFields}
}`;

export const projectSlugsQuery = groq`*[_type == "project" && defined(slug.current)][].slug.current`;

export const projectBySlugQuery = groq`*[_type == "project" && slug.current == $slug][0]{
  ${projectCardFields},
  body
}`;

export const servicesQuery = groq`*[_type == "servicesPage"][0]{
  eyebrow,
  heading,
  intro,
  offeringsHeading,
  offerings[]{title, description},
  processHeading,
  process[]{title, description},
  faqHeading,
  faq[]{question, answer},
  ctaHeading,
  ctaBody,
  ctaButton
}`;

export const aboutQuery = groq`*[_type == "aboutPage"][0]{
  heading,
  portrait,
  bio,
  timelineHeading,
  timeline[]{year, title, description},
  ctaHeading,
  ctaBody,
  ctaButton
}`;
