import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      // Moving between screens shows the data already loaded and refreshes it only when older than this. Saving or
      // changing something still refreshes at once (those screens invalidate their data).
      staleTime: 15_000,
      retry: 1,
    },
  },
});
