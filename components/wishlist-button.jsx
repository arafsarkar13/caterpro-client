"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "react-toastify";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import { Button } from "@/components/ui/button";

export default function WishlistButton({ packageId }) {
  const { data: session, isPending } = authClient.useSession();
  const [wishlisted, setWishlisted] = useState(false);
  const [checking, setChecking] = useState(true);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!session?.user) {
      setChecking(false);
      return;
    }

    apiFetch(`/api/wishlist/check?packageId=${packageId}`)
      .then((res) => setWishlisted(res.wishlisted))
      .catch(() => {})
      .finally(() => setChecking(false));
  }, [session, packageId]);

  if (isPending || checking) {
    return <div className="h-11 w-full animate-pulse rounded-lg bg-secondary" />;
  }

  if (!session?.user) {
    return (
      <Button asChild variant="outline" className="w-full">
        <Link href={`/login?redirect=/packages/${packageId}`}>Log in to save</Link>
      </Button>
    );
  }

  async function toggle() {
    setLoading(true);
    try {
      if (wishlisted) {
        await apiFetch(`/api/wishlist/${packageId}`, { method: "DELETE" });
        setWishlisted(false);
        toast.success("Removed from wishlist");
      } else {
        await apiFetch("/api/wishlist", {
          method: "POST",
          body: JSON.stringify({ packageId }),
        });
        setWishlisted(true);
        toast.success("Saved to wishlist");
      }
    } catch (error) {
      toast.error(error.message);
    }
    setLoading(false);
  }

  return (
    <Button
      variant={wishlisted ? "default" : "outline"}
      className="w-full"
      onClick={toggle}
      disabled={loading}
    >
      {loading ? "Saving..." : wishlisted ? "Saved to Wishlist" : "Save to Wishlist"}
    </Button>
  );
}
