import Link from "next/link";
import { notFound } from "next/navigation";
import { apiGet } from "@/lib/api-server";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import BookingForm from "@/components/booking-form";
import WishlistButton from "@/components/wishlist-button";

export const dynamic = "force-dynamic";

export default async function PackageDetailPage({ params }) {
  const { id } = await params;
  const res = await apiGet(`/api/packages/${id}`);
  if (!res?.data) notFound();

  const pkg = res.data;
  const reviewsRes = await apiGet(`/api/reviews/package/${id}`);
  const reviews = reviewsRes?.data || [];

  // group menu items by their food category for a tidy display
  const menuGroups = pkg.menuItems.reduce((groups, item) => {
    (groups[item.category] ||= []).push(item);
    return groups;
  }, {});

  const manager = pkg.manager;

  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      {/* Image gallery */}
      <div className="grid gap-4 sm:grid-cols-2">
        {pkg.images.map((image, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={i}
            src={image}
            alt={`${pkg.name} ${i + 1}`}
            className={`w-full rounded-xl object-cover ${i === 0 ? "h-80 sm:col-span-2" : "h-48"}`}
          />
        ))}
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-3">
        {/* Main info */}
        <div className="lg:col-span-2">
          <p className="text-sm font-semibold uppercase tracking-wide text-accent">
            {pkg.category?.name}
          </p>
          <h1 className="mt-2 text-3xl font-bold">{pkg.name}</h1>
          <p className="mt-4 leading-relaxed text-muted-foreground">{pkg.description}</p>

          {pkg.additionalInfo && (
            <div className="mt-6 rounded-xl bg-secondary/60 p-4 text-sm">
              <strong>Good to know:</strong> {pkg.additionalInfo}
            </div>
          )}

          {/* Menu grouped by category */}
          <h2 className="mt-10 text-2xl font-bold">What's Included</h2>
          <div className="mt-6 space-y-8">
            {Object.entries(menuGroups).map(([group, items]) => (
              <div key={group}>
                <h3 className="text-lg font-semibold text-primary">{group}</h3>
                <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                  {items.map((item, i) => (
                    <li key={i} className="rounded-lg border border-border p-3">
                      <p className="font-medium">{item.name}</p>
                      {item.description && (
                        <p className="mt-1 text-sm text-muted-foreground">{item.description}</p>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Reviews */}
          <h2 className="mt-10 text-2xl font-bold">Reviews</h2>
          {reviews.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">No reviews yet for this package.</p>
          ) : (
            <div className="mt-4 space-y-4">
              {reviews.map((review) => (
                <Card key={review._id}>
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold">{review.customerName}</p>
                      <span className="text-accent">{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</span>
                    </div>
                    <p className="mt-2 text-sm text-muted-foreground">"{review.comment}"</p>
                    <p className="mt-2 text-xs text-muted-foreground">
                      {new Date(review.createdAt).toLocaleDateString()}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Sidebar: price + booking + caterer */}
        <div className="space-y-6">
          <Card className="sticky top-24">
            <CardContent className="p-6">
              <p className="text-3xl font-bold text-primary">
                {pkg.pricePerPerson?.toLocaleString()} <span className="text-base font-normal text-muted-foreground">BDT / person</span>
              </p>
              <p className="mt-1 text-sm text-muted-foreground">Minimum {pkg.minGuests} guests</p>

              <div className="my-5 border-t border-border" />

              <div className="mb-4">
                <WishlistButton packageId={pkg._id} />
              </div>

              <BookingForm
                packageId={pkg._id}
                pricePerPerson={pkg.pricePerPerson}
                minGuests={pkg.minGuests}
              />
            </CardContent>
          </Card>

          {/* Caterer info */}
          {manager && (
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold">Catered by</h3>
                <div className="mt-3 flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full bg-primary font-bold text-primary-foreground">
                    {manager.image || manager.businessImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={manager.image || manager.businessImage} alt="" className="h-full w-full object-cover" />
                    ) : (
                      (manager.displayName || "C").charAt(0).toUpperCase()
                    )}
                  </span>
                  <div>
                    <p className="font-medium">{manager.displayName}</p>
                    {manager.businessName && (
                      <p className="text-sm text-muted-foreground">{manager.businessName}</p>
                    )}
                  </div>
                </div>
                {manager.contactNumber && (
                  <p className="mt-3 text-sm text-muted-foreground">{manager.contactNumber}</p>
                )}
                {manager.address && (
                  <p className="text-sm text-muted-foreground">{manager.address}</p>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <div className="mt-10">
        <Button asChild variant="outline">
          <Link href="/packages">← Back to all packages</Link>
        </Button>
      </div>
    </main>
  );
}
