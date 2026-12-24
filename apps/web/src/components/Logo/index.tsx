export function Logo({ className = "" }: { className?: string }) {
  return (
    <picture className={`shrink-0 ${className}`}>
      <source media="(width >= 64rem)" srcSet="/brand/logo.svg" width={126} height={24} />
      <img src="/brand/mark.svg" alt="Bloque" width={25} height={28} className="h-7 w-auto lg:h-6" />
    </picture>
  );
}
