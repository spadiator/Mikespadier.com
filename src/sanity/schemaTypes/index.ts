import type { SchemaTypeDefinition } from "sanity";

import { blockContent } from "./blockContent";
import { siteSettings } from "./siteSettings";
import { homePage } from "./homePage";
import { servicesPage } from "./servicesPage";
import { aboutPage } from "./aboutPage";
import { project } from "./project";

export const schema: { types: SchemaTypeDefinition[] } = {
  types: [
    // objects
    blockContent,
    // singletons
    siteSettings,
    homePage,
    servicesPage,
    aboutPage,
    // collections
    project,
  ],
};
