"use client";

import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const empty = { businessName: "", description: "", contactNumber: "", address: "", image: "" };

export default function ManagerProfilePage() {
  const { data: session } = authClient.useSession();
  const [business, setBusiness] = useState(empty);
  const [personal, setPersonal] = useState({ name: "", phone: "", image: "" });
  const [savingBusiness, setSavingBusiness] = useState(false);
  const [savingPersonal, setSavingPersonal] = useState(false);

  useEffect(() => {
    apiFetch("/api/manager/profile")
      .then((res) => setBusiness({ ...empty, ...res.data }))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (session?.user) {
      setPersonal({
        name: session.user.name || "",
        phone: session.user.phone || "",
        image: session.user.image || "",
      });
    }
  }, [session]);

  async function saveBusiness(e) {
    e.preventDefault();
    setSavingBusiness(true);
    try {
      await apiFetch("/api/manager/profile", { method: "PUT", body: JSON.stringify(business) });
      toast.success("Business profile saved");
    } catch (err) {
      toast.error(err.message);
    }
    setSavingBusiness(false);
  }

  async function savePersonal(e) {
    e.preventDefault();
    setSavingPersonal(true);
    const { error } = await authClient.updateUser({
      name: personal.name.trim(),
      image: personal.image || undefined,
      phone: personal.phone || undefined,
    });
    setSavingPersonal(false);
    if (error) toast.error(error.message || "Could not update profile");
    else toast.success("Personal info saved");
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardContent className="p-6">
          <h2 className="font-semibold">Business profile</h2>
          <p className="text-sm text-muted-foreground">Shown to customers on your packages.</p>
          <form onSubmit={saveBusiness} className="mt-4 space-y-4">
            <div>
              <Label htmlFor="businessName">Business name</Label>
              <Input id="businessName" value={business.businessName} onChange={(e) => setBusiness({ ...business, businessName: e.target.value })} required minLength={3} maxLength={80} />
            </div>
            <div>
              <Label htmlFor="description">Description</Label>
              <textarea id="description" value={business.description} onChange={(e) => setBusiness({ ...business, description: e.target.value })} rows={3} maxLength={600} className="w-full rounded-lg border border-input bg-white px-3 py-2 text-sm" />
            </div>
            <div>
              <Label htmlFor="contactNumber">Contact number</Label>
              <Input id="contactNumber" value={business.contactNumber} onChange={(e) => setBusiness({ ...business, contactNumber: e.target.value })} placeholder="01XXXXXXXXX" />
            </div>
            <div>
              <Label htmlFor="address">Address</Label>
              <Input id="address" value={business.address} onChange={(e) => setBusiness({ ...business, address: e.target.value })} maxLength={200} />
            </div>
            <div>
              <Label htmlFor="image">Business image link</Label>
              <Input id="image" type="url" value={business.image} onChange={(e) => setBusiness({ ...business, image: e.target.value })} placeholder="https://..." />
            </div>
            <Button type="submit" disabled={savingBusiness}>{savingBusiness ? "Saving..." : "Save business profile"}</Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <h2 className="font-semibold">Personal information</h2>
          <form onSubmit={savePersonal} className="mt-4 space-y-4">
            <div>
              <Label htmlFor="name">Full name</Label>
              <Input id="name" value={personal.name} onChange={(e) => setPersonal({ ...personal, name: e.target.value })} required minLength={2} />
            </div>
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" value={session?.user?.email || ""} disabled />
            </div>
            <div>
              <Label htmlFor="phone">Phone</Label>
              <Input id="phone" value={personal.phone} onChange={(e) => setPersonal({ ...personal, phone: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="image2">Profile image link</Label>
              <Input id="image2" type="url" value={personal.image} onChange={(e) => setPersonal({ ...personal, image: e.target.value })} />
            </div>
            <Button type="submit" disabled={savingPersonal}>{savingPersonal ? "Saving..." : "Save personal info"}</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
