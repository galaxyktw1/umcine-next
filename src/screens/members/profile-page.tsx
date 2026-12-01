"use client";

import { useQueries } from "@tanstack/react-query";
import Link from "next/link";
import { getMovieDetail } from "../../api/movies/get-movie-detail";
import type { TmdbMovieDetail } from "../../api/movies/models";
import { ProfileAvatar } from "../../components/profile-avatar";
import { useMeQuery } from "../../hooks/use-me-query";
import { useFavoritesQuery } from "../../hooks/use-favorites";
import { useProfileStore } from "../../stores/profile-store";
import { cn } from "../../utils/cn";
import { formatReleaseDate } from "../../utils/movies/format-release-date";
import { getTmdbPosterUrl } from "../../utils/movies/tmdb-image";

export function ProfilePage() {
  // 닉네임·이메일은 서버에서 조회 (헤더와 같은 캐시 사용)
  const meQuery = useMeQuery();
  // 프로필 이미지는 API가 없어서 기존처럼 브라우저에 저장
  const profileImageUrl = useProfileStore(
    (state) => state.profileImageUrl,
  );
  // GET /favorites: 서버에 저장된 내 즐겨찾기
  const favoritesQuery = useFavoritesQuery();
  const favoriteMovieIds =
    favoritesQuery.data?.map((favorite) => favorite.movieId) ?? [];

  // 북마크한 영화 ID마다 상세 정보를 요청 (캐시가 있으면 재사용)
  const favoriteQueries = useQueries({
    queries: favoriteMovieIds.map((movieId) => ({
      queryKey: ["movies", "detail", movieId],
      queryFn: () => getMovieDetail(movieId),
    })),
  });

  const favoriteMovies = favoriteQueries
    .map((query) => query.data)
    .filter((movie): movie is TmdbMovieDetail => Boolean(movie));
  const isFavoritesLoading =
    favoritesQuery.isPending ||
    favoriteQueries.some((query) => query.isPending);

  return (
    <section>
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-[28px] font-extrabold">내 정보</h1>
        <Link
          href="/me/edit"
          className={cn(
            "rounded-md bg-[#3563e9] px-4 py-2",
            "text-xs font-bold text-white",
          )}
        >
          정보 수정
        </Link>
      </div>

      <h2 className="mb-4 text-sm font-bold">기본 정보</h2>
      <div className="flex items-center gap-6 border-b border-gray-200 pb-8">
        <ProfileAvatar imageUrl={profileImageUrl} className="size-16" />
        <dl className="grid flex-1 grid-cols-2 gap-6">
          <div>
            <dt className="text-xs text-gray-400">닉네임</dt>
            <dd className="mt-1 text-sm font-bold">
              {meQuery.data?.nickname ?? "불러오는 중"}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-gray-400">이메일</dt>
            <dd className="mt-1 text-sm font-bold">
              {meQuery.data?.email ?? "불러오는 중"}
            </dd>
          </div>
        </dl>
      </div>

      <h2 className="mt-8 mb-4 text-sm font-bold">내 즐겨찾기</h2>
      {isFavoritesLoading ? (
        <p className="py-16 text-center text-sm text-gray-500">
          즐겨찾기한 영화를 불러오는 중이에요.
        </p>
      ) : favoriteMovies.length === 0 ? (
        <p className="py-16 text-center text-sm text-gray-500">
          아직 즐겨찾기한 영화가 없어요.
        </p>
      ) : (
        <ul
          className={
            "grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 lg:grid-cols-5"
          }
        >
          {favoriteMovies.map((movie) => (
            <FavoriteMovieCard key={movie.id} movie={movie} />
          ))}
        </ul>
      )}
    </section>
  );
}

function FavoriteMovieCard({ movie }: { movie: TmdbMovieDetail }) {
  const posterUrl = getTmdbPosterUrl(movie.poster_path);

  return (
    <li>
      <Link
        href={`/movies/${movie.id}`}
        className="block"
      >
        <div
          className={cn(
            "aspect-[7/8] overflow-hidden rounded-md bg-gray-300",
          )}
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
        </div>
        <p className="mt-2.5 text-sm font-bold">{movie.title}</p>
        <p className="mt-1 text-xs text-gray-400">
          {formatReleaseDate(movie.release_date)}
        </p>
      </Link>
    </li>
  );
}
