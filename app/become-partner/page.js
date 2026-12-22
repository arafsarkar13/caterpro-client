import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import PartnerApplicationSection from "@/components/partner-application-section";

export const metadata = {
  title: "Become a Catering Partner | CaterPro",
  description: "Join CaterPro as a catering manager and reach more customers.",
};

const STEPS = [
  {
    step: "1",
    title: "Create an account",
    text: "Register a normal CaterPro account with your name, email, and password.",
  },
  {
    step: "2",
    title: "Contact our partner team",
    text: "Email partners@caterpro.example with your business name, contact details, and the types of events you cater.",
  },
  {
    step: "3",
    title: "Get authorized",
    text: "Our admin team reviews your application and upgrades your account to a Catering Manager.",
  },
  {
    step: "4",
    title: "Set up your business",
    text: "Complete your business profile, create catering packages, and add menu items.",
  },
  {
    step: "5",
    title: "Start receiving bookings",
    text: "Customers can discover your packages, send booking requests, and pay after events are completed.",
  },
];

export default function BecomePartnerPage() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-16">
      <div className="text-center">
        <h1 className="text-4xl font-bold">Become a Catering Partner</h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
          Join CaterPro and connect with customers looking for professional catering services.
          We review every partner application to keep the platform safe and reliable.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Button asChild size="lg">
            <Link href="/register">Create an account</Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/contact">Contact partner team</Link>
          </Button>
        </div>
      </div>

      <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
        {STEPS.map((item) => (
          <Card key={item.step} className="p-5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent font-bold text-accent-foreground">
              {item.step}
            </span>
            <h2 className="mt-4 font-semibold">{item.title}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{item.text}</p>
          </Card>
        ))}
      </div>

      <div className="mt-16">
        <PartnerApplicationSection />
      </div>

      <Card className="mt-16">
        <CardContent className="p-8 text-center">
          <h2 className="text-2xl font-bold">Ready to grow your catering business?</h2>
          <p className="mt-2 text-muted-foreground">
            Create your account today and we will help you get authorized as a manager.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-4">
            <Button asChild>
              <Link href="/register">Register now</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/packages">Browse packages</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
