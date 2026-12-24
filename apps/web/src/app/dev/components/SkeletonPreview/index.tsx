import { Skeleton } from "@/components/Skeleton";
import { State } from "../State";

export function SkeletonPreview() {
  return (
    <div className="grid gap-10 sm:grid-cols-2">
      <State name="título">
        <Skeleton className="h-7 w-70" />
      </State>
      <State name="texto">
        <Skeleton className="h-4 w-95" />
      </State>
    </div>
  );
}
