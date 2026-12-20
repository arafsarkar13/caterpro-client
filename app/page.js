import Link from "next/link";
import { Button } from "@/components/ui/button";
import ApiStatus from "@/components/api-status";

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-burgundy-deep text-white">
      {/* soft saffron glows so the glass panels have something to blur */}
      <div className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-accent/40 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-primary blur-3xl" />

      <header className="relative mx-auto max-w-6xl px-6 pt-6">
        <nav className="glass flex items-center justify-between rounded-2xl px-5 py-3">
          <span className="text-xl font-bold" style={{ fontFamily: "var(--font-heading)" }}>
            Cater<span className="text-accent">Pro</span>
          </span>
          <div className="hidden gap-6 text-sm sm:flex">
            <Link href="/">Home</Link>
            <Link href="/packages">Catering Services</Link>
            <Link href="/about">About Us</Link>
            <Link href="/contact">Contact</Link>
          </div>
        </nav>
      </header>

      <section className="relative mx-auto max-w-6xl px-6 py-24 sm:py-32">
        <h1 className="max-w-3xl text-4xl font-bold leading-tight sm:text-6xl">
          Book the right caterer for your event, and pay only after the food is served.
        </h1>
        <p className="mt-6 max-w-xl text-lg text-white/85">
          Compare catering packages, see every menu item, and confirm your booking in one place.
        </p>
        <div className="mt-10 flex flex-wrap gap-4">
          <Button asChild variant="accent" size="lg">
            <Link href="/packages">Explore Catering Services</Link>
          </Button>
          <Button asChild variant="glass" size="lg">
            <Link href="/register">Become a Catering Partner</Link>
          </Button>
        </div>
        <div className="mt-12">
          <ApiStatus />
        </div>
      </section>
    </main>
  );
}
