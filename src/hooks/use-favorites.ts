import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import {
  addFavorite,
  getFavoriteStatus,
  getFavorites,
  removeFavorite,
} from "../api/favorites";
import { useAuthStore } from "../stores/auth-store";

export const favoriteKeys = {
  all: ["favorites"] as const,
  list: () => ["favorites", "list"] as const,
  status: (movieId: number) =>
    ["favorites", "status", movieId] as const,
};

// 내 즐겨찾기 목록 (마이페이지, 영화 카드, 검색 결과)
export function useFavoritesQuery() {
  const accessToken = useAuthStore((state) => state.accessToken);

  return useQuery({
    queryKey: favoriteKeys.list(),
    queryFn: getFavorites,
    enabled: Boolean(accessToken),
    retry: false,
  });
}

// 목록에 이 영화가 있는지 (요청 1번으로 여러 카드에서 사용)
export function useIsFavoriteInList(movieId: number) {
  const favoritesQuery = useFavoritesQuery();
  return (
    favoritesQuery.data?.some(
      (favorite) => favorite.movieId === movieId,
    ) ?? false
  );
}

// 영화 상세: GET /favorites/{movieId}
export function useFavoriteStatusQuery(movieId: number) {
  const accessToken = useAuthStore((state) => state.accessToken);

  return useQuery({
    queryKey: favoriteKeys.status(movieId),
    queryFn: () => getFavoriteStatus(movieId),
    enabled: Boolean(accessToken),
    retry: false,
  });
}

interface ToggleFavoriteVariables {
  movieId: number;
  isFavorite: boolean;
}

// 즐겨찾기 등록/해제
export function useToggleFavoriteMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      movieId,
      isFavorite,
    }: ToggleFavoriteVariables) => {
      // 이미 즐겨찾기면 해제, 아니면 등록
      if (isFavorite) {
        await removeFavorite(movieId);
      } else {
        await addFavorite(movieId);
      }
    },
    onSuccess: (_, { movieId, isFavorite }) => {
      // 여부는 결과를 정확히 알기 때문에 캐시를 직접 변경
      queryClient.setQueryData(favoriteKeys.status(movieId), {
        isFavorite: !isFavorite,
      });
      // 목록은 순서·내용이 바뀌므로 다시 조회
      queryClient.invalidateQueries({
        queryKey: favoriteKeys.list(),
      });
    },
    onError: () => {
      alert("즐겨찾기를 변경하지 못했어요. 다시 시도해 주세요.");
    },
  });
}

// 버튼에서 쓰는 토글 함수 (로그인 전이면 로그인 화면으로)
export function useFavoriteToggle(movieId: number, isFavorite: boolean) {
  const accessToken = useAuthStore((state) => state.accessToken);
  const router = useRouter();
  const mutation = useToggleFavoriteMutation();

  const toggle = () => {
    if (!accessToken) {
      alert("로그인하면 즐겨찾기를 사용할 수 있어요.");
      router.push("/login");
      return;
    }
    if (mutation.isPending) return;
    mutation.mutate({ movieId, isFavorite });
  };

  return { toggle, isPending: mutation.isPending };
}
