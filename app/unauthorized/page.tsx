import { buttonVariants } from "@/components/ui/button";
import Link from "next/link";

export default function UnauthorizedPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <h1 className="text-8xl font-bold">403</h1>

      <h2 className="mt-4 text-2xl font-semibold">Access Denied</h2>

      <p className="mt-2 text-muted-foreground">
        You don&apos;t have permission to access this page.
      </p>

      <Link href="/" className={buttonVariants({ className: "mt-6" })}>
        Back to Home
      </Link>
    </main>
  );
}
