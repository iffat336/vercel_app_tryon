type IconName =
  | "search"
  | "user"
  | "bag"
  | "arrowRight"
  | "plus"
  | "minus"
  | "trash"
  | "lock"
  | "spark";

const paths: Record<IconName, string[]> = {
  search: ["M21 21l-4.35-4.35", "M18 10.5A7.5 7.5 0 1 1 3 10.5a7.5 7.5 0 0 1 15 0Z"],
  user: [
    "M15 19a4 4 0 0 0-8 0",
    "M12 12a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z",
  ],
  bag: ["M6 8h12l-1 12H7L6 8Z", "M9 8a3 3 0 0 1 6 0"],
  arrowRight: ["M5 12h14", "m13 5 5-5-5-5"],
  plus: ["M12 5v14", "M5 12h14"],
  minus: ["M5 12h14"],
  trash: ["M4 7h16", "M10 11v6", "M14 11v6", "M7 7l1 13h8l1-13", "M9 7V4h6v3"],
  lock: ["M7 11V8a5 5 0 1 1 10 0v3", "M6 11h12v9H6z"],
  spark: ["m12 3 1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6L12 3Z"],
};

export function Icon({
  className,
  name,
}: {
  className?: string;
  name: IconName;
}) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.6"
      viewBox="0 0 24 24"
    >
      {paths[name].map((path) => (
        <path d={path} key={path} />
      ))}
    </svg>
  );
}
