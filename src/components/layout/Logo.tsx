import Link from "next/link";
import clsx from "clsx";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 512 512"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="256" cy="256" r="250" fill="#050505" />
      <circle cx="256" cy="256" r="242" fill="none" stroke="#c8ff00" strokeWidth="6" />
      <g transform="translate(256 256)">
        <circle
          r="152"
          fill="none"
          stroke="#c8ff00"
          strokeWidth="24"
          strokeDasharray="23 15"
        />
        <circle r="132" fill="#0a0a08" stroke="#c8ff00" strokeWidth="8" />
        <g transform="rotate(-14)">
          <rect x="-148" y="-29" width="21" height="58" rx="7" fill="#f3f3ea" />
          <rect x="127" y="-29" width="21" height="58" rx="7" fill="#f3f3ea" />
          <rect x="-122" y="-52" width="35" height="104" rx="9" fill="#c8ff00" />
          <rect x="87" y="-52" width="35" height="104" rx="9" fill="#c8ff00" />
          <rect x="-87" y="-11" width="174" height="22" rx="11" fill="#f3f3ea" />
          <path
            d="M-50 -11v22M-25 -11v22M0 -11v22M25 -11v22M50 -11v22"
            stroke="#050505"
            strokeWidth="4"
            opacity="0.7"
          />
        </g>
      </g>
    </svg>
  );
}

export function LogoLockup({
  href = "/",
  className,
  compact = false,
}: {
  href?: string;
  className?: string;
  compact?: boolean;
}) {
  return (
    <Link
      href={href}
      className={clsx("group inline-flex items-center gap-3", className)}
      aria-label="Habesha Iron Fitness — home"
    >
      <LogoMark className={compact ? "size-9" : "size-11"} />
      <span className="flex flex-col leading-none">
        <span className="font-display text-[17px] tracking-[0.01em] text-ink transition-colors group-hover:text-acid sm:text-[19px]">
          HABESHA <span className="text-acid">IRON</span>
        </span>
        <span className="mt-1 font-mono text-[7px] tracking-[0.24em] text-muted sm:text-[8px]">
          FITNESS MANUFACTURE
        </span>
      </span>
    </Link>
  );
}
