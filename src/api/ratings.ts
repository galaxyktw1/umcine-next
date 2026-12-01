import { apiClient } from "./api-client";
import { authApi } from "./auth-api";
import type { MemberRating } from "./members/models";
import type { ApiResponse } from "./models";

export interface CreateRatingRequest {
  movieId: number;
  score: number;
  comment: string;
}

export interface UpdateRatingRequest {
  score: number;
  comment: string;
}

// GET /members/{memberId}/ratings: 공개 API라 apiClient
export async function getMemberRatings(memberId: number) {
  const response = await apiClient
    .get(`members/${memberId}/ratings`)
    .json<ApiResponse<MemberRating[]>>();
  return response.result;
}

// POST /ratings
export function createRating(body: CreateRatingRequest) {
  return authApi
    .post("ratings", { json: body })
    .json<ApiResponse<MemberRating>>();
}

// PATCH /ratings/{ratingId}
export function updateRating(
  ratingId: number,
  body: UpdateRatingRequest,
) {
  return authApi
    .patch(`ratings/${ratingId}`, { json: body })
    .json<ApiResponse<MemberRating>>();
}

// DELETE /ratings/{ratingId}
export function deleteRating(ratingId: number) {
  return authApi
    .delete(`ratings/${ratingId}`)
    .json<ApiResponse<null>>();
}
