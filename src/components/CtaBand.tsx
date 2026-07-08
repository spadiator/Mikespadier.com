import { Button } from "./ui";
import type { Cta } from "@/sanity/lib/types";

export function CtaBand({
  heading,
  body,
  button,
}: {
  heading?: string;
  body?: string;
  button?: Cta;
}) {
  const label = button?.label || "Book an intro call";
  const href = button?.href || "mailto:hello@mikespadier.com";
  return (
    <section className="bg-ink text-paper">
      <div className="container-page py-20 text-center">
        <h2 className="mx-auto max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
          {heading || "Let's build a brand worth following."}
        </h2>
        {body && (
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-paper/70">
            {body}
          </p>
        )}
        <div className="mt-8">
          <Button
            href={href}
            className="!bg-paper !text-ink hover:!bg-accent hover:!text-paper"
          >
            {label}
          </Button>
        </div>
      </div>
    </section>
  );
}
