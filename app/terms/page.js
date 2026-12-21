export const metadata = { title: "Terms of Service | CaterPro" };

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-14">
      <h1 className="text-4xl font-bold text-primary">Terms of Service</h1>
      <p className="mt-2 text-sm text-muted-foreground">Last updated: December 2026</p>

      <div className="mt-8 space-y-6 leading-relaxed">
        <section>
          <h2 className="text-xl font-semibold">Using CaterPro</h2>
          <p className="mt-2">
            By creating an account you agree to give correct information and to use CaterPro only to book or
            provide real catering services.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold">Bookings and payment</h2>
          <ul className="mt-2 list-disc space-y-1 pl-6">
            <li>Each package has a fixed price per person. The total is the price multiplied by the number of guests.</li>
            <li>A catering manager can accept or reject a booking request.</li>
            <li>No payment is needed to confirm a booking. You pay the full amount after the manager marks the event as completed.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold">Accounts</h2>
          <p className="mt-2">
            Keep your password private. CaterPro may deactivate accounts that are used for fraud or misleading listings.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold">Changes</h2>
          <p className="mt-2">We may update these terms. Continuing to use CaterPro means you accept the updated terms.</p>
        </section>
      </div>
    </main>
  );
}
