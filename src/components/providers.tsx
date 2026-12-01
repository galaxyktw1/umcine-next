"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { useEffect, useState, type ReactNode } from "react";
import { useAuthStore } from "../stores/auth-store";
import { useProfileStore } from "../stores/profile-store";

// 브라우저에서만 필요한 Provider를 모아 둔 Client Component
export function Providers({ children }: { children: ReactNode }) {
  // 요청마다 새 QueryClient가 생기지 않도록 state로 한 번만 만듦
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: { queries: { staleTime: 60 * 1000 } },
      }),
  );

  useEffect(() => {
    // 화면이 브라우저에 붙은 뒤 localStorage 값을 읽음
    useAuthStore.persist.rehydrate();
    useProfileStore.persist.rehydrate();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}
