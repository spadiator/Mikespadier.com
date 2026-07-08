import { Button, Spade } from "@/components/ui";

export default function NotFound() {
  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-24 text-center">
      <p className="text-6xl text-line">
        <Spade />
      </p>
      <h1 className="mt-6 text-3xl font-semibold tracking-tight sm:text-4xl">
        This page folded.
      </h1>
      <p className="mt-3 max-w-md text-muted">
        The page you're looking for doesn't exist or has moved.
      </p>
      <div className="mt-8">
        <Button href="/">Back home</Button>
      </div>
    </div>
  );
}
