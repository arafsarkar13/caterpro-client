"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Menu, X } from "lucide-react";
import { toast } from "react-toastify";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";

const links = [
  { href: "/", label: "Home" },
  { href: "/packages", label: "Catering Services" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

export default function Navbar() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close the profile dropdown when clicking anywhere else
  useEffect(() => {
    function handleClick(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  async function handleLogout() {
    await authClient.signOut();
    setDropdownOpen(false);
    setMenuOpen(false);
    toast.success("You have been logged out.");
    router.push("/");
    router.refresh();
  }

  const user = session?.user;

  return (
    <header className="sticky top-0 z-50 bg-burgundy-deep/90 text-white backdrop-blur-md">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <Link href="/" className="text-xl font-bold" style={{ fontFamily: "var(--font-heading)" }}>
          Cater<span className="text-accent">Pro</span>
        </Link>

        <div className="hidden items-center gap-7 text-sm md:flex">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="hover:text-accent">
              {link.label}
            </Link>
          ))}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          {isPending ? (
            <div className="h-9 w-24 animate-pulse rounded-lg bg-white/15" />
          ) : user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-accent font-bold text-accent-foreground"
                aria-label="Open profile menu"
              >
                {user.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={user.image} alt={user.name} className="h-full w-full object-cover" />
                ) : (
                  user.name?.charAt(0).toUpperCase()
                )}
              </button>
              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-xl border border-border bg-card p-2 text-foreground shadow-lg">
                  <div className="border-b border-border px-3 py-2">
                    <p className="truncate text-sm font-semibold">{user.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                  </div>
                  <Link
                    href="/dashboard"
                    onClick={() => setDropdownOpen(false)}
                    className="mt-1 block rounded-md px-3 py-2 text-sm hover:bg-secondary"
                  >
                    Dashboard
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="block w-full rounded-md px-3 py-2 text-left text-sm hover:bg-secondary"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Button asChild variant="glass" size="sm">
                <Link href="/login">Login</Link>
              </Button>
              <Button asChild variant="accent" size="sm">
                <Link href="/register">Register</Link>
              </Button>
            </>
          )}
        </div>

        <button className="md:hidden" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">
          {menuOpen ? <X /> : <Menu />}
        </button>
      </nav>

      {menuOpen && (
        <div className="flex flex-col gap-1 border-t border-white/15 px-6 pb-5 pt-3 md:hidden">
          {links.map((link) => (
            <Link key={link.href} href={link.href} onClick={() => setMenuOpen(false)} className="py-2">
              {link.label}
            </Link>
          ))}
          {user ? (
            <>
              <Link href="/dashboard" onClick={() => setMenuOpen(false)} className="py-2 font-semibold text-accent">
                Dashboard
              </Link>
              <button onClick={handleLogout} className="py-2 text-left">
                Logout
              </button>
            </>
          ) : (
            <div className="mt-2 flex gap-3">
              <Button asChild variant="glass" size="sm">
                <Link href="/login" onClick={() => setMenuOpen(false)}>Login</Link>
              </Button>
              <Button asChild variant="accent" size="sm">
                <Link href="/register" onClick={() => setMenuOpen(false)}>Register</Link>
              </Button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
