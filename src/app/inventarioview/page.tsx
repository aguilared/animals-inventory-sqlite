"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import InventariosContent from "./InventariosContentOk";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
      retry: true,
      staleTime: 10000,
    },
  },
});

export default function InventariosPage() {
  return (
    <QueryClientProvider client={queryClient}>
      <InventariosContent />
    </QueryClientProvider>
  );
}
