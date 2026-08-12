import { ReactNode } from "react";
import { QueryProvider } from "./QueryProvider";
import { AuthProvider } from "./AuthProvider";
import GlobalLoadingOverlay from "@/shared/components/GlobalLoadingOverlay";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <QueryProvider>
      <AuthProvider>
        {children}
        <GlobalLoadingOverlay />
      </AuthProvider>
    </QueryProvider>
  );
}