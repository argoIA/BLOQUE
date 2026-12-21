import { iconPaths, type IconName, type IconPath } from "./paths";

type IconProps = {
  name: IconName;
  size?: number;
  label?: string;
  className?: string;
};

export function Icon({ name, size = 20, label, className }: IconProps) {
  const paths: IconPath[] = iconPaths[name];
  const a11y = label ? { role: "img", "aria-label": label } : { "aria-hidden": true };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="square"
      strokeLinejoin="miter"
      className={className}
      {...a11y}
    >
      {paths.map((path) => (
        <path
          key={path.d}
          d={path.d}
          strokeLinecap={path.butt || path.dashed ? "butt" : undefined}
          {...(path.dashed && { pathLength: 12, strokeDasharray: "0.6 0.4", strokeDashoffset: 0.3 })}
        />
      ))}
    </svg>
  );
}
