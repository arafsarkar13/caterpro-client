import Link from "next/link";
import NewsletterForm from "@/components/newsletter-form";

// Professional footer: contact details, quick links, social links and a newsletter signup UI.
export default function Footer() {
  return (
    <footer className="bg-burgundy-deep text-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-14 md:grid-cols-4">
        <div>
          <p className="text-xl font-bold" style={{ fontFamily: "var(--font-heading)" }}>
            Cater<span className="text-accent">Pro</span>
          </p>
          <p className="mt-3 text-sm text-white/70">
            The catering marketplace that connects you with trusted caterers. Book with confidence and pay only after the service is done.
          </p>
        </div>

        <div>
          <h4 className="font-semibold">Explore</h4>
          <ul className="mt-3 space-y-2 text-sm text-white/70">
            <li><Link href="/packages" className="hover:text-accent">Catering Packages</Link></li>
            <li><Link href="/about" className="hover:text-accent">About Us</Link></li>
            <li><Link href="/contact" className="hover:text-accent">Contact Us</Link></li>
            <li><Link href="/become-partner" className="hover:text-accent">Become a Partner</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold">Contact</h4>
          <ul className="mt-3 space-y-2 text-sm text-white/70">
            <li>House 12, Road 5, Dhanmondi, Dhaka</li>
            <li>+880 1711-000000</li>
            <li>hello@caterpro.example</li>
            <li>Sat - Thu, 10:00 AM - 8:00 PM</li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold">Stay updated</h4>
          <p className="mt-3 text-sm text-white/70">Get new packages and offers in your inbox.</p>
          <NewsletterForm />
          <div className="mt-4 flex gap-3">
            {/* X (Twitter) logo */}
            <a href="#" aria-label="X" className="rounded-full bg-white/10 p-2 hover:bg-accent hover:text-accent-foreground">
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                <path d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3l-4.9-6.4L6.4 22H3.3l7.3-8.3L1 2h6.5l4.4 5.9L18.9 2Zm-1.1 18h1.7L7.1 3.9H5.3L17.8 20Z" />
              </svg>
            </a>
            <a href="#" aria-label="Facebook" className="rounded-full bg-white/10 p-2 hover:bg-accent hover:text-accent-foreground">
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                <path d="M14 8h3V4h-3c-2.2 0-4 1.8-4 4v2H7v4h3v6h4v-6h3l1-4h-4V8.5c0-.3.2-.5.5-.5Z" />
              </svg>
            </a>
            <a href="#" aria-label="Instagram" className="rounded-full bg-white/10 p-2 hover:bg-accent hover:text-accent-foreground">
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                <path d="M12 2.2c3.2 0 3.6 0 4.9.1 3.3.1 4.8 1.7 4.9 4.9.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 3.2-1.7 4.8-4.9 4.9-1.3.1-1.6.1-4.9.1s-3.6 0-4.9-.1c-3.3-.1-4.8-1.7-4.9-4.9-.1-1.3-.1-1.6-.1-4.8s0-3.6.1-4.8C2.4 4 4 2.4 7.1 2.3 8.4 2.2 8.8 2.2 12 2.2Zm0 3.6a6.2 6.2 0 1 0 0 12.4 6.2 6.2 0 0 0 0-12.4Zm0 10.2a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm6.4-10.5a1.4 1.4 0 1 0 0 2.9 1.4 1.4 0 0 0 0-2.9Z" />
              </svg>
            </a>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-white/50">
        © {new Date().getFullYear()} CaterPro. All rights reserved.
      </div>
    </footer>
  );
}
