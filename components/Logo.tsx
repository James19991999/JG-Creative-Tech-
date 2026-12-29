import { useId } from "react";

/**
 * JG Creative Tech Solution brand mark: a bold J and G with a caramel
 * "spark" in the G - creativity inside technology. Inline SVG so it stays
 * crisp at any size, adds no network request, and never goes stale against
 * the theme (the blue tile reads on both light and dark backgrounds).
 * Size it with width/height classes, e.g. className="w-10 h-10".
 */
export function Logo({ className = "" }: { className?: string }) {
  const gid = useId();
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 64 64"
      className={`shrink-0 select-none ${className}`}
    >
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3B82F6" />
          <stop offset="1" stopColor="#1E3A8A" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill={`url(#${gid})`} />
      <path
        d="M18 15V36a8 8 0 0 1-8 8"
        fill="none"
        stroke="#fff"
        strokeWidth="6.5"
        strokeLinecap="round"
      />
      <path
        d="M51.6 24A12.5 12.5 0 1 0 54.5 32H49"
        fill="none"
        stroke="#fff"
        strokeWidth="6.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M39 26.1Q39.8 31.2 44.5 32Q39.8 32.8 39 37.9Q38.2 32.8 33.5 32Q38.2 31.2 39 26.1Z"
        fill="#C98B4B"
      />
    </svg>
  );
}

/**
 * Mark + the full name. "tone" picks the text colours for the surface it
 * sits on: "auto" follows the page theme, "light" is for the blue footer
 * and other dark bands.
 */
export function LogoLockup({
  tone = "auto",
  className = "",
  markClassName = "w-10 h-10",
}: {
  tone?: "auto" | "light";
  className?: string;
  markClassName?: string;
}) {
  const light = tone === "light";
  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <Logo className={markClassName} />
      <span className="flex flex-col leading-none">
        <span
          className={`font-manrope text-[1.35rem] font-extrabold tracking-tight ${
            light ? "text-white" : "text-ink"
          }`}
        >
          JG <span className="font-medium opacity-80">Creative Tech</span>
        </span>
        <span
          className={`mt-1.5 flex items-center gap-2 font-manrope text-[0.62rem] font-bold uppercase tracking-[0.42em] ${
            light ? "text-cream" : "text-brown"
          }`}
        >
          <span aria-hidden="true" className="h-0.5 w-5 rounded bg-brown-bright" />
          Solution
        </span>
      </span>
    </span>
  );
}
