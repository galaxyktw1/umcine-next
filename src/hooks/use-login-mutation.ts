import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { login } from "../api/auth/login";
import { useAuthStore } from "../stores/auth-store";

export function useLoginMutation() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const setAccessToken = useAuthStore(
    (state) => state.setAccessToken,
  );

  return useMutation({
    mutationFn: login,
    onSuccess: (response) => {
      // 1. 토큰 저장
      setAccessToken(response.result.accessToken);
      alert("로그인에 성공했어요.");
      // 2. 내 정보 캐시를 stale로 만들어 다시 조회
      queryClient.invalidateQueries({
        queryKey: ["members", "me"],
      });
      // 3. 홈으로 이동
      router.push("/");
    },
    onError: () => {
      alert("로그인에 실패했어요. 다시 시도해 주세요.");
    },
  });
}
