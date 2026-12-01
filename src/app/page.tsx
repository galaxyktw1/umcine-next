import type { Metadata } from "next";
import { MovieListPage } from "../screens/movies/movie-list-page";

export const metadata: Metadata = {
  title: "영화 목록",
  description: "지금 인기 있는 영화를 둘러보세요.",
};

// 페이지 파일은 Server Component로 두고, 화면은 Client Component를 import
export default function HomePage() {
  return <MovieListPage />;
}
