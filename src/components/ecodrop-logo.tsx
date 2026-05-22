import Link from "next/link";
import { cn } from "@/lib/utils";

type Props = {
  className?: string;
  size?: "sm" | "md" | "lg";
  asLink?: boolean;
};

const sizeMap = {
  sm: { icon: 20, text: "text-base" },
  md: { icon: 26, text: "text-xl" },
  lg: { icon: 36, text: "text-2xl" },
};

export function EcoDropLogo({
  className,
  size = "md",
  asLink = true,
}: Props) {
  const s = sizeMap[size];
  const content = (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <span
        aria-hidden
        className="inline-flex items-center justify-center rounded-lg bg-primary text-primary-foreground"
        style={{ width: s.icon + 8, height: s.icon + 8 }}
      >
        <DropLeafIcon size={s.icon} />
      </span>
      <span className={cn("font-semibold tracking-tight", s.text)}>
        Eco<span className="text-primary">Drop</span>
      </span>
    </span>
  );

  if (asLink) {
    return (
      <Link href="/" className="outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md">
        {content}
      </Link>
    );
  }
  return content;
}

function DropLeafIcon({ size = 24 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M12 2c-3 4-6 7-6 11a6 6 0 0 0 12 0c0-4-3-7-6-11z" />
      <path
        d="M9 14c1.5-0.5 3-0.5 4.5-2"
        stroke="currentColor"
        strokeWidth="1.5"
        opacity="0.7"
      />
    </svg>
  );
}
