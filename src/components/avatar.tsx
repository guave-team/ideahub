import Image from "next/image";
import { cn } from "@/lib/utils";

const SIZES = { sm: 32, md: 48, lg: 96 } as const;

/** A member's picture, or their initial in a circle if they have none. */
export function Avatar({
  url,
  name,
  size = "sm",
  className,
}: {
  url: string | null;
  name: string;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  const px = SIZES[size];
  const box = cn("inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/10 font-semibold text-primary", className);

  if (!url) {
    return (
      <span className={box} style={{ width: px, height: px, fontSize: px * 0.42 }} aria-hidden>
        {name.trim().charAt(0).toUpperCase() || "?"}
      </span>
    );
  }
  return (
    <span className={box} style={{ width: px, height: px }}>
      {/* unoptimized: the file is already small (max 2 MB) and stored on our own storage */}
      <Image src={url} alt={`${name}'s profile picture`} width={px} height={px} unoptimized className="size-full object-cover" />
    </span>
  );
}
