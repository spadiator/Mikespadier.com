import {
  PortableText as PortableTextComponent,
  type PortableTextComponents,
} from "@portabletext/react";
import Image from "next/image";
import type { PortableTextBlock } from "@portabletext/react";

import { urlFor } from "@/sanity/lib/image";

const components: PortableTextComponents = {
  types: {
    image: ({ value }) => {
      if (!value?.asset) return null;
      return (
        <figure className="my-8">
          <Image
            src={urlFor(value).width(1400).fit("max").auto("format").url()}
            alt={value.alt || ""}
            width={1400}
            height={900}
            className="w-full rounded-lg"
          />
          {value.caption && (
            <figcaption className="mt-2 text-sm text-muted">
              {value.caption}
            </figcaption>
          )}
        </figure>
      );
    },
  },
  marks: {
    link: ({ value, children }) => {
      const href = value?.href || "#";
      const external = href.startsWith("http");
      return (
        <a
          href={href}
          target={external ? "_blank" : undefined}
          rel={external ? "noopener noreferrer" : undefined}
        >
          {children}
        </a>
      );
    },
  },
};

export function PortableText({ value }: { value: PortableTextBlock[] }) {
  return (
    <div className="prose-body">
      <PortableTextComponent value={value} components={components} />
    </div>
  );
}
