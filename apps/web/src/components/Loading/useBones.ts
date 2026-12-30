import { createContext, useContext } from "react";

export const LoadingContext = createContext(false);

export const useIsLoading = () => useContext(LoadingContext);

export const bonesIf = (isLoading: boolean) => (isLoading ? { inert: true, "data-bones": "" } : {});

export const useBones = () => bonesIf(useIsLoading());
