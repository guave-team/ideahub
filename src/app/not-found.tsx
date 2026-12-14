import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="space-y-4 py-16 text-center">
      <h1 className="text-2xl font-bold">Page not found</h1>
      <p className="text-muted-foreground">This page doesn&apos;t exist, or the idea is not public.</p>
      <Link href="/" className={buttonVariants()}>
        Back to the ideas
      </Link>
    </div>
  );
}
