"use client";

import { ArrowRight, LoaderCircle } from "lucide-react";
import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";

export function CheckoutSubmit() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="h-11 w-full" disabled={pending}>
      {pending ? "Preparing payment…" : "Continue to payment"}
      {pending ? <LoaderCircle className="motion-safe:animate-spin" /> : <ArrowRight />}
    </Button>
  );
}
