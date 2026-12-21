"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const empty = { name: "", description: "", image: "" };

export default function AdminCategoriesPage() {
  const [items, setItems] = useState(null);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null); // category being edited, or null
  const [error, setError] = useState("");

  function load() {
    apiFetch("/api/categories")
      .then((res) => setItems(res.data))
      .catch((e) => setError(e.message));
  }

  useEffect(load, []);

  function startEdit(cat) {
    setEditing(cat._id);
    setForm({ name: cat.name, description: cat.description || "", image: cat.image || "" });
  }

  function reset() {
    setEditing(null);
    setForm(empty);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      if (editing) {
        await apiFetch(`/api/categories/${editing}`, { method: "PUT", body: JSON.stringify(form) });
      } else {
        await apiFetch("/api/categories", { method: "POST", body: JSON.stringify(form) });
      }
      reset();
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function remove(cat) {
    if (!window.confirm(`Delete category "${cat.name}"?`)) return;
    try {
      await apiFetch(`/api/categories/${cat._id}`, { method: "DELETE" });
      load();
    } catch (e) {
      alert(e.message);
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Catering Categories</h1>

      <Card>
        <CardContent className="p-6">
          <h2 className="font-semibold">{editing ? "Edit category" : "Add category"}</h2>
          <form onSubmit={handleSubmit} className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="catName">Name</Label>
              <Input id="catName" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required minLength={3} maxLength={60} />
            </div>
            <div>
              <Label htmlFor="catImage">Image link (optional)</Label>
              <Input id="catImage" type="url" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} placeholder="https://..." />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="catDesc">Description</Label>
              <Input id="catDesc" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} maxLength={300} />
            </div>
            <div className="flex gap-2">
              <Button type="submit">{editing ? "Save changes" : "Add category"}</Button>
              {editing && <Button type="button" variant="outline" onClick={reset}>Cancel</Button>}
            </div>
          </form>
          {error && <p className="mt-3 text-sm text-destructive">{error}</p>}
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items?.map((cat) => (
          <Card key={cat._id}>
            <CardContent className="p-5">
              {cat.image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={cat.image} alt={cat.name} className="mb-3 h-32 w-full rounded-lg object-cover" />
              )}
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">{cat.name}</h3>
                <span className="text-xs text-muted-foreground">{cat.packageCount} packages</span>
              </div>
              {cat.description && <p className="mt-1 text-sm text-muted-foreground">{cat.description}</p>}
              <div className="mt-3 flex gap-2">
                <Button variant="outline" size="sm" onClick={() => startEdit(cat)}>Edit</Button>
                <Button variant="ghost" size="sm" className="text-destructive" onClick={() => remove(cat)}>Delete</Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      {items?.length === 0 && (
        <p className="rounded-xl border border-dashed border-border p-10 text-center text-muted-foreground">No categories yet.</p>
      )}
    </div>
  );
}
