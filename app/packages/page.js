import { apiGet } from "@/lib/api-server";
import PackageCard from "@/components/package-card";
import Pagination from "@/components/pagination";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const dynamic = "force-dynamic";

const selectClass =
  "h-11 w-full rounded-lg border border-input bg-white px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export default async function PackagesPage({ searchParams }) {
  const sp = await searchParams;
  const params = new URLSearchParams();

  const search = sp.search || "";
  const category = sp.category || "";
  const minPrice = sp.minPrice || "";
  const maxPrice = sp.maxPrice || "";
  const sort = sp.sort || "newest";
  const page = Math.max(parseInt(sp.page) || 1, 1);

  if (search) params.set("search", search);
  if (category) params.set("category", category);
  if (minPrice) params.set("minPrice", minPrice);
  if (maxPrice) params.set("maxPrice", maxPrice);
  if (sort !== "newest") params.set("sort", sort);
  params.set("page", page);

  const [packagesRes, categoriesRes] = await Promise.all([
    apiGet(`/api/packages?${params.toString()}`),
    apiGet("/api/categories"),
  ]);

  const items = packagesRes?.data || [];
  const total = packagesRes?.total || 0;
  const pages = packagesRes?.pages || 1;
  const categories = categoriesRes?.data || [];

  const hrefFor = (p) => {
    const next = new URLSearchParams(params);
    next.set("page", p);
    return `/packages?${next.toString()}`;
  };

  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      <h1 className="text-3xl font-bold">Catering Packages</h1>
      <p className="mt-2 text-muted-foreground">{total} package{total === 1 ? "" : "s"} available</p>

      {/* Filters - a normal GET form, so it works without JavaScript */}
      <Card className="mt-8">
        <CardContent className="p-5">
          <form method="get" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
            <div className="lg:col-span-2">
              <label className="mb-1 block text-sm font-medium">Search</label>
              <Input name="search" defaultValue={search} placeholder="Package name..." />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Category</label>
              <select name="category" defaultValue={category} className={selectClass}>
                <option value="">All categories</option>
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Min price (BDT)</label>
              <Input name="minPrice" type="number" min="0" defaultValue={minPrice} placeholder="0" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Max price (BDT)</label>
              <Input name="maxPrice" type="number" min="0" defaultValue={maxPrice} placeholder="Any" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Sort by</label>
              <select name="sort" defaultValue={sort} className={selectClass}>
                <option value="newest">Newest</option>
                <option value="price_asc">Price: low to high</option>
                <option value="price_desc">Price: high to low</option>
              </select>
            </div>
            <div className="flex items-end gap-2 lg:col-span-6">
              <Button type="submit">Apply filters</Button>
              <Button asChild variant="outline">
                <a href="/packages">Reset</a>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Results */}
      {items.length === 0 ? (
        <p className="mt-10 rounded-xl border border-dashed border-border p-10 text-center text-muted-foreground">
          No packages match your filters. Try widening the price range or search.
        </p>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((pkg) => (
            <PackageCard key={pkg._id} pkg={pkg} />
          ))}
        </div>
      )}

      <Pagination page={packagesRes?.page || page} pages={pages} hrefFor={hrefFor} />
    </main>
  );
}
