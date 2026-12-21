import { Card, CardContent } from "@/components/ui/card";

export const metadata = {
  title: "Contact Us | CaterPro",
  description: "Get in touch with the CaterPro team.",
};

export default function ContactPage() {
  return (
    <main className="mx-auto max-w-4xl px-6 py-16">
      <h1 className="text-4xl font-bold">Contact Us</h1>
      <p className="mt-4 text-lg text-muted-foreground">
        Questions about a booking, partnership, or your account? We'd love to hear from you.
      </p>

      <div className="mt-10 grid gap-6 sm:grid-cols-2">
        <Card>
          <CardContent className="p-6">
            <h2 className="font-semibold">Reach us</h2>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              <li><strong className="text-foreground">Address:</strong> House 12, Road 5, Dhanmondi, Dhaka</li>
              <li><strong className="text-foreground">Phone:</strong> +880 1711-000000</li>
              <li><strong className="text-foreground">Email:</strong> hello@caterpro.example</li>
              <li><strong className="text-foreground">Hours:</strong> Saturday - Thursday, 10 AM - 8 PM</li>
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <h2 className="font-semibold">For catering partners</h2>
            <p className="mt-3 text-sm text-muted-foreground">
              Want to list your catering business on CaterPro? Register a normal account first, then ask our
              admin team to authorize your manager account.
            </p>
            <p className="mt-3 text-sm text-muted-foreground">
              Email <strong className="text-foreground">partners@caterpro.example</strong> with your business
              name and contact details.
            </p>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
