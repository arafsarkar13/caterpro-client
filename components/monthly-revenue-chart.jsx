import { Card, CardContent } from "@/components/ui/card";

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function formatMonth(label) {
  const [year, month] = String(label).split("-");
  const name = MONTH_NAMES[Number(month) - 1];
  return name ? `${name} ${year}` : label;
}

export default function MonthlyRevenueChart({ months = [] }) {
  const visibleMonths = [...months]
    .sort((a, b) => String(a.label).localeCompare(String(b.label)))
    .slice(-8)
    .map((m) => ({ ...m, revenue: Number(m.revenue) || 0, bookings: Number(m.bookings) || 0 }));

  const total = visibleMonths.reduce((sum, m) => sum + m.revenue, 0);
  const average = visibleMonths.length ? total / visibleMonths.length : 0;
  const maxRevenue = Math.max(...visibleMonths.map((m) => m.revenue), 0);
  const bestMonth = visibleMonths.find((m) => m.revenue === maxRevenue && maxRevenue > 0);

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="font-semibold">Monthly revenue</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Paid transactions grouped by month, showing the latest months with revenue.
            </p>
          </div>

          {visibleMonths.length > 0 && (
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
              <div>
                <p className="text-muted-foreground">Total</p>
                <p className="font-semibold">{total.toLocaleString()} BDT</p>
              </div>
              <div>
                <p className="text-muted-foreground">Average / month</p>
                <p className="font-semibold">{Math.round(average).toLocaleString()} BDT</p>
              </div>
              <div>
                <p className="text-muted-foreground">Best month</p>
                <p className="font-semibold">
                  {bestMonth ? `${formatMonth(bestMonth.label)} · ${bestMonth.revenue.toLocaleString()} BDT` : "—"}
                </p>
              </div>
            </div>
          )}
        </div>

        {visibleMonths.length === 0 ? (
          <p className="mt-6 rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
            No paid transactions yet.
          </p>
        ) : (
          <div className="mt-6 space-y-3">
            {visibleMonths.map((m, index) => {
              const isLatest = index === visibleMonths.length - 1;
              const share = total > 0 ? Math.round((m.revenue / total) * 100) : 0;
              return (
                <div
                  key={m.label}
                  className={`rounded-lg p-3 ${isLatest ? "bg-primary/5 ring-1 ring-primary/30" : "bg-secondary/40"}`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{formatMonth(m.label)}</span>
                      {isLatest && (
                        <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                          Latest
                        </span>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">{m.revenue.toLocaleString()} BDT</p>
                      <p className="text-xs text-muted-foreground">
                        {m.bookings} payment{m.bookings === 1 ? "" : "s"} · {share}% of shown total
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-secondary">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${maxRevenue > 0 ? Math.max((m.revenue / maxRevenue) * 100, m.revenue > 0 ? 3 : 0) : 0}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
