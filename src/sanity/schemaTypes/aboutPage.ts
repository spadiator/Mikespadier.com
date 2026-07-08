import { defineType, defineField } from "sanity";
import { UserIcon } from "@sanity/icons";

export const aboutPage = defineType({
  name: "aboutPage",
  title: "About Page",
  type: "document",
  icon: UserIcon,
  groups: [
    { name: "hero", title: "Hero", default: true },
    { name: "bio", title: "Bio" },
    { name: "timeline", title: "Timeline" },
    { name: "cta", title: "Call to action" },
  ],
  fields: [
    defineField({
      name: "heading",
      title: "Headline",
      type: "text",
      rows: 2,
      group: "hero",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "portrait",
      title: "Portrait",
      type: "image",
      options: { hotspot: true },
      group: "hero",
    }),
    defineField({
      name: "bio",
      title: "Bio",
      type: "blockContent",
      group: "bio",
    }),
    defineField({
      name: "timelineHeading",
      title: "Timeline heading",
      type: "string",
      group: "timeline",
    }),
    defineField({
      name: "timeline",
      title: "Timeline",
      type: "array",
      group: "timeline",
      of: [
        {
          type: "object",
          fields: [
            { name: "year", type: "string", title: "Year / range" },
            { name: "title", type: "string", title: "Title" },
            {
              name: "description",
              type: "text",
              rows: 2,
              title: "Description",
            },
          ],
          preview: { select: { title: "title", subtitle: "year" } },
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
    prepare: () => ({ title: "About Page" }),
  },
});
