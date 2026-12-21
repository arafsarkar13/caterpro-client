export const metadata = { title: "Privacy Policy | CaterPro" };

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-14">
      <h1 className="text-4xl font-bold text-primary">Privacy Policy</h1>
      <p className="mt-2 text-sm text-muted-foreground">Last updated: December 2026</p>

      <div className="mt-8 space-y-6 leading-relaxed">
        <section>
          <h2 className="text-xl font-semibold">What CaterPro is</h2>
          <p className="mt-2">
            CaterPro is a catering booking platform where customers explore catering packages, request
            bookings and pay after the service is delivered.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold">Information we collect</h2>
          <ul className="mt-2 list-disc space-y-1 pl-6">
            <li>Your name, email address, optional phone number and optional profile image.</li>
            <li>If you sign in with Google: your Google name, email address and profile picture. We never see your Google password.</li>
            <li>Booking details you submit, such as event date, location and number of guests.</li>
            <li>Payment status and transaction IDs. Card or mobile-banking details are handled by the payment gateway, not stored by CaterPro.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold">How we use it</h2>
          <p className="mt-2">
            We use your information only to create your account, keep you signed in, process your
            bookings and payments, and show you booking updates.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold">Cookies</h2>
          <p className="mt-2">We use a secure session cookie to keep you logged in. We do not use advertising cookies.</p>
        </section>

        <section>
          <h2 className="text-xl font-semibold">Sharing</h2>
          <p className="mt-2">
            We do not sell your information. Your booking details are shared with the catering manager you
            book with so they can deliver the service.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold">Contact</h2>
          <p className="mt-2">For questions or to ask for your data to be removed, use the Contact page of this website.</p>
        </section>
      </div>
    </main>
  );
}
