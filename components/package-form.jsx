"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { apiFetch } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";

const MENU_CATEGORIES = ["Appetizer", "Main Course", "Side Dish", "Dessert", "Beverage", "Other"];
const selectClass =
  "flex h-11 w-full rounded-lg border border-input bg-white px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

const emptyItem = { name: "", description: "", category: "Main Course", image: "" };
const emptyForm = {
  name: "",
  description: "",
  category: "",
  images: [""],
  pricePerPerson: "",
  minGuests: "",
  menuItems: [emptyItem],
  additionalInfo: "",
  isAvailable: true,
};

// Create or edit one package. Menu items live INSIDE the package (no separate menu page).
// Manager modes create/edit for the signed-in manager; admin modes can target a manager and use admin pages.
export default function PackageForm({ mode = "new", packageId = null, managerId = null, redirectTo = "/dashboard/manager/packages" }) {
  const router = useRouter();
  const isAdminMode = mode === "admin-new" || mode === "admin-edit";
  const isEditMode = mode === "edit" || mode === "admin-edit";
  const [form, setForm] = useState(emptyForm);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(isEditMode);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/categories`)
      .then((r) => r.json())
      .then((res) => setCategories(res.data || []))
      .catch(() => {});

    if (isEditMode && packageId) {
      const endpoint = isAdminMode ? `/api/packages/admin/${packageId}` : `/api/packages/${packageId}`;
      apiFetch(endpoint)
        .then((res) => {
          const p = res.data;
          setForm({
            name: p.name || "",
            description: p.description || "",
            category: p.category?._id || p.category || "",
            images: p.images?.length ? p.images : [""],
            pricePerPerson: p.pricePerPerson ?? "",
            minGuests: p.minGuests ?? "",
            menuItems: p.menuItems?.length ? p.menuItems : [emptyItem],
            additionalInfo: p.additionalInfo || "",
            isAvailable: p.isAvailable !== false,
          });
        })
        .catch((e) => toast.error(e.message))
        .finally(() => setLoading(false));
    }
  }, [isEditMode, isAdminMode, packageId]);

  function set(field, value) {
    setForm({ ...form, [field]: value });
  }

  function setImage(index, value) {
    const images = [...form.images];
    images[index] = value;
    setForm({ ...form, images });
  }

  function setItem(index, field, value) {
    const menuItems = form.menuItems.map((item, i) => (i === index ? { ...item, [field]: value } : item));
    setForm({ ...form, menuItems });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const body = {
        ...form,
        images: form.images.map((i) => i.trim()).filter(Boolean),
        menuItems: form.menuItems.filter((i) => i.name.trim()),
        pricePerPerson: Number(form.pricePerPerson),
        minGuests: Number(form.minGuests),
      };
      if (mode === "admin-new") body.managerId = managerId;

      if (isEditMode) {
        await apiFetch(`/api/packages/${packageId}`, { method: "PUT", body: JSON.stringify(body) });
        toast.success("Package updated");
      } else {
        await apiFetch("/api/packages", { method: "POST", body: JSON.stringify(body) });
        toast.success("Package created");
      }
      router.push(redirectTo);
      router.refresh();
    } catch (error) {
      toast.error(error.message);
      setSaving(false);
    }
  }

  if (loading) return <p className="text-muted-foreground">Loading package...</p>;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card>
        <CardContent className="space-y-4 p-6">
          <h2 className="font-semibold">Basic information</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Label htmlFor="name">Package name</Label>
              <Input id="name" value={form.name} onChange={(e) => set("name", e.target.value)} required minLength={3} maxLength={80} />
            </div>
            <div>
              <Label htmlFor="category">Category</Label>
              <select id="category" value={form.category} onChange={(e) => set("category", e.target.value)} className={selectClass} required>
                <option value="">Choose a category</option>
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="price">Price per person (BDT)</Label>
                <Input id="price" type="number" min="1" value={form.pricePerPerson} onChange={(e) => set("pricePerPerson", e.target.value)} required />
              </div>
              <div>
                <Label htmlFor="minGuests">Minimum guests</Label>
                <Input id="minGuests" type="number" min="1" value={form.minGuests} onChange={(e) => set("minGuests", e.target.value)} required />
              </div>
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="description">Description</Label>
              <textarea
                id="description"
                value={form.description}
                onChange={(e) => set("description", e.target.value)}
                rows={3}
                minLength={10}
                maxLength={1500}
                required
                className="w-full rounded-lg border border-input bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="additionalInfo">Additional information (optional)</Label>
              <Input id="additionalInfo" value={form.additionalInfo} onChange={(e) => set("additionalInfo", e.target.value)} maxLength={1000} />
            </div>
            <label className="flex items-center gap-2 text-sm sm:col-span-2">
              <input
                type="checkbox"
                checked={form.isAvailable}
                onChange={(e) => set("isAvailable", e.target.checked)}
                className="h-4 w-4"
              />
              Available for bookings (uncheck to pause new requests)
            </label>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-4 p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Package images (up to 5 links)</h2>
            <Button type="button" variant="outline" size="sm" onClick={() => setForm({ ...form, images: [...form.images, ""] })}>
              Add image
            </Button>
          </div>
          {form.images.map((image, i) => (
            <div key={i} className="flex gap-2">
              <Input
                value={image}
                onChange={(e) => setImage(i, e.target.value)}
                placeholder="https://..."
                type="url"
              />
              {form.images.length > 1 && (
                <Button type="button" variant="ghost" onClick={() => setForm({ ...form, images: form.images.filter((_, x) => x !== i) })}>
                  Remove
                </Button>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-4 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold">Menu items</h2>
              <p className="text-sm text-muted-foreground">Dishes included in this package.</p>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={() => setForm({ ...form, menuItems: [...form.menuItems, { ...emptyItem }] })}>
              Add item
            </Button>
          </div>

          {form.menuItems.map((item, i) => (
            <div key={i} className="rounded-lg border border-border p-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <Label>Dish name</Label>
                  <Input value={item.name} onChange={(e) => setItem(i, "name", e.target.value)} placeholder="e.g. Kacchi Biryani" />
                </div>
                <div>
                  <Label>Food category</Label>
                  <select value={item.category} onChange={(e) => setItem(i, "category", e.target.value)} className={selectClass}>
                    {MENU_CATEGORIES.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <Label>Description (optional)</Label>
                  <Input value={item.description} onChange={(e) => setItem(i, "description", e.target.value)} />
                </div>
                <div className="sm:col-span-2">
                  <Label>Image link (optional)</Label>
                  <Input value={item.image} onChange={(e) => setItem(i, "image", e.target.value)} type="url" placeholder="https://..." />
                </div>
              </div>
              {form.menuItems.length > 1 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="mt-2 text-destructive"
                  onClick={() => setForm({ ...form, menuItems: form.menuItems.filter((_, x) => x !== i) })}
                >
                  Remove item
                </Button>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="flex gap-3">
        <Button type="submit" disabled={saving}>
          {saving ? "Saving..." : isEditMode ? "Save changes" : "Create package"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
