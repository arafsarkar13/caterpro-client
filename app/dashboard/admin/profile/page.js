"use client";

import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { authClient } from "@/lib/auth-client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function AdminProfilePage() {
  const { data: session } = authClient.useSession();
  const [form, setForm] = useState({ name: "", phone: "", image: "" });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (session?.user) {
      setForm({
        name: session.user.name || "",
        phone: session.user.phone || "",
        image: session.user.image || "",
      });
    }
  }, [session]);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    const { error } = await authClient.updateUser({
      name: form.name.trim(),
      image: form.image || undefined,
      phone: form.phone || undefined,
    });
    setLoading(false);
    if (error) toast.error(error.message || "Could not update profile");
    else toast.success("Profile updated");
  }

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold">Admin Profile</h1>
      <Card>
        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="name">Full name</Label>
              <Input id="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required minLength={2} />
            </div>
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" value={session?.user?.email || ""} disabled />
              <p className="mt-1 text-xs text-muted-foreground">Email cannot be changed here.</p>
            </div>
            <div>
              <Label htmlFor="phone">Phone</Label>
              <Input id="phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="01XXXXXXXXX" />
            </div>
            <div>
              <Label htmlFor="image">Profile image link</Label>
              <Input id="image" type="url" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} placeholder="https://..." />
            </div>
            <Button type="submit" disabled={loading}>{loading ? "Saving..." : "Save changes"}</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
