"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMeQuery } from "../../hooks/use-me-query";
import { useAuthStore } from "../../stores/auth-store";
import { cn } from "../../utils/cn";

const navLinkClass = "text-[13px] text-gray-500 hover:text-gray-900";
const activeNavLinkClass = cn(
  "font-bold text-gray-900",
  "underline underline-offset-4",
);

const authButtonClass = cn(
  "flex h-8 items-center rounded-md bg-[#3563e9] px-4",
  "text-xs font-bold text-white",
);

export function Header() {
  const pathname = usePathname();
  const accessToken = useAuthStore((state) => state.accessToken);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);

  // TanStack Router의 activeProps 대신 현재 주소로 직접 비교
  const navClass = (href: string, exact = false) => {
    const isActive = exact
      ? pathname === href
      : pathname === href || pathname.startsWith(`${href}/`);
    return cn(navLinkClass, isActive && activeNavLinkClass);
  };

  // 토큰이 있을 때만 내 정보 조회
  const meQuery = useMeQuery();

  return (
    <header className="border-b border-gray-200 bg-white">
      <div
        className={cn(
          "mx-auto flex h-16 max-w-[1200px]",
          "items-center justify-between px-4",
        )}
      >
        <div className="flex items-center gap-8">
          <Link
            href="/"
            className="flex items-center gap-2 text-lg font-extrabold"
          >
            <img src="/icons/movie.svg" alt="" className="size-6" />
            UMCine
          </Link>
          <nav className="flex items-center gap-6">
            <Link
              href="/"
              className={navClass("/", true)}
            >
              영화
            </Link>
            <Link
              href="/search"
              className={navClass("/search")}
            >
              검색
            </Link>
            <Link
              href="/me"
              className={navClass("/me")}
            >
              내 정보
            </Link>
          </nav>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/search"
            aria-label="검색"
            className={cn(
              "flex size-8 items-center justify-center",
              "rounded-md border border-gray-200",
            )}
          >
            <img src="/icons/search.svg" alt="" className="size-4" />
          </Link>
          {!hasHydrated ? (
            // localStorage에서 토큰을 읽기 전에는 자리만 잡아 둠
            <span className="h-8 w-20" />
          ) : !accessToken ? (
            <Link href="/login" className={authButtonClass}>
              로그인
            </Link>
          ) : meQuery.isLoading ? (
            // 첫 조회 중에는 버튼 크기의 로딩 표시
            <span
              className={cn(
                "h-8 w-20 animate-pulse",
                "rounded-md bg-gray-200",
              )}
            />
          ) : (
            <Link href="/me" className={authButtonClass}>
              마이페이지
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
