import {
  createContext,
  useContext,
  type PropsWithChildren,
} from "react";

const EmbeddedActivityContext = createContext(false);

export function EmbeddedActivityProvider({
  children,
}: PropsWithChildren) {
  return (
    <EmbeddedActivityContext.Provider value>
      {children}
    </EmbeddedActivityContext.Provider>
  );
}

export function useEmbeddedActivity(): boolean {
  return useContext(EmbeddedActivityContext);
}
