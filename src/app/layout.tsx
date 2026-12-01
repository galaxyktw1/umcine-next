import type { Metadata } from "next";
import { Suspense } from "react";
import { Header } from "../components/layout/header";
import { Providers } from "../components/providers";
import "./globals.css";

// 모든 페이지에 공통으로 들어갈 기본 메타데이터
export const metadata: Metadata = {
  title: {
    default: "UMCine",
    template: "%s | UMCine",
  },
  description: "TMDB 영화 정보를 보고 평점과 즐겨찾기를 남기는 UMCine",
  icons: { icon: "/favicon.svg" },
};

// TanStack Router의 __root.tsx 역할 (Server Component)
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko">
      <body>
        <Providers>
          <div className="min-h-screen bg-[#f5f6f8] text-[#111]">
            {/* usePathname을 쓰는 Header는 Suspense로 감쌈 */}
            <Suspense fallback={<div className="h-16 bg-white" />}>
              <Header />
            </Suspense>
            <main className="mx-auto max-w-[1200px] px-4 pt-10 pb-16">
              {children}
            </main>
            <footer className="border-t border-gray-200 bg-white">
              <p
                className={
                  "mx-auto max-w-[1200px] px-4 py-5 " +
                  "text-right text-[11px] text-gray-400"
                }
              >
                This product uses the TMDB API but is not endorsed or
                certified by TMDB.
              </p>
            </footer>
          </div>
        </Providers>
      </body>
    </html>
  );
}
