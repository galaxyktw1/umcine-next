"use client";

import {
  useFavoriteToggle,
  useIsFavoriteInList,
} from "../hooks/use-favorites";

// 검색 결과에서 쓰는 즐겨찾기 버튼 (서버 목록 기준)
export function BookmarkButton({ movieId }: { movieId: number }) {
  const isFavorite = useIsFavoriteInList(movieId);
  const { toggle, isPending } = useFavoriteToggle(
    movieId,
    isFavorite,
  );

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={isPending}
      className="cursor-pointer text-sm disabled:opacity-50"
    >
      {isFavorite ? "즐겨찾기 해제" : "즐겨찾기"}
    </button>
  );
}
