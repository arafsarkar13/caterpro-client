import { requireRole } from "@/lib/guard";
import ApiTest from "@/components/api-test";

export default async function CustomerDashboard() {
  const session = await requireRole("customer");

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <h1 className="text-3xl font-bold text-primary">Customer Dashboard</h1>
      <p className="mt-2 text-muted-foreground">
        Signed in as {session.user.name} ({session.user.email}). Your role is <strong>{session.user.role}</strong>.
      </p>
      <ApiTest />
    </main>
  );
}
