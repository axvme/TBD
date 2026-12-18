import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider, type RouterHistory } from "@tanstack/react-router";
import { AppErrorBoundary } from "./error-boundary";
import { createAppRouter } from "./router";
import { AuthRuntime, ThemeRuntime } from "./runtimes";
import { AppServicesProvider, type AppServices } from "../services/context";

export function createAppQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: 1,
        refetchOnWindowFocus: false,
        staleTime: 2000,
      },
    },
  });
}

export interface AppProps {
  services: AppServices;
  history?: RouterHistory;
  queryClient?: QueryClient;
}

export function App({ services, history, queryClient }: AppProps) {
  const [client] = useState(() => queryClient ?? createAppQueryClient());
  const [routerInstance] = useState(() => createAppRouter(history));

  return (
    <AppServicesProvider services={services}>
      <QueryClientProvider client={client}>
        <ThemeRuntime />
        <AuthRuntime />
        <AppErrorBoundary>
          <RouterProvider router={routerInstance} />
        </AppErrorBoundary>
      </QueryClientProvider>
    </AppServicesProvider>
  );
}
