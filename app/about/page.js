import { Card, CardContent } from "@/components/ui/card";

export const metadata = {
  title: "About Us | CaterPro",
  description: "Learn about CaterPro, the catering service management platform.",
};

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-4xl px-6 py-16">
      <h1 className="text-4xl font-bold">About CaterPro</h1>
      <p className="mt-6 text-lg leading-relaxed text-muted-foreground">
        CaterPro is a catering service management platform that connects customers with professional
        catering businesses. We believe great food should be easy to find, easy to book, and safe to pay for.
      </p>

      <div className="mt-10 grid gap-6 sm:grid-cols-3">
        <Card className="p-6">
          <h2 className="font-semibold">For Customers</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Browse verified catering packages, compare menus and prices, and pay only after your event is
            completed.
          </p>
        </Card>
        <Card className="p-6">
          <h2 className="font-semibold">For Caterers</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Register as a catering manager, publish packages with full menus, and manage every booking from
            request to payment.
          </p>
        </Card>
        <Card className="p-6">
          <h2 className="font-semibold">For Admins</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Oversee users, packages, bookings and transactions to keep the marketplace fair and reliable.
          </p>
        </Card>
      </div>

      <h2 className="mt-12 text-2xl font-bold">Our promise</h2>
      <ul className="mt-4 list-disc space-y-2 pl-6 text-muted-foreground">
        <li>Transparent, fixed pricing - no hidden negotiation.</li>
        <li>Pay-after-service model so customers never pay for undelivered events.</li>
        <li>Every transaction verified securely through a trusted payment gateway.</li>
        <li>Real package data powers our AI assistant - no invented prices or availability.</li>
      </ul>
    </main>
  );
}
