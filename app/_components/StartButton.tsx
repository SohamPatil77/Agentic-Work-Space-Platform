"use client";

import Link from "next/link";
import { useAuth } from "@clerk/nextjs";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

// The landing page is open to everyone, so its main button adapts: visitors go to sign-up, and
// people who are already signed in go straight to their dashboard.
export function StartButton({ label }: { label: string }) {
  const { isSignedIn } = useAuth();

  return (
    <Button asChild size="lg" className="gap-2 text-base">
      <Link href={isSignedIn ? "/dashboard" : "/sign-up"}>
        {isSignedIn ? "Open your dashboard" : label} <ArrowRight className="size-4" />
      </Link>
    </Button>
  );
}
