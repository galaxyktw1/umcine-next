"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useAuthStore } from "../../stores/auth-store";

// 로그인 후에만 볼 수 있는 페이지들의 공통 레이아웃
export function AuthLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const accessToken = useAuthStore((state) => state.accessToken);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);

  useEffect(() => {
    // 토큰을 다 읽었는데 없으면 로그인으로
    if (hasHydrated && !accessToken) {
      router.replace("/login");
    }
  }, [hasHydrated, accessToken, router]);

  // 토큰을 읽는 중이거나 토큰이 없으면 아무것도 그리지 않음
  if (!hasHydrated || !accessToken) {
    return null;
  }

  return children;
}
