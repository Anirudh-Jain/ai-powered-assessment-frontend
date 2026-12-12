import Link from "next/link";

/** The product name and icon. Keep the drawing in step with app/icon.svg. */
export function Logo({
  href = "/",
  className = "",
}: {
  href?: string;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={`inline-flex items-center gap-2 text-lg font-semibold tracking-tight ${className}`}
    >
      <svg aria-hidden viewBox="0 0 32 32" className="size-7">
        <rect width="32" height="32" rx="8" fill="#4338ca" />
        <path
          d="M8 24 16 7l8 17M11 18l4 4 5.2-5.8"
          fill="none"
          stroke="#fff"
          strokeWidth="2.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      Assenzo
    </Link>
  );
}
