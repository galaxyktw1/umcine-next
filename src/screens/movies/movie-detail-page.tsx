"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { getMovieDetail } from "../../api/movies/get-movie-detail";
import { FavoriteToggle } from "../../components/movies/favorite-toggle";
import { MyRatingSection } from "../../components/movies/my-rating-section";
import { cn } from "../../utils/cn";
import { formatReleaseDate } from "../../utils/movies/format-release-date";
import {
  getMovieDetailErrorMessage,
} from "../../utils/movies/get-movie-detail-error-message";
import {
  getTmdbBackdropUrl,
  getTmdbPosterUrl,
} from "../../utils/movies/tmdb-image";

function formatRuntime(runtime: number | null) {
  if (runtime === null || runtime === 0) {
    return "상영 시간 정보가 없어요.";
  }

  const hours = Math.floor(runtime / 60);
  const minutes = runtime % 60;

  if (hours === 0) return `${minutes}분`;
  if (minutes === 0) return `${hours}시간`;
  return `${hours}시간 ${minutes}분`;
}

export function MovieDetailPage() {
  const { movieId } = useParams<{ movieId: string }>();
  const parsedMovieId = Number(movieId);
  const isValidMovieId =
    Number.isInteger(parsedMovieId) && parsedMovieId > 0;

  const movieDetailQuery = useQuery({
    queryKey: ["movies", "detail", parsedMovieId],
    queryFn: () => getMovieDetail(parsedMovieId),
    enabled: isValidMovieId,
    staleTime: 30 * 1000,
  });

  if (!isValidMovieId) {
    return <DetailMessage text="올바르지 않은 영화 번호예요." />;
  }

  if (movieDetailQuery.isPending) {
    return <DetailMessage text="영화 정보를 불러오는 중이에요." />;
  }

  if (movieDetailQuery.isError) {
    return (
      <DetailMessage
        text={getMovieDetailErrorMessage(movieDetailQuery.error)}
      />
    );
  }

  const movie = movieDetailQuery.data;

  const posterUrl = getTmdbPosterUrl(movie.poster_path);
  const backdropUrl = getTmdbBackdropUrl(movie.backdrop_path);
  const genreText =
    movie.genres.map((genre) => genre.name).join(", ") ||
    "장르 정보 없음";

  return (
    <article>
      <section
        className={cn(
          "relative h-[360px] overflow-hidden rounded-lg",
          "bg-gray-300",
        )}
      >
        {backdropUrl ? (
          <img
            src={backdropUrl}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <div
            className={cn(
              "absolute inset-0 flex items-center justify-center",
              "text-sm text-gray-500",
            )}
          >
            이미지 없음
          </div>
        )}
        <div
          className={cn(
            "absolute inset-0 bg-gradient-to-t",
            "from-black/80 via-black/30 to-transparent",
          )}
        />
        <div className="absolute right-8 bottom-8 left-8 text-white">
          <Link href="/" className="mb-3 inline-block text-sm">
            ‹ 영화 목록
          </Link>
          <h1 className="text-[32px] font-extrabold">{movie.title}</h1>
          <p className="mt-1 text-sm text-white/80">
            {movie.original_title}
          </p>
          <p className="mt-2 text-sm text-white/80">
            {formatReleaseDate(movie.release_date)} · {genreText} ·{" "}
            {formatRuntime(movie.runtime)}
          </p>
        </div>
      </section>

      <section className="mt-10 flex flex-col gap-8 sm:flex-row">
        {posterUrl ? (
          <img
            src={posterUrl}
            alt={`${movie.title} 포스터`}
            className="w-[220px] shrink-0 rounded-md object-cover"
          />
        ) : (
          <div
            className={cn(
              "flex aspect-[2/3] w-[220px] shrink-0 items-center",
              "justify-center rounded-md bg-gray-300",
              "text-sm text-gray-500",
            )}
          >
            이미지 없음
          </div>
        )}

        <div className="flex flex-col gap-4">
          {movie.tagline && (
            <h2 className="text-xl font-bold">{movie.tagline}</h2>
          )}
          <p className="leading-7 text-gray-700">
            {movie.overview || "줄거리 정보가 없어요."}
          </p>

          <div className="flex items-center gap-3">
            <FavoriteToggle movieId={movie.id} />
          </div>

          <MyRatingSection movieId={movie.id} />
        </div>
      </section>
    </article>
  );
}

function DetailMessage({ text }: { text: string }) {
  return (
    <p className="py-20 text-center text-gray-500">{text}</p>
  );
}
