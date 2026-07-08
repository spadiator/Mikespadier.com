import { defineType, defineField } from "sanity";
import { HomeIcon } from "@sanity/icons";

export const homePage = defineType({
  name: "homePage",
  title: "Home Page",
  type: "document",
  icon: HomeIcon,
  groups: [
    { name: "hero", title: "Hero", default: true },
    { name: "intro", title: "Intro" },
    { name: "work", title: "Featured Work" },
    { name: "clients", title: "Clients" },
    { name: "cta", title: "Call to action" },
  ],
  fields: [
    defineField({
      name: "eyebrow",
      title: "Eyebrow",
      type: "string",
      description: "Small line above the headline, e.g. 'Fractional CMO'.",
      group: "hero",
    }),
    defineField({
      name: "heading",
      title: "Headline",
      type: "text",
      rows: 2,
      group: "hero",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "subheading",
      title: "Subhead",
      type: "text",
      rows: 3,
      group: "hero",
    }),
    defineField({
      name: "primaryCta",
      title: "Primary button",
      type: "object",
      group: "hero",
      fields: [
        { name: "label", type: "string" },
        { name: "href", type: "string" },
      ],
    }),
    defineField({
      name: "secondaryCta",
      title: "Secondary button",
      type: "object",
      group: "hero",
      fields: [
        { name: "label", type: "string" },
        { name: "href", type: "string" },
      ],
    }),
    defineField({
      name: "portrait",
      title: "Portrait / hero image",
      type: "image",
      options: { hotspot: true },
      group: "hero",
    }),
    defineField({
      name: "introHeading",
      title: "Intro heading",
      type: "string",
      group: "intro",
    }),
    defineField({
      name: "introBody",
      title: "Intro body",
      type: "blockContent",
      group: "intro",
    }),
    defineField({
      name: "stats",
      title: "Stats",
      type: "array",
      group: "intro",
      of: [
        {
          type: "object",
          fields: [
            { name: "value", type: "string", title: "Value (e.g. 20+ yrs)" },
            { name: "label", type: "string", title: "Label" },
          ],
          preview: { select: { title: "value", subtitle: "label" } },
        },
      ],
    }),
    defineField({
      name: "featuredHeading",
      title: "Featured work heading",
      type: "string",
      group: "work",
    }),
    defineField({
      name: "featuredProjects",
      title: "Featured projects",
      type: "array",
      group: "work",
      of: [{ type: "reference", to: [{ type: "project" }] }],
      validation: (rule) => rule.max(6),
    }),
    defineField({
      name: "clientsHeading",
      title: "Clients heading",
      type: "string",
      group: "clients",
    }),
    defineField({
      name: "clients",
      title: "Client / brand names",
      type: "array",
      group: "clients",
      of: [{ type: "string" }],
      options: { layout: "tags" },
    }),
    defineField({
      name: "ctaHeading",
      title: "CTA heading",
      type: "string",
      group: "cta",
    }),
    defineField({
      name: "ctaBody",
      title: "CTA body",
      type: "text",
      rows: 2,
      group: "cta",
    }),
    defineField({
      name: "ctaButton",
      title: "CTA button",
      type: "object",
      group: "cta",
      fields: [
        { name: "label", type: "string" },
        { name: "href", type: "string" },
      ],
    }),
  ],
  preview: {
    prepare: () => ({ title: "Home Page" }),
  },
});
