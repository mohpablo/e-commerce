"use client";
import { Button } from "@/components/ui/button";
export default function Error({ reset }: { reset: () => void }) {
  return <div role="alert" className="space-y-4 rounded-xl border bg-card p-6"><h1 className="text-xl font-semibold">Unable to load categories</h1><p className="text-sm text-muted-foreground">Please try again.</p><Button onClick={reset}>Try again</Button></div>;
}
