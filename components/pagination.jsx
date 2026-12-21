import Link from "next/link";

// Simple Prev / page numbers / Next links. `params` keeps the current filters.
export default function Pagination({ page, pages, hrefFor }) {
  if (!pages || pages <= 1) return null;

  const numbers = [];
  for (let i = Math.max(1, page - 2); i <= Math.min(pages, page + 2); i++) numbers.push(i);

  const cls = "rounded-lg border border-border px-3 py-1.5 text-sm font-medium";
  const active = "bg-primary text-primary-foreground border-primary";

  return (
    <nav className="mt-8 flex flex-wrap items-center justify-center gap-2">
      {page > 1 && (
        <Link href={hrefFor(page - 1)} className={cls}>
          Previous
        </Link>
      )}
      {numbers.map((n) => (
        <Link key={n} href={hrefFor(n)} className={`${cls} ${n === page ? active : "hover:bg-secondary"}`}>
          {n}
        </Link>
      ))}
      {page < pages && (
        <Link href={hrefFor(page + 1)} className={cls}>
          Next
        </Link>
      )}
    </nav>
  );
}
