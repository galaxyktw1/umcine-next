import { authApi } from "./auth-api";
import type { ApiResponse } from "./models";

export interface Favorite {
  favoriteId: number;
  movieId: number;
  createdAt: string;
}

export interface FavoriteStatus {
  isFavorite: boolean;
}

// GET /favorites: 내 즐겨찾기 목록
export async function getFavorites() {
  const response = await authApi
    .get("favorites")
    .json<ApiResponse<Favorite[]>>();
  return response.result;
}

// GET /favorites/{movieId}: 이 영화를 즐겨찾기했는지
export async function getFavoriteStatus(movieId: number) {
  const response = await authApi
    .get(`favorites/${movieId}`)
    .json<ApiResponse<FavoriteStatus>>();
  return response.result;
}

// POST /favorites: 즐겨찾기 등록
export function addFavorite(movieId: number) {
  return authApi
    .post("favorites", { json: { movieId } })
    .json<ApiResponse<Favorite>>();
}

// DELETE /favorites/{movieId}: 즐겨찾기 해제
export function removeFavorite(movieId: number) {
  return authApi
    .delete(`favorites/${movieId}`)
    .json<ApiResponse<null>>();
}
