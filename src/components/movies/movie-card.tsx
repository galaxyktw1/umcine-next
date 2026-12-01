"use client";

import Link from "next/link";
import type { TmdbMovieListItem } from "../../api/movies/models";
import {
  useFavoriteToggle,
  useIsFavoriteInList,
} from "../../hooks/use-favorites";
import { cn } from "../../utils/cn";
import { formatReleaseDate } from "../../utils/movies/format-release-date";
import { getTmdbPosterUrl } from "../../utils/movies/tmdb-image";

type MovieCardProps = {
  movie: TmdbMovieListItem;
};

export default function MovieCard({ movie }: MovieCardProps) {
  // 즐겨찾기 여부는 서버의 내 즐겨찾기 목록 기준
  const isBookmarked = useIsFavoriteInList(movie.id);
  const { toggle, isPending } = useFavoriteToggle(
    movie.id,
    isBookmarked,
  );
  const posterUrl = getTmdbPosterUrl(movie.poster_path);

  return (
    <li>
      <div
        className={cn(
          "relative aspect-[7/8] overflow-hidden",
          "rounded-md bg-gray-300",
        )}
      >
        <Link
          href={`/movies/${movie.id}`}
          className="block h-full"
        >
          {posterUrl ? (
            <img
              src={posterUrl}
              alt={movie.title}
              className="h-full w-full object-cover"
            />
          ) : (
            <div
              className={cn(
                "flex h-full w-full items-center justify-center",
                "text-sm text-gray-500",
              )}
            >
              이미지 없음
            </div>
          )}
        </Link>
        <button
          type="button"
          onClick={toggle}
          disabled={isPending}
          aria-label={isBookmarked ? "북마크 해제" : "북마크 추가"}
          className={cn(
            "absolute top-2.5 right-2.5 flex size-[30px]",
            "cursor-pointer items-center justify-center",
            "rounded-md border-[1.5px]",
            isBookmarked
              ? "border-[#3563e9] bg-[#3563e9]"
              : "border-white bg-black/40",
          )}
        >
          <img
            src={
              isBookmarked
                ? "/icons/bookmark.svg"
                : "/icons/bookmark-outline.svg"
            }
            alt=""
            className="size-4 invert"
          />
        </button>
      </div>
      <Link
        href={`/movies/${movie.id}`}
        className="mt-2.5 block text-sm font-bold"
      >
        {movie.title}
      </Link>
      <p className="mt-1 text-xs text-gray-400">
        {formatReleaseDate(movie.release_date)}
      </p>
    </li>
  );
}
