import { useSelectedLayoutSegments } from "next/navigation";

const isGroup = (segment: string) => segment.startsWith("(");

export function useLoadedPath(businessId: string) {
  const segments = useSelectedLayoutSegments().filter((segment) => !isGroup(segment));
  return [`/app/${businessId}`, ...segments].join("/");
}
