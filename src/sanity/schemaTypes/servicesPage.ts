import { defineType, defineField } from "sanity";
import { RocketIcon } from "@sanity/icons";

export const servicesPage = defineType({
  name: "servicesPage",
  title: "Fractional CMO Page",
  type: "document",
  icon: RocketIcon,
  groups: [
    { name: "hero", title: "Hero", default: true },
    { name: "offerings", title: "What's Included" },
    { name: "process", title: "Process" },
    { name: "faq", title: "FAQ" },
    { name: "cta", title: "Call to action" },
  ],
  fields: [
    defineField({
      name: "eyebrow",
      title: "Eyebrow",
      type: "string",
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
      name: "intro",
      title: "Intro",
      type: "blockContent",
      group: "hero",
    }),
    defineField({
      name: "offeringsHeading",
      title: "Section heading",
      type: "string",
      group: "offerings",
    }),
    defineField({
      name: "offerings",
      title: "Offerings",
      type: "array",
      group: "offerings",
      of: [
        {
          type: "object",
          fields: [
            { name: "title", type: "string", title: "Title" },
            { name: "description", type: "text", rows: 2, title: "Description" },
          ],
          preview: { select: { title: "title", subtitle: "description" } },
        },
      ],
    }),
    defineField({
      name: "processHeading",
      title: "Section heading",
      type: "string",
      group: "process",
    }),
    defineField({
      name: "process",
      title: "Process steps",
      type: "array",
      group: "process",
      of: [
        {
          type: "object",
          fields: [
            { name: "title", type: "string", title: "Step title" },
            { name: "description", type: "text", rows: 2, title: "Description" },
          ],
          preview: { select: { title: "title", subtitle: "description" } },
        },
      ],
    }),
    defineField({
      name: "faqHeading",
      title: "Section heading",
      type: "string",
      group: "faq",
    }),
    defineField({
      name: "faq",
      title: "FAQ",
      type: "array",
      group: "faq",
      of: [
        {
          type: "object",
          fields: [
            { name: "question", type: "string", title: "Question" },
            { name: "answer", type: "text", rows: 3, title: "Answer" },
          ],
          preview: { select: { title: "question" } },
        },
      ],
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
    prepare: () => ({ title: "Fractional CMO Page" }),
  },
});
