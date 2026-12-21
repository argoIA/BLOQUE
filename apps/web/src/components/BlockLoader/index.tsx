const outline =
  "M3.5 7.25 L12 2.5 L20.5 7.25 L20.5 16.75 L12 21.5 L3.5 16.75 L3.5 7.25 L12 12 L20.5 7.25 M12 12 L12 21.5";

export function BlockLoader({ size = 22 }: { size?: number }) {
  return (
    <svg
      className="block-loader"
      aria-hidden
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="square"
      strokeLinejoin="miter"
    >
      <path pathLength={1} d={outline} />
    </svg>
  );
}
