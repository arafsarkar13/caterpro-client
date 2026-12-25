"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import StatusBadge from "@/components/status-badge";

const emptyBusiness = { businessName: "", description: "", contactNumber: "", address: "", image: "" };

export default function AdminManagerDetailPage() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [businessForm, setBusinessForm] = useState(emptyBusiness);
  const [savingBusiness, setSavingBusiness] = useState(false);
  const [profileMessage, setProfileMessage] = useState("");

  useEffect(() => {
    apiFetch(`/api/admin/managers/${id}`)
      .then((res) => setData(res.data))
      .catch((e) => setError(e.message));
  }, [id]);

  useEffect(() => {
    if (!data?.business) return;
    setBusinessForm({
      businessName: data.business.businessName || "",
      description: data.business.description || "",
      contactNumber: data.business.contactNumber || "",
      address: data.business.address || "",
      image: data.business.businessImage || data.business.image || "",
    });
  }, [data]);

  async function saveBusiness(e) {
    e.preventDefault();
    setSavingBusiness(true);
    setProfileMessage("");
    try {
      await apiFetch(`/api/admin/manager-profiles/${id}`, {
        method: "PUT",
        body: JSON.stringify(businessForm),
      });
      setProfileMessage("Business profile saved");
    } catch (err) {
      setProfileMessage(err.message);
    }
    setSavingBusiness(false);
  }

  if (error) return <p className="text-destructive">{error}</p>;
  if (!data) return <p className="text-muted-foreground">Loading manager...</p>;

  const { user, business, packages, bookings } = data;

  return (
    <div className="space-y-8">
      <div>
        <Link href="/dashboard/admin/managers" className="text-sm text-primary hover:underline">← All managers</Link>
        <h1 className="mt-1 text-2xl font-bold">{business?.businessName || user.name}</h1>
        <p className="text-sm text-muted-foreground">
          {user.name} · {user.email} · {user.phone || "no phone"} · joined {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : ""}
        </p>
        {business?.description && <p className="mt-2 text-sm text-muted-foreground">{business.description}</p>}
        {(business?.contactNumber || business?.address) && (
          <p className="mt-1 text-sm text-muted-foreground">
            {[business.contactNumber, business.address].filter(Boolean).join(" · ")}
          </p>
        )}
      </div>

      <Card>
        <CardContent className="p-6">
          <h2 className="font-semibold">Business profile</h2>
          <p className="text-sm text-muted-foreground">Update the public details customers see for this manager.</p>
          <form onSubmit={saveBusiness} className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="businessName">Business name</Label>
              <Input id="businessName" value={businessForm.businessName} onChange={(e) => setBusinessForm({ ...businessForm, businessName: e.target.value })} required minLength={3} maxLength={80} />
            </div>
            <div>
              <Label htmlFor="contactNumber">Contact number</Label>
              <Input id="contactNumber" value={businessForm.contactNumber} onChange={(e) => setBusinessForm({ ...businessForm, contactNumber: e.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="description">Description</Label>
              <textarea id="description" value={businessForm.description} onChange={(e) => setBusinessForm({ ...businessForm, description: e.target.value })} rows={3} maxLength={600} className="w-full rounded-lg border border-input bg-white px-3 py-2 text-sm" />
            </div>
            <div>
              <Label htmlFor="address">Address</Label>
              <Input id="address" value={businessForm.address} onChange={(e) => setBusinessForm({ ...businessForm, address: e.target.value })} maxLength={200} />
            </div>
            <div>
              <Label htmlFor="image">Business image link</Label>
              <Input id="image" type="url" value={businessForm.image} onChange={(e) => setBusinessForm({ ...businessForm, image: e.target.value })} placeholder="https://..." />
            </div>
            <div className="flex items-center gap-3 sm:col-span-2">
              <Button type="submit" disabled={savingBusiness}>{savingBusiness ? "Saving..." : "Save business profile"}</Button>
              {profileMessage && <p className="text-sm text-muted-foreground">{profileMessage}</p>}
            </div>
          </form>
        </CardContent>
      </Card>

      <div>
        <h2 className="text-xl font-bold">Packages ({packages.length})</h2>
        {packages.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">No packages.</p>
        ) : (
          <div className="mt-4 grid gap-4">
            {packages.map((p) => (
              <Card key={p._id}>
                <CardContent className="flex items-center justify-between p-4">
                  <div>
                    <p className="font-medium">{p.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {p.category?.name} · {p.pricePerPerson?.toLocaleString()} BDT/person · {p.menuItems?.length} items
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link href={`/dashboard/admin/packages/${p._id}`} className="text-sm font-medium text-primary hover:underline">Edit</Link>
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${p.isVisible ? "bg-green-100 text-green-800" : "bg-gray-200 text-gray-600"}`}>
                      {p.isVisible ? "Visible" : "Hidden"}
                    </span>
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${p.isAvailable ? "bg-blue-100 text-blue-800" : "bg-gray-200 text-gray-600"}`}>
                      {p.isAvailable ? "Available" : "Paused"}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <div>
        <h2 className="text-xl font-bold">Recent bookings ({bookings.length})</h2>
        {bookings.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">No bookings.</p>
        ) : (
          <div className="mt-4 grid gap-3">
            {bookings.map((b) => (
              <Card key={b._id}>
                <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
                  <div>
                    <p className="font-medium">{b.packageName}</p>
                    <p className="text-sm text-muted-foreground">
                      {b.customerName} · {new Date(b.eventDate).toLocaleDateString()} · {b.guestCount} guests · {b.totalAmount?.toLocaleString()} BDT
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={b.status} />
                    <StatusBadge status={b.paymentStatus} />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
