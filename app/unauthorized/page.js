import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Access denied | CaterPro" };

export default async function UnauthorizedPage({ searchParams }) {
  const { reason } = await searchParams;
  const deactivated = reason === "deactivated";

  return (
    <main className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-xl flex-col items-center justify-center px-6 text-center">
      <h1 className="text-4xl font-bold text-primary">
        {deactivated ? "Your account is deactivated" : "You can't open this page"}
      </h1>
      <p className="mt-4 text-muted-foreground">
        {deactivated
          ? "Please contact the CaterPro admin to get your account activated again."
          : "This page is only for a different type of account. Go back to your own dashboard or the home page."}
      </p>
      <div className="mt-8 flex gap-3">
        <Button asChild>
          <Link href="/">Back to home</Link>
        </Button>
        {!deactivated && (
          <Button asChild variant="outline">
            <Link href="/dashboard">My dashboard</Link>
          </Button>
        )}
      </div>
    </main>
  );
}
