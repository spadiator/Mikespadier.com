import { defineType, defineField } from "sanity";
import { CogIcon } from "@sanity/icons";

export const siteSettings = defineType({
  name: "siteSettings",
  title: "Site Settings",
  type: "document",
  icon: CogIcon,
  groups: [
    { name: "general", title: "General", default: true },
    { name: "nav", title: "Navigation" },
    { name: "social", title: "Social & Contact" },
    { name: "seo", title: "SEO" },
  ],
  fields: [
    defineField({
      name: "title",
      title: "Site title",
      type: "string",
      group: "general",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "tagline",
      title: "Tagline",
      type: "string",
      description: "Short descriptor used in the header/footer.",
      group: "general",
    }),
    defineField({
      name: "nav",
      title: "Header navigation",
      type: "array",
      group: "nav",
      of: [
        {
          type: "object",
          fields: [
            { name: "label", type: "string", title: "Label" },
            { name: "href", type: "string", title: "Path (e.g. /work)" },
          ],
          preview: {
            select: { title: "label", subtitle: "href" },
          },
        },
      ],
    }),
    defineField({
      name: "ctaLabel",
      title: "Header button label",
      type: "string",
      group: "nav",
    }),
    defineField({
      name: "ctaHref",
      title: "Header button link",
      type: "string",
      group: "nav",
    }),
    defineField({
      name: "email",
      title: "Contact email",
      type: "string",
      group: "social",
    }),
    defineField({
      name: "socials",
      title: "Social links",
      type: "array",
      group: "social",
      of: [
        {
          type: "object",
          fields: [
            {
              name: "platform",
              type: "string",
              title: "Platform",
              options: {
                list: [
                  "LinkedIn",
                  "Instagram",
                  "YouTube",
                  "TikTok",
                  "X",
                  "Pinterest",
                ],
              },
            },
            { name: "url", type: "url", title: "URL" },
          ],
          preview: { select: { title: "platform", subtitle: "url" } },
        },
      ],
    }),
    defineField({
      name: "footerNote",
      title: "Footer note",
      type: "string",
      group: "general",
    }),
    defineField({
      name: "ogImage",
      title: "Default social share image",
      type: "image",
      group: "seo",
    }),
  ],
  preview: {
    prepare: () => ({ title: "Site Settings" }),
  },
});
