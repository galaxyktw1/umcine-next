"use client";

import {
  useFavoriteStatusQuery,
  useFavoriteToggle,
} from "../../hooks/use-favorites";
import { cn } from "../../utils/cn";

// 영화 상세의 즐겨찾기 버튼 (GET /favorites/{movieId} 기준)
export function FavoriteToggle({ movieId }: { movieId: number }) {
  const statusQuery = useFavoriteStatusQuery(movieId);
  const isFavorite = statusQuery.data?.isFavorite ?? false;
  const { toggle, isPending } = useFavoriteToggle(
    movieId,
    isFavorite,
  );

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={isPending || statusQuery.isLoading}
      className={cn(
        "flex h-9 cursor-pointer items-center gap-1.5 rounded-md",
        "border px-3 text-sm font-bold",
        "disabled:cursor-not-allowed disabled:opacity-50",
        isFavorite
          ? "border-[#3563e9] bg-[#3563e9] text-white"
          : "border-gray-300 bg-white text-gray-700",
      )}
    >
      <img
        src={
          isFavorite
            ? "/icons/bookmark.svg"
            : "/icons/bookmark-outline.svg"
        }
        alt=""
        className={cn("size-4", isFavorite && "invert")}
      />
      {isFavorite ? "즐겨찾기 해제" : "즐겨찾기"}
    </button>
  );
}
