import { useSelectedLayoutSegments } from "next/navigation";

export const useLoadedPath = (businessId: string) => [`/app/${businessId}`, ...useSelectedLayoutSegments()].join("/");
