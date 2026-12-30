import { useSyncExternalStore } from "react";

const neverChanges = () => () => {};

export const useInBrowser = () =>
  useSyncExternalStore(
    neverChanges,
    () => true,
    () => false,
  );
