import type { StructureResolver } from "sanity/structure";

/**
 * Desk structure: pin the singletons (settings + one-off pages) to the top,
 * and list the Work collection below.
 */
export const structure: StructureResolver = (S) =>
  S.list()
    .title("Content")
    .items([
      S.listItem()
        .title("Site Settings")
        .id("siteSettings")
        .child(
          S.document().schemaType("siteSettings").documentId("siteSettings")
        ),
      S.divider(),
      S.listItem()
        .title("Home Page")
        .id("homePage")
        .child(S.document().schemaType("homePage").documentId("homePage")),
      S.listItem()
        .title("Fractional CMO Page")
        .id("servicesPage")
        .child(
          S.document().schemaType("servicesPage").documentId("servicesPage")
        ),
      S.listItem()
        .title("About Page")
        .id("aboutPage")
        .child(S.document().schemaType("aboutPage").documentId("aboutPage")),
      S.divider(),
      S.documentTypeListItem("project").title("Work"),
    ]);
