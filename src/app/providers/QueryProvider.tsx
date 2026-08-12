import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { ReactNode } from "react";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // No reintentar errores de cliente (4xx, ej. 401/403/404): reintentar nunca
      // los va a resolver y solo duplica efectos secundarios como el aviso de
      // "permiso denegado". Sí se reintenta una vez ante errores transitorios
      // (red caída, 5xx, timeout).
      retry: (failureCount, error) => {
        if (isAxiosError(error) && error.response && error.response.status >= 400 && error.response.status < 500) {
          return false;
        }
        return failureCount < 1;
      },
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 0,
    },
  },
});

interface Props {
  children: ReactNode;
}

export function QueryProvider({ children }: Props) {
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}