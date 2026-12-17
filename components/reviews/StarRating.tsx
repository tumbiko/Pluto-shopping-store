import { cn } from "@/lib/utils";

const Star = ({ size }: { size: number }) => (
  <svg width={size} height={size} viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className="shrink-0">
    <path d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.8l-5.2 2.8 1-5.8L1.5 7.7l5.9-.9L10 1.5z" />
  </svg>
);

/**
 * Read-only star rating. Shows partial stars (e.g. 4.3 fills 86% of the row).
 */
export default function StarRating({
  value,
  size = 16,
  className,
}: {
  value: number;
  size?: number;
  className?: string;
}) {
  const clamped = Math.max(0, Math.min(5, Number(value) || 0));
  const label = `Rated ${clamped.toFixed(1)} out of 5`;
  const row = (
    <>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} size={size} />
      ))}
    </>
  );
  return (
    <span role="img" aria-label={label} title={label} className={cn("relative inline-flex align-middle", className)}>
      <span className="flex gap-px text-gray-300 dark:text-gray-600">{row}</span>
      <span
        className="absolute inset-y-0 left-0 flex gap-px overflow-hidden text-amber-400"
        style={{ width: `${(clamped / 5) * 100}%` }}
      >
        {row}
      </span>
    </span>
  );
}
