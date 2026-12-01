import type { Metadata } from "next";
import { Suspense } from "react";
import { SearchPage } from "../../screens/movies/search-page";

export const metadata: Metadata = {
  title: "영화 검색",
  description: "제목으로 영화를 검색해 보세요.",
};

export default function SearchRoute() {
  // useSearchParams를 쓰는 Client Component는 Suspense로 감싸야 함
  return (
    <Suspense
      fallback={
        <p className="py-20 text-center text-gray-500">
          검색 화면을 준비하는 중이에요.
        </p>
      }
    >
      <SearchPage />
    </Suspense>
  );
}
