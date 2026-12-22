import Link from "next/link";
import { apiGet } from "@/lib/api-server";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import PackageCard from "@/components/package-card";
import ApiStatus from "@/components/api-status";

export const dynamic = "force-dynamic";

const HOW_IT_WORKS = [
  { step: "1", title: "Browse packages", text: "Explore catering packages with full menus and clear per-person prices." },
  { step: "2", title: "Send a booking request", text: "Tell the caterer your event date, location, guest count and needs." },
  { step: "3", title: "Caterer confirms", text: "The caterer accepts or declines your request at the fixed package price." },
  { step: "4", title: "Pay after the event", text: "Once the event is completed, pay the full amount online - no advance needed." },
];

const WHY_US = [
  { title: "Transparent pricing", text: "Fixed price per person. The total is calculated on the server, never negotiated." },
  { title: "Pay after service", text: "Your money is only due after the caterer marks your event as completed." },
  { title: "Verified caterers", text: "Every catering manager is authorized and reviewed by the platform admin." },
  { title: "Full menu details", text: "See every dish inside a package before you book - no surprises." },
];

export default async function Home() {
  const [packagesRes, categoriesRes, reviewsRes] = await Promise.all([
    apiGet("/api/packages?limit=6&sort=newest"),
    apiGet("/api/categories"),
    apiGet("/api/reviews?limit=6"),
  ]);

  const packages = packagesRes?.data || [];
  const categories = categoriesRes?.data || [];
  const reviews = reviewsRes?.data || [];

  return (
    <main>
      {/* Hero */}
      <section className="relative overflow-hidden bg-burgundy-deep text-white">
        <div className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-accent/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-primary blur-3xl" />
        <div className="relative mx-auto max-w-6xl px-6 py-24 sm:py-32">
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
              <Link href="/become-partner">Become a Catering Partner</Link>
            </Button>
          </div>
          <div className="mt-12">
            <ApiStatus />
          </div>
        </div>
      </section>

      {/* Featured packages */}
      <section className="mx-auto max-w-6xl px-6 py-20">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-3xl font-bold">Featured Packages</h2>
            <p className="mt-2 text-muted-foreground">Handpicked catering packages for your next event.</p>
          </div>
          <Button asChild variant="outline" className="hidden sm:inline-flex">
            <Link href="/packages">View all</Link>
          </Button>
        </div>

        {packages.length === 0 ? (
          <p className="mt-8 rounded-xl border border-dashed border-border p-10 text-center text-muted-foreground">
            No packages yet. Check back soon or become a catering partner.
          </p>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {packages.map((pkg) => (
              <PackageCard key={pkg._id} pkg={pkg} />
            ))}
          </div>
        )}
      </section>

      {/* Categories */}
      {categories.length > 0 && (
        <section className="bg-secondary/50 py-20">
          <div className="mx-auto max-w-6xl px-6">
            <h2 className="text-3xl font-bold">Popular Categories</h2>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
              {categories.slice(0, 5).map((cat) => (
                <Link key={cat._id} href={`/packages?category=${cat._id}`} className="group">
                  <Card className="overflow-hidden transition-shadow group-hover:shadow-md">
                    {cat.image && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={cat.image} alt={cat.name} className="h-32 w-full object-cover" />
                    )}
                    <CardContent className="p-4">
                      <h3 className="font-semibold">{cat.name}</h3>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {cat.packageCount} package{cat.packageCount === 1 ? "" : "s"}
                      </p>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* How CaterPro works */}
      <section className="mx-auto max-w-6xl px-6 py-20">
        <h2 className="text-center text-3xl font-bold">How CaterPro Works</h2>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {HOW_IT_WORKS.map((item) => (
            <Card key={item.step} className="p-6">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent font-bold text-accent-foreground">
                {item.step}
              </span>
              <h3 className="mt-4 font-semibold">{item.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{item.text}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Why choose us */}
      <section className="bg-burgundy-deep py-20 text-white">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="text-center text-3xl font-bold">Why Choose CaterPro</h2>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {WHY_US.map((item) => (
              <div key={item.title} className="glass rounded-xl p-6">
                <h3 className="font-semibold text-accent">{item.title}</h3>
                <p className="mt-2 text-sm text-white/75">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      {reviews.length > 0 && (
        <section className="mx-auto max-w-6xl px-6 py-20">
          <h2 className="text-center text-3xl font-bold">What Customers Say</h2>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {reviews.map((review) => (
              <Card key={review._id} className="p-6">
                <div className="text-accent">{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</div>
                <p className="mt-3 text-sm text-muted-foreground">"{review.comment}"</p>
                <p className="mt-4 text-sm font-semibold">
                  {review.customerName}
                  <span className="ml-2 font-normal text-muted-foreground">- {review.packageName}</span>
                </p>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-6 pb-24">
        <Card className="flex flex-col items-center gap-4 bg-primary p-10 text-center text-primary-foreground sm:flex-row sm:justify-between sm:text-left">
          <div>
            <h2 className="text-2xl font-bold">Planning an event?</h2>
            <p className="mt-1 text-primary-foreground/80">Find the perfect catering package in minutes.</p>
          </div>
          <Button asChild variant="accent" size="lg">
            <Link href="/packages">Browse Packages</Link>
          </Button>
        </Card>
      </section>
    </main>
  );
}
