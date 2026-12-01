"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useState, type SubmitEvent } from "react";
import type { TmdbMovieListItem } from "../../api/movies/models";
import { searchMovies } from "../../api/movies/search-movies";
import { BookmarkButton } from "../../components/bookmark-button";
import { cn } from "../../utils/cn";
import { formatReleaseDate } from "../../utils/movies/format-release-date";
import { getTmdbPosterUrl } from "../../utils/movies/tmdb-image";

export function SearchPage() {
  // ?query= 값을 URL에서 읽음
  const searchParams = useSearchParams();
  const query = searchParams.get("query") ?? "";
  const router = useRouter();

  const [searchText, setSearchText] = useState(query);
  const [prevQuery, setPrevQuery] = useState(query);

  if (query !== prevQuery) {
    setPrevQuery(query);
    setSearchText(query);
  }

  const normalizedQuery = query.trim();

  const searchQuery = useQuery({
    queryKey: ["movies", "search", { query: normalizedQuery }],
    queryFn: () => searchMovies({ query: normalizedQuery }),
    enabled: normalizedQuery.length > 0,
  });

  const movies = searchQuery.data?.results ?? [];

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextQuery = searchText.trim();
    router.push(
      nextQuery
        ? `/search?query=${encodeURIComponent(nextQuery)}`
        : "/search",
    );
  }

  return (
    <section>
      <h1 className="mb-5 text-[28px] font-extrabold">영화 검색</h1>

      <form onSubmit={handleSubmit} className="mb-8 flex gap-2">
        <input
          aria-label="검색어"
          value={searchText}
          onChange={(event) => setSearchText(event.target.value)}
          placeholder="영화 제목을 입력해 주세요"
          className={cn(
            "flex-1 rounded-md border border-gray-300",
            "bg-white px-4 py-2.5 text-sm",
          )}
        />
        <button
          type="submit"
          className={cn(
            "rounded-md bg-[#3563e9] px-5 py-2.5",
            "text-sm font-bold text-white",
          )}
        >
          검색
        </button>
      </form>

      {!normalizedQuery ? (
        <p className="py-20 text-center text-gray-500">
          검색어를 입력해 주세요.
        </p>
      ) : searchQuery.isLoading ? (
        <p className="py-20 text-center text-gray-500">
          검색 결과를 불러오는 중이에요.
        </p>
      ) : searchQuery.isError ? (
        <p className="py-20 text-center text-red-500">
          검색 결과를 불러오지 못했어요.
        </p>
      ) : movies.length === 0 ? (
        <p className="py-20 text-center text-gray-500">
          검색 결과가 없어요.
        </p>
      ) : (
        <>
          <h2 className="mb-1 text-lg font-bold">
            ‘{normalizedQuery}’ 검색 결과
          </h2>
          <p className="mb-5 text-sm text-gray-500">
            영화 {movies.length}편
          </p>
          <ul className="flex flex-col gap-4">
            {movies.map((movie) => (
              <SearchResultItem key={movie.id} movie={movie} />
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

function SearchResultItem({ movie }: { movie: TmdbMovieListItem }) {
  const posterUrl = getTmdbPosterUrl(movie.poster_path);

  return (
    <li
      className={cn(
        "flex gap-4 rounded-md border border-gray-200",
        "bg-white p-4",
      )}
    >
      {posterUrl ? (
        <img
          src={posterUrl}
          alt={`${movie.title} 포스터`}
          className="h-[150px] w-[100px] shrink-0 rounded object-cover"
        />
      ) : (
        <div
          className={cn(
            "flex h-[150px] w-[100px] shrink-0 items-center",
            "justify-center rounded bg-gray-300",
            "text-xs text-gray-500",
          )}
        >
          이미지 없음
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <h3 className="text-base font-bold">{movie.title}</h3>
        <p className="text-sm text-gray-500">{movie.original_title}</p>
        <p className="text-xs text-gray-400">
          {formatReleaseDate(movie.release_date)}
        </p>
        <p className="line-clamp-2 text-sm text-gray-700">
          {movie.overview || "줄거리 정보가 없어요."}
        </p>
        <div className="mt-auto flex items-center gap-3 pt-2">
          <BookmarkButton movieId={movie.id} />
          <Link
            href={`/movies/${movie.id}`}
            className="text-sm font-bold text-[#3563e9]"
          >
            상세 보기 →
          </Link>
        </div>
      </div>
    </li>
  );
}
