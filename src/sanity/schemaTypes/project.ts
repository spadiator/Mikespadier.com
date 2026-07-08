import { defineType, defineField } from "sanity";
import { CaseIcon } from "@sanity/icons";

export const project = defineType({
  name: "project",
  title: "Work",
  type: "document",
  icon: CaseIcon,
  groups: [
    { name: "overview", title: "Overview", default: true },
    { name: "story", title: "Case Study" },
  ],
  fields: [
    defineField({
      name: "title",
      title: "Project / brand name",
      type: "string",
      group: "overview",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      group: "overview",
      options: { source: "title", maxLength: 96 },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "role",
      title: "Role",
      type: "string",
      description: "e.g. Chief Marketing Officer",
      group: "overview",
    }),
    defineField({
      name: "period",
      title: "Period",
      type: "string",
      description: "e.g. 2012–2021",
      group: "overview",
    }),
    defineField({
      name: "category",
      title: "Category",
      type: "string",
      group: "overview",
      options: {
        list: [
          { title: "Operating Role", value: "operating" },
          { title: "Fractional / Advisory", value: "advisory" },
          { title: "Agency", value: "agency" },
        ],
      },
    }),
    defineField({
      name: "summary",
      title: "Summary",
      type: "text",
      rows: 3,
      description: "One or two lines shown on cards and the work index.",
      group: "overview",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "coverImage",
      title: "Cover image",
      type: "image",
      options: { hotspot: true },
      group: "overview",
      fields: [{ name: "alt", type: "string", title: "Alt text" }],
    }),
    defineField({
      name: "url",
      title: "External link",
      type: "url",
      group: "overview",
    }),
    defineField({
      name: "featured",
      title: "Featured",
      type: "boolean",
      initialValue: false,
      group: "overview",
    }),
    defineField({
      name: "order",
      title: "Sort order",
      type: "number",
      description: "Lower numbers appear first.",
      group: "overview",
    }),
    defineField({
      name: "metrics",
      title: "Key results",
      type: "array",
      group: "story",
      of: [
        {
          type: "object",
          fields: [
            { name: "value", type: "string", title: "Value" },
            { name: "label", type: "string", title: "Label" },
          ],
          preview: { select: { title: "value", subtitle: "label" } },
        },
      ],
    }),
    defineField({
      name: "body",
      title: "Case study",
      type: "blockContent",
      group: "story",
    }),
  ],
  orderings: [
    {
      title: "Manual order",
      name: "orderAsc",
      by: [{ field: "order", direction: "asc" }],
    },
  ],
  preview: {
    select: { title: "title", subtitle: "role", media: "coverImage" },
  },
});
