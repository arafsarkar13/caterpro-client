import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-xl flex-col items-center justify-center px-6 text-center">
      <p className="text-6xl font-bold text-accent" style={{ fontFamily: "var(--font-heading)" }}>404</p>
      <h1 className="mt-2 text-3xl font-bold text-primary">We couldn't find that page</h1>
      <p className="mt-4 text-muted-foreground">
        The link may be broken or the page may have moved.
      </p>
      <Button asChild className="mt-8">
        <Link href="/">Back to home</Link>
      </Button>
    </main>
  );
}
