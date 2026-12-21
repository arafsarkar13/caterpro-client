import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";

// One catering package shown on the home page and the packages listing.
export default function PackageCard({ pkg }) {
  return (
    <Link href={`/packages/${pkg._id}`} className="group block">
      <Card className="overflow-hidden transition-shadow group-hover:shadow-md">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={pkg.images?.[0] || ""}
          alt={pkg.name}
          className="h-48 w-full object-cover"
        />
        <CardContent className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-accent">
            {pkg.category?.name || "Catering"}
          </p>
          <h3 className="mt-1 text-lg font-semibold leading-snug">{pkg.name}</h3>
          <div className="mt-3 flex items-center justify-between text-sm">
            <span className="font-bold text-primary">
              {pkg.pricePerPerson?.toLocaleString()} BDT <span className="font-normal text-muted-foreground">/ person</span>
            </span>
            <span className="text-muted-foreground">min {pkg.minGuests} guests</span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
