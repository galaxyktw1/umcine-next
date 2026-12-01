import type { TmdbMovieListItem } from "../../api/movies/models";
import MovieCard from "./movie-card";

type MovieGridProps = {
  movies: TmdbMovieListItem[];
};

export default function MovieGrid({ movies }: MovieGridProps) {
  return (
    <ul
      className={
        "grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 lg:grid-cols-5"
      }
    >
      {movies.map((movie) => (
        <MovieCard key={movie.id} movie={movie} />
      ))}
    </ul>
  );
}
