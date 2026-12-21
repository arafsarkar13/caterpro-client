"use client";

import { useState } from "react";
import { toast } from "react-toastify";

// Newsletter signup UI in the footer. No backend endpoint exists yet, so it
// confirms locally (a real email service is an optional extra in the README).
export default function NewsletterForm() {
  const [email, setEmail] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    toast.success("Thanks for subscribing!");
    setEmail("");
  }

  return (
    <form className="mt-3 flex gap-2" onSubmit={handleSubmit}>
      <input
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Your email"
        className="h-10 w-full rounded-lg border border-white/20 bg-white/10 px-3 text-sm text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-accent"
      />
      <button className="h-10 shrink-0 rounded-lg bg-accent px-4 text-sm font-semibold text-accent-foreground">
        Join
      </button>
    </form>
  );
}
