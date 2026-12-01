import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  createRating,
  deleteRating,
  getMemberRatings,
  updateRating,
  type UpdateRatingRequest,
} from "../api/ratings";
import { useAuthStore } from "../stores/auth-store";
import { getMemberIdFromToken } from "../utils/auth/get-member-id-from-token";

const ratingsKey = (memberId: number | null) =>
  ["members", memberId, "ratings"] as const;

// 토큰에서 내 회원 ID 꺼내기
export function useMyMemberId() {
  const accessToken = useAuthStore((state) => state.accessToken);
  return getMemberIdFromToken(accessToken);
}

// 내 평점 목록 중 이 영화의 평점 (없으면 null)
export function useMyRatingQuery(movieId: number) {
  const memberId = useMyMemberId();

  return useQuery({
    queryKey: ratingsKey(memberId),
    queryFn: () => getMemberRatings(memberId as number),
    enabled: memberId !== null,
    select: (ratings) =>
      ratings.find((rating) => rating.movieId === movieId) ?? null,
  });
}

interface SaveRatingVariables extends UpdateRatingRequest {
  movieId: number;
  ratingId: number | null;
}

// 평점 등록(POST) 또는 수정(PATCH)
export function useSaveRatingMutation() {
  const queryClient = useQueryClient();
  const memberId = useMyMemberId();

  return useMutation({
    mutationFn: ({ ratingId, movieId, ...body }: SaveRatingVariables) =>
      ratingId === null
        ? createRating({ movieId, ...body })
        : updateRating(ratingId, body),
    onSuccess: (response) => {
      alert(response.message);
      // 내 평점 목록을 다시 조회
      queryClient.invalidateQueries({
        queryKey: ratingsKey(memberId),
      });
    },
    onError: () => {
      alert("평점을 저장하지 못했어요. 다시 시도해 주세요.");
    },
  });
}

// 평점 삭제(DELETE)
export function useDeleteRatingMutation() {
  const queryClient = useQueryClient();
  const memberId = useMyMemberId();

  return useMutation({
    mutationFn: deleteRating,
    onSuccess: (response) => {
      alert(response.message);
      queryClient.invalidateQueries({
        queryKey: ratingsKey(memberId),
      });
    },
    onError: () => {
      alert("평점을 삭제하지 못했어요. 다시 시도해 주세요.");
    },
  });
}
