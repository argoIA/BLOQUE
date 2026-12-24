import styles from "./skeleton.module.css";

export function Skeleton({ className = "" }: { className?: string }) {
  return <span aria-hidden className={`block max-w-full rounded-sm ${styles.skeleton} ${className}`} />;
}
